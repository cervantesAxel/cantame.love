package com.corazonmio.cantame.domain.serenata.portrait.portraitsong.dto.response;

import java.time.Instant;
import java.util.UUID;

import com.corazonmio.cantame.domain.serenata.dedication.dto.response.SongResponse;
import com.corazonmio.cantame.domain.serenata.portrait.portraitsong.enums.PortraitSongStatus;

/* Nothing here says who sent a song: contributors are anonymous */
public record PortraitSongResponse(
    UUID id,
    SongResponse song,
    PortraitSongStatus status,
    Instant createdAt
) {}
