package com.corazonmio.cantame.domain.serenata.song.record;

import com.corazonmio.cantame.domain.serenata.dedication.enums.SongProvider;

public record SongInfo(
    SongProvider provider,
    String externalId, 
    String title,
    String artist,
    String artworkUrl,
    String previewUrl,
    String externalUrl,
    String genre
) {}
