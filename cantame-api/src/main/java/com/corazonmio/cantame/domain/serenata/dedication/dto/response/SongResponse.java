package com.corazonmio.cantame.domain.serenata.dedication.dto.response;

import com.corazonmio.cantame.domain.serenata.dedication.enums.SongProvider;

public record SongResponse(
    SongProvider provider,
    String externalId,
    String title,
    String artist,
    String thumbnailUrl
) {}
