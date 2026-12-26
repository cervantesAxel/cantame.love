package com.corazonmio.cantame.domain.portrait.portrait.dto.request;

import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitVisibility;

import jakarta.validation.constraints.NotNull;

public record UpdatePortraitVisibilityRequest(@NotNull PortraitVisibility visibility) {}
