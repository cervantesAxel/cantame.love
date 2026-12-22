package com.corazonmio.cantame.domain.serenata.season.dto.mapper;

import com.corazonmio.cantame.domain.serenata.season.dto.response.SeasonResponse;
import com.corazonmio.cantame.domain.serenata.season.entity.Season;

public final class SeasonMapper {

    private SeasonMapper() {}

    public static SeasonResponse toResponse(Season season) {
        return new SeasonResponse(
            season.getSeasonId(),
            season.getSlug(),
            season.getStartsAt(),
            season.getReceivingEndsAt(),
            season.getOpensAt());
    }
}
