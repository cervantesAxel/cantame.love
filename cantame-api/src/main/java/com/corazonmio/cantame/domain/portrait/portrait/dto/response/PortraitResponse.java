package com.corazonmio.cantame.domain.portrait.portrait.dto.response;

import java.time.Instant;
import java.util.UUID;

import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitStatus;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitVisibility;

/* The owner's view: always both sides, whatever the visibility says */
public record PortraitResponse(
    UUID id,
    String slug,
    String url,
    PortraitStatus status,
    PortraitVisibility visibility,
    Instant createdAt,
    /* When it was created; null while it is a draft */
    Instant sealedAt,
    Instant archivedAt,
    PortraitSideDetailResponse self,
    PortraitSideDetailResponse others
) {}
