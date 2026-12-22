package com.corazonmio.cantame.domain.serenata.dedication.dto.request;

import com.corazonmio.cantame.domain.serenata.dedication.enums.DedicationStatus;

import jakarta.validation.constraints.NotNull;

public record UpdateDedicationVisibilityRequest(@NotNull DedicationStatus status) {}
