package com.corazonmio.cantame.domain.identityaccess.userpreferences;

import java.util.UUID;

import com.corazonmio.cantame.domain.identityaccess.userpreferences.dto.request.UpdateUserPreferencesRequest;
import com.corazonmio.cantame.domain.identityaccess.userpreferences.dto.response.UserPreferencesResponse;

public interface UserPreferencesService {
    /* The preferences of a user; the defaults when they never changed any */
    UserPreferencesResponse get(UUID userId);
    UserPreferencesResponse update(UUID userId, UpdateUserPreferencesRequest request);
}
