package com.corazonmio.cantame.domain.serenata.dedication.dto.response;

import java.time.Instant;
import java.util.UUID;

import com.corazonmio.cantame.domain.serenata.dedication.enums.DedicationStatus;

public record DedicationResponse(
    UUID id,
    SongResponse song,
    String fromName,
    String message,
    DedicationStatus status,
    Instant createdAt
) {}
