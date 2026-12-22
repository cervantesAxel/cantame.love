package com.corazonmio.cantame.domain.serenata.dedication.dto.mapper;

import com.corazonmio.cantame.domain.serenata.dedication.dto.response.DedicationResponse;
import com.corazonmio.cantame.domain.serenata.dedication.dto.response.SongResponse;
import com.corazonmio.cantame.domain.serenata.dedication.entity.Dedication;
import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;

public final class DedicationMapper {

    private DedicationMapper() {}

    public static DedicationResponse toResponse(Dedication dedication) {
        SongRef song = dedication.getSong();
        return new DedicationResponse(
            dedication.getDedicationId(),
            new SongResponse(
                song.getProvider(),
                song.getExternalId(),
                song.getTitle(),
                song.getArtist(),
                song.getThumbnailUrl()),
            dedication.getFromName(),
            dedication.getMessage(),
            dedication.getDedicationStatus(),
            dedication.getCreatedAt());
    }
}
