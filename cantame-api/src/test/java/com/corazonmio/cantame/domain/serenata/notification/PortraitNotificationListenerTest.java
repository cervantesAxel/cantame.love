package com.corazonmio.cantame.domain.serenata.notification;

import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.util.UUID;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.support.TransactionSynchronizationUtils;

import com.corazonmio.cantame.domain.identityaccess.userpreferences.event.UserPreferencesChangedEvent;
import com.corazonmio.cantame.domain.portrait.portraitsong.event.OthersSongAddedEvent;
import com.corazonmio.cantame.infrastructure.config.MailProperties;

class PortraitNotificationListenerTest {

    private final NotificationRepository repository = mock(NotificationRepository.class);
    private final NotificationDispatcher dispatcher = mock(NotificationDispatcher.class);
    private final MailProperties properties = new MailProperties(true, "a@b.c", 25, Duration.ofMillis(600), 3,
            Duration.ofMinutes(5), Duration.ofDays(7), Duration.ofMinutes(15));
    private final PortraitNotificationListener listener = new PortraitNotificationListener(repository, dispatcher, properties);

    private final UUID portraitId = UUID.randomUUID();
    private final UUID userId = UUID.randomUUID();

    @AfterEach
    void closeTransaction() {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.clearSynchronization();
        }
    }

    @Test
    void theFirstSongOfABurstQueuesTheEmailWithTheConfiguredDelayAndWakesTheDispatcher() {
        when(repository.enqueueForPortrait(portraitId, 900.0)).thenReturn(1);

        listener.onOthersSongAdded(new OthersSongAddedEvent(portraitId));

        verify(repository).enqueueForPortrait(portraitId, 900.0);
        verify(dispatcher).wake();
    }

    @Test
    void aSongThatFindsOneWaitingDoesNotWakeAnything() {
        when(repository.enqueueForPortrait(eq(portraitId), anyDouble())).thenReturn(0);

        listener.onOthersSongAdded(new OthersSongAddedEvent(portraitId));

        verify(dispatcher, never()).wake();
    }

    @Test
    void insideATransactionTheDispatcherIsWokenOnlyOnceTheSongIsCommitted() {
        TransactionSynchronizationManager.initSynchronization();
        when(repository.enqueueForPortrait(eq(portraitId), anyDouble())).thenReturn(1);

        listener.onOthersSongAdded(new OthersSongAddedEvent(portraitId));
        verify(dispatcher, never()).wake();

        TransactionSynchronizationUtils.triggerAfterCommit();
        verify(dispatcher).wake();
    }

    @Test
    void aRolledBackSongNeverWakesTheDispatcher() {
        TransactionSynchronizationManager.initSynchronization();
        when(repository.enqueueForPortrait(eq(portraitId), anyDouble())).thenReturn(1);

        listener.onOthersSongAdded(new OthersSongAddedEvent(portraitId));
        TransactionSynchronizationUtils.invokeAfterCompletion(TransactionSynchronizationManager.getSynchronizations(),
                org.springframework.transaction.support.TransactionSynchronization.STATUS_ROLLED_BACK);

        verify(dispatcher, never()).wake();
    }

    @Test
    void aDispatcherThatCannotBeWokenDoesNotFailTheVisitorsSong() {
        when(repository.enqueueForPortrait(eq(portraitId), anyDouble())).thenReturn(1);
        doThrow(new IllegalStateException("scheduler is shut down")).when(dispatcher).wake();

        listener.onOthersSongAdded(new OthersSongAddedEvent(portraitId));

        verify(dispatcher).wake();
    }

    @Test
    void whoTurnsTheNoticeOffLosesTheOneThatWasWaiting() {
        when(repository.deletePending(userId, "PORTRAIT_SONG_ADDED")).thenReturn(1);

        listener.onPreferencesChanged(new UserPreferencesChangedEvent(userId, false));

        verify(repository).deletePending(userId, "PORTRAIT_SONG_ADDED");
    }

    @Test
    void turningTheNoticeOnDeletesNothing() {
        listener.onPreferencesChanged(new UserPreferencesChangedEvent(userId, true));

        verify(repository, never()).deletePending(org.mockito.ArgumentMatchers.any(), anyString());
    }
}
