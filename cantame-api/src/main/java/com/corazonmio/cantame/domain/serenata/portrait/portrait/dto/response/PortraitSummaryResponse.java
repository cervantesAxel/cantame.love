package com.corazonmio.cantame.domain.serenata.portrait.portrait.dto.response;

import java.time.Instant;
import java.util.UUID;

import com.corazonmio.cantame.domain.serenata.portrait.portrait.enums.PortraitStatus;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.enums.PortraitVisibility;

/* A row of the owner's list: no looks, so listing never runs the rules */
public record PortraitSummaryResponse(
    UUID id,
    String slug,
    String url,
    PortraitStatus status,
    PortraitVisibility visibility,
    Instant createdAt,
    Instant archivedAt,
    long selfSongCount,
    long othersSongCount
) {}
