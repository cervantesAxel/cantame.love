package com.corazonmio.cantame.domain.serenata.portrait.portraitsong.dto.request;

import com.corazonmio.cantame.domain.serenata.portrait.portraitsong.enums.PortraitSongStatus;

import jakarta.validation.constraints.NotNull;

public record UpdatePortraitSongVisibilityRequest(@NotNull PortraitSongStatus status) {}
