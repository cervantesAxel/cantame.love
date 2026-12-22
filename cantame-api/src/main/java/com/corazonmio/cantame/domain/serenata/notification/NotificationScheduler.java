package com.corazonmio.cantame.domain.serenata.notification;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.ScheduledFuture;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.annotation.Profile;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.stereotype.Service;

import com.corazonmio.cantame.domain.serenata.notification.enums.NotificationType;
import com.corazonmio.cantame.domain.serenata.season.SeasonRepository;
import com.corazonmio.cantame.domain.serenata.season.entity.Season;
import com.corazonmio.cantame.infrastructure.config.MailProperties;

import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;

/*
 * Fires the "your serenade opened" notifications at Season.opensAt. There is no polling: one timer is armed for
 * the next season that has not opened yet, and re-armed when it fires. On startup it also enqueues the most
 * recent season that opened while the app was down. Everything it does is idempotent (see
 * NotificationRepository.enqueueForSeason), so a repeated or concurrent run cannot duplicate a notification.
 */
@Slf4j
@Service
// Not in the command line scripts: they must not queue notifications or send mail
@Profile("!cli")
public class NotificationScheduler {

    // The database decides whether a season has opened (opens_at <= now()); this keeps a small clock difference
    // between the JVM and the database from firing the timer a few milliseconds too early
    private static final Duration MARGIN = Duration.ofSeconds(1);

    private final SeasonRepository seasonRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationDispatcher dispatcher;
    private final MailProperties properties;
    private final TaskScheduler scheduler;

    private ScheduledFuture<?> openingTimer;

    public NotificationScheduler(SeasonRepository seasonRepository,
                                 NotificationRepository notificationRepository,
                                 NotificationDispatcher dispatcher,
                                 MailProperties properties,
                                 @Qualifier("notificationTaskScheduler") TaskScheduler scheduler) {
        this.seasonRepository = seasonRepository;
        this.notificationRepository = notificationRepository;
        this.dispatcher = dispatcher;
        this.properties = properties;
        this.scheduler = scheduler;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void onStartup() {
        try {
            catchUp();
            armNextOpening();
            dispatcher.wake();
        } catch (RuntimeException e) {
            log.error("Notification scheduler could not start, retrying in {}", properties.retryBackoff(), e);
            scheduler.schedule(this::onStartup, Instant.now().plus(properties.retryBackoff()));
        }
    }

    /* Also call this when a season is created or its opening date changes */
    public synchronized void armNextOpening() {
        if (openingTimer != null) {
            openingTimer.cancel(false);
            openingTimer = null;
        }
        seasonRepository.findFirstByOpensAtAfterOrderByOpensAtAsc(Instant.now()).ifPresentOrElse(
                season -> {
                    UUID seasonId = season.getSeasonId();
                    openingTimer = scheduler.schedule(() -> open(seasonId), season.getOpensAt().plus(MARGIN));
                    log.info("Next season opening armed for {}", season.getOpensAt());
                },
                () -> log.info("No upcoming season opening to arm"));
    }

    @PreDestroy
    synchronized void stop() {
        if (openingTimer != null) {
            openingTimer.cancel(false);
        }
    }

    private void catchUp() {
        Instant now = Instant.now();
        seasonRepository.findFirstByOpensAtLessThanEqualOrderByOpensAtDesc(now)
                .filter(season -> season.getOpensAt().isAfter(now.minus(properties.catchUpWindow())))
                .ifPresent(this::enqueue);
    }

    private void open(UUID seasonId) {
        try {
            seasonRepository.findById(seasonId).ifPresent(this::enqueue);
            armNextOpening();
            dispatcher.wake();
        } catch (RuntimeException e) {
            log.error("Opening season {} failed, retrying in {}", seasonId, properties.retryBackoff(), e);
            scheduler.schedule(() -> open(seasonId), Instant.now().plus(properties.retryBackoff()));
        }
    }

    private void enqueue(Season season) {
        int created = notificationRepository.enqueueForSeason(season.getSeasonId(), NotificationType.SERENADE_OPENED.name());
        log.info("Season {} opened: {} notification(s) queued", season.getSlug(), created);
    }
}
