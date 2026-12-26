package com.corazonmio.cantame.domain.serenata.portrait.portraitsong.dto.mapper;

import com.corazonmio.cantame.domain.serenata.dedication.dto.response.SongResponse;
import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;
import com.corazonmio.cantame.domain.serenata.portrait.portraitsong.dto.response.PortraitSongResponse;
import com.corazonmio.cantame.domain.serenata.portrait.portraitsong.entity.PortraitSong;

public final class PortraitSongMapper {

    private PortraitSongMapper() {}

    public static PortraitSongResponse toResponse(PortraitSong portraitSong) {
        SongRef song = portraitSong.getSong();
        return new PortraitSongResponse(
            portraitSong.getPortraitSongId(),
            new SongResponse(song.getProvider(), song.getExternalId(), song.getTitle(), song.getArtist(),
                song.getThumbnailUrl()),
            portraitSong.getPortraitSongStatus(),
            portraitSong.getCreatedAt());
    }
}
