package com.corazonmio.cantame.domain.identityaccess.userpreferences.dto.request;

import jakarta.validation.constraints.NotNull;

public record UpdateUserPreferencesRequest(@NotNull Boolean notifyPortraitSongs) {}
