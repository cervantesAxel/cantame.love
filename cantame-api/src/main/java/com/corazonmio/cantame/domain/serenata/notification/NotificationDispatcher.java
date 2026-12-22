package com.corazonmio.cantame.domain.serenata.notification;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ScheduledFuture;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.stereotype.Service;

import com.corazonmio.cantame.domain.serenata.notification.entity.Notification;
import com.corazonmio.cantame.domain.serenata.notification.record.EmailContent;
import com.corazonmio.cantame.infrastructure.config.MailProperties;
import com.corazonmio.cantame.infrastructure.mail.EmailSender;
import com.corazonmio.cantame.infrastructure.mail.MailDeliveryException;

import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;

/*
 * Sends the pending notifications. It never polls: wake() starts a run, and after each run it sleeps until the
 * next notification can be claimed (a retry after the backoff), or until the next wake() when nothing is left.
 * Runs never overlap inside one instance; across instances the claim in the repository keeps them apart.
 */
@Slf4j
@Service
public class NotificationDispatcher {

    private static final int MAX_ERROR_LENGTH = 500;

    private final NotificationRepository notificationRepository;
    private final NotificationEmailRenderer renderer;
    private final EmailSender emailSender;
    private final MailProperties properties;
    private final TaskScheduler scheduler;

    private ScheduledFuture<?> scheduledRun;
    private Instant scheduledAt;
    private boolean running;
    private boolean wokenWhileRunning;
    private volatile boolean stopping;
    private boolean disabledLogged;

    public NotificationDispatcher(NotificationRepository notificationRepository,
                                  NotificationEmailRenderer renderer,
                                  EmailSender emailSender,
                                  MailProperties properties,
                                  @Qualifier("notificationTaskScheduler") TaskScheduler scheduler) {
        this.notificationRepository = notificationRepository;
        this.renderer = renderer;
        this.emailSender = emailSender;
        this.properties = properties;
        this.scheduler = scheduler;
    }

    /* Starts a run as soon as possible. Calling it while a run is pending or in progress is harmless. */
    public synchronized void wake() {
        if (running) {
            wokenWhileRunning = true;
            return;
        }
        scheduleRun(Instant.now());
    }

    @PreDestroy
    void stop() {
        stopping = true;
    }

    private synchronized void scheduleRun(Instant when) {
        if (stopping) {
            return;
        }
        Instant now = Instant.now();
        Instant at = when.isBefore(now) ? now : when;
        if (scheduledRun != null && !scheduledRun.isDone()) {
            if (!scheduledAt.isAfter(at)) {
                return;
            }
            scheduledRun.cancel(false);
        }
        scheduledAt = at;
        scheduledRun = scheduler.schedule(this::run, at);
    }

    private void run() {
        synchronized (this) {
            running = true;
            wokenWhileRunning = false;
            scheduledRun = null;
            scheduledAt = null;
        }
        Instant resumeAt = null;
        try {
            resumeAt = processBatch();
        } catch (RuntimeException e) {
            log.error("Notification dispatch failed unexpectedly", e);
            resumeAt = Instant.now().plus(properties.retryBackoff());
        } finally {
            synchronized (this) {
                running = false;
                if (wokenWhileRunning) {
                    scheduleRun(Instant.now());
                } else if (resumeAt != null) {
                    scheduleRun(resumeAt);
                }
            }
        }
    }

    /* Returns when to run again, or null when there is nothing left to send */
    private Instant processBatch() {
        if (!emailSender.isEnabled()) {
            if (!disabledLogged) {
                log.info("Email delivery is disabled (app.mail.enabled or spring.mail.host); notifications stay PENDING");
                disabledLogged = true;
            }
            return null;
        }
        disabledLogged = false;

        Duration backoff = properties.retryBackoff();
        int maxAttempts = properties.maxAttempts();
        Instant retryBefore = Instant.now().minus(backoff);

        notificationRepository.failExhausted(maxAttempts, retryBefore);
        List<UUID> claimed = notificationRepository.claimBatch(maxAttempts, retryBefore, properties.batchSize());
        if (!claimed.isEmpty()) {
            deliverAll(notificationRepository.findAllByNotificationIdIn(claimed));
        }

        Instant now = Instant.now();
        Instant next = notificationRepository.nextClaimableAt(maxAttempts, backoff.toMillis() / 1000.0).orElse(null);
        if (next == null) {
            return null;
        }
        // Claimable right now but nothing was claimed: another instance holds them, so do not spin
        Duration minimumPause = properties.sendSpacing().compareTo(Duration.ofSeconds(1)) > 0
                ? properties.sendSpacing() : Duration.ofSeconds(1);
        return claimed.isEmpty() && !next.isAfter(now) ? now.plus(minimumPause) : next;
    }

    private void deliverAll(List<Notification> notifications) {
        for (Notification notification : notifications) {
            if (stopping || Thread.currentThread().isInterrupted()) {
                return;
            }
            deliver(notification);
            try {
                Thread.sleep(properties.sendSpacing());
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            }
        }
    }

    private void deliver(Notification notification) {
        UUID id = notification.getNotificationId();
        try {
            EmailContent content = renderer.render(notification);
            emailSender.send(notification.getUser().getEmail(), content.subject(), content.html(), content.text());
        } catch (MailDeliveryException e) {
            fail(notification, e.getMessage());
            return;
        } catch (RuntimeException e) {
            // only the class: the message can carry addresses
            fail(notification, "Unexpected failure: " + e.getClass().getSimpleName());
            return;
        }
        try {
            notificationRepository.markSent(id, Instant.now());
        } catch (RuntimeException e) {
            // The email left. Counting it as a failed attempt would send it again.
            log.error("Notification {} was delivered but could not be marked as SENT", id, e);
        }
    }

    private void fail(Notification notification, String error) {
        String stored = error.length() > MAX_ERROR_LENGTH ? error.substring(0, MAX_ERROR_LENGTH) : error;
        notificationRepository.recordFailure(notification.getNotificationId(), stored, properties.maxAttempts());
        log.warn("Notification {} not delivered (attempt {} of {}): {}", notification.getNotificationId(),
                notification.getAttempts(), properties.maxAttempts(), stored);
    }
}
