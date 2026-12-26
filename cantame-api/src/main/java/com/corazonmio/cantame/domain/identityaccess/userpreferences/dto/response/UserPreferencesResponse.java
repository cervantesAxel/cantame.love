package com.corazonmio.cantame.domain.identityaccess.userpreferences.dto.response;

import com.corazonmio.cantame.domain.identityaccess.userpreferences.entity.UserPreferences;

public record UserPreferencesResponse(boolean notifyPortraitSongs) {

    public static UserPreferencesResponse from(UserPreferences preferences) {
        return new UserPreferencesResponse(preferences.isNotifyPortraitSongs());
    }

    public static UserPreferencesResponse defaults() {
        return new UserPreferencesResponse(UserPreferences.DEFAULT_NOTIFY_PORTRAIT_SONGS);
    }
}
