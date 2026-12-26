package com.corazonmio.cantame.domain.serenata.notification;

import java.time.Duration;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import com.corazonmio.cantame.domain.identityaccess.userpreferences.event.UserPreferencesChangedEvent;
import com.corazonmio.cantame.domain.portrait.portraitsong.event.OthersSongAddedEvent;
import com.corazonmio.cantame.domain.serenata.notification.enums.NotificationType;
import com.corazonmio.cantame.infrastructure.config.MailProperties;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/*
 * What the rest of the application tells the notifications. The portrait and the preferences modules only publish
 * events; they do not know that a queue exists. Both listeners run inside the transaction of whoever published, so
 * what they write is committed or undone together with the song or the preference that caused it.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class PortraitNotificationListener {

    private final NotificationRepository notificationRepository;
    private final NotificationDispatcher dispatcher;
    private final MailProperties properties;

    /* The first song of a burst queues the email, delayed; the ones that follow find it waiting and add nothing */
    @EventListener
    public void onOthersSongAdded(OthersSongAddedEvent event) {
        Duration delay = properties.portraitSongDelay();
        int created = notificationRepository.enqueueForPortrait(event.portraitId(), delay.toMillis() / 1000.0);
        if (created > 0) {
            log.debug("Email about new songs of portrait {} queued, due in {}", event.portraitId(), delay);
            // Only once the notification is committed: the dispatcher reads it from another connection
            afterCommit(dispatcher::wake);
        }
    }

    /* Who turns the notice off should not get the one that was already waiting */
    @EventListener
    public void onPreferencesChanged(UserPreferencesChangedEvent event) {
        if (event.notifyPortraitSongs()) {
            return;
        }
        int removed = notificationRepository.deletePending(event.userId(), NotificationType.PORTRAIT_SONG_ADDED.name());
        if (removed > 0) {
            log.debug("Removed {} waiting portrait notification(s) of a user who turned the notice off", removed);
        }
    }

    private void afterCommit(Runnable action) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            run(action);
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                run(action);
            }
        });
    }

    /* The song is stored whatever happens to the dispatcher: a failure to wake it must not reach the visitor */
    private void run(Runnable action) {
        try {
            action.run();
        } catch (RuntimeException e) {
            log.error("Could not wake the notification dispatcher; the notification stays PENDING and goes out at the next start", e);
        }
    }
}
