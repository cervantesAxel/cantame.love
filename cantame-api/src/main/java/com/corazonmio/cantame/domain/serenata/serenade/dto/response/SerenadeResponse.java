package com.corazonmio.cantame.domain.serenata.serenade.dto.response;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.corazonmio.cantame.domain.serenata.season.dto.response.SeasonResponse;
import com.corazonmio.cantame.domain.serenata.serenade.enums.SerenadeStatus;

/* What the owner sees about their own serenade */
public record SerenadeResponse(
    UUID id,
    String slug,
    String url,
    String title,
    String description,
    SerenadeStatus status,
    SeasonResponse season,
    Instant createdAt,
    Instant closedAt,
    /* How many dedications arrived. Just the number: who sent what stays sealed until the serenade opens */
    long dedicationCount,
    /* Up to a few song covers, only once the serenade has opened (before that they stay sealed). Only in the history. */
    List<String> covers
) {}
