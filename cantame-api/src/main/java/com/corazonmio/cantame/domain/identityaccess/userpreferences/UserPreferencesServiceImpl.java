package com.corazonmio.cantame.domain.identityaccess.userpreferences;

import java.util.UUID;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.corazonmio.cantame.domain.identityaccess.userpreferences.dto.request.UpdateUserPreferencesRequest;
import com.corazonmio.cantame.domain.identityaccess.userpreferences.dto.response.UserPreferencesResponse;
import com.corazonmio.cantame.domain.identityaccess.userpreferences.event.UserPreferencesChangedEvent;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserPreferencesServiceImpl implements UserPreferencesService {

    private final UserPreferencesRepository preferencesRepository;
    private final ApplicationEventPublisher events;

    @Override
    @Transactional(readOnly = true)
    public UserPreferencesResponse get(UUID userId) {
        return preferencesRepository.findById(userId)
                .map(UserPreferencesResponse::from)
                .orElseGet(UserPreferencesResponse::defaults);
    }

    @Override
    @Transactional
    public UserPreferencesResponse update(UUID userId, UpdateUserPreferencesRequest request) {
        preferencesRepository.upsert(userId, request.notifyPortraitSongs());
        events.publishEvent(new UserPreferencesChangedEvent(userId, request.notifyPortraitSongs()));
        return new UserPreferencesResponse(request.notifyPortraitSongs());
    }
}
