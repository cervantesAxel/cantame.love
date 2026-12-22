package com.corazonmio.cantame.domain.serenata.season.dto.response;

import java.time.Instant;
import java.util.UUID;

public record SeasonResponse(
    UUID seasonId,
    String slug,
    Instant startsAt,
    Instant receivingEndsAt,
    Instant opensAt
) {}
