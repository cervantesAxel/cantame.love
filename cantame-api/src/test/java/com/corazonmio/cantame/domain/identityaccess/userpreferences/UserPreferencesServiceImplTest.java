package com.corazonmio.cantame.domain.identityaccess.userpreferences;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.lang.reflect.Constructor;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;

import com.corazonmio.cantame.domain.identityaccess.userpreferences.dto.request.UpdateUserPreferencesRequest;
import com.corazonmio.cantame.domain.identityaccess.userpreferences.dto.response.UserPreferencesResponse;
import com.corazonmio.cantame.domain.identityaccess.userpreferences.entity.UserPreferences;
import com.corazonmio.cantame.domain.identityaccess.userpreferences.event.UserPreferencesChangedEvent;

class UserPreferencesServiceImplTest {

    private final UserPreferencesRepository repository = mock(UserPreferencesRepository.class);
    private final ApplicationEventPublisher events = mock(ApplicationEventPublisher.class);
    private final UserPreferencesServiceImpl service = new UserPreferencesServiceImpl(repository, events);
    private final UUID userId = UUID.randomUUID();

    @Test
    void aUserWhoNeverChangedAnythingGetsTheDefaults() {
        when(repository.findById(userId)).thenReturn(Optional.empty());

        assertThat(service.get(userId)).isEqualTo(UserPreferencesResponse.defaults());
        assertThat(service.get(userId).notifyPortraitSongs()).isTrue();
    }

    @Test
    void theStoredChoiceWinsOverTheDefault() {
        when(repository.findById(userId)).thenReturn(Optional.of(stored(false)));

        assertThat(service.get(userId).notifyPortraitSongs()).isFalse();
    }

    @Test
    void updatingWritesThroughTheUpsertAndAnswersWithWhatWasChosen() {
        UserPreferencesResponse response = service.update(userId, new UpdateUserPreferencesRequest(false));

        verify(repository).upsert(userId, false);
        assertThat(response.notifyPortraitSongs()).isFalse();
    }

    @Test
    void theChangeIsAnnouncedWithTheValuesAsTheyAreNow() {
        service.update(userId, new UpdateUserPreferencesRequest(false));

        verify(events).publishEvent(new UserPreferencesChangedEvent(userId, false));
    }

    @Test
    void readingNeverWrites() {
        when(repository.findById(userId)).thenReturn(Optional.empty());

        service.get(userId);

        verify(repository, never()).upsert(org.mockito.ArgumentMatchers.any(), org.mockito.ArgumentMatchers.anyBoolean());
        verify(repository, never()).save(org.mockito.ArgumentMatchers.any());
        verifyNoInteractions(events);
    }

    private static UserPreferences stored(boolean notifyPortraitSongs) {
        try {
            Constructor<UserPreferences> constructor = UserPreferences.class.getDeclaredConstructor();
            constructor.setAccessible(true);
            UserPreferences preferences = constructor.newInstance();
            ReflectionTestUtils.setField(preferences, "notifyPortraitSongs", notifyPortraitSongs);
            return preferences;
        } catch (ReflectiveOperationException e) {
            throw new IllegalStateException(e);
        }
    }
}
