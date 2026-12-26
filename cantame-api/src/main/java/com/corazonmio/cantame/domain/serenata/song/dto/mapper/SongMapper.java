package com.corazonmio.cantame.domain.serenata.song.dto.mapper;

import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;
import com.corazonmio.cantame.domain.serenata.song.record.SongInfo;
import com.corazonmio.cantame.domain.serenata.song.record.SongPreviewResponse;
import com.corazonmio.cantame.domain.serenata.song.record.SongSearchResponse;

public class SongMapper {
    private SongMapper() {}

    public static SongSearchResponse fromSongInfoToSongSearchResponse(SongInfo song) {
        return new SongSearchResponse(
            song.provider(),
            song.externalId(),
            song.title(),
            song.artist(),
            song.artworkUrl(),
            song.previewUrl()
        );
    }

    /* The copy of a song that a dedication or a portrait keeps: trimmed, and with nothing but null for what is missing */
    public static SongRef toSongRef(SongInfo song) {
        return new SongRef(
            song.provider(),
            song.externalId(),
            song.title().trim(),
            song.artist().trim(),
            blankToNull(song.artworkUrl()),
            blankToNull(song.genre())
        );
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    public static SongPreviewResponse fromSongInfoToSongPreviewResponse(SongInfo song) {
        return new SongPreviewResponse(song.externalId(), song.previewUrl());
    }
}
