package com.corazonmio.cantame.domain.serenata.song.dto.mapper;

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

    public static SongPreviewResponse fromSongInfoToSongPreviewResponse(SongInfo song) {
        return new SongPreviewResponse(song.externalId(), song.previewUrl());
    }
}
