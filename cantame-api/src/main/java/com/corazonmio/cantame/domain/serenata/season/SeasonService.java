package com.corazonmio.cantame.domain.serenata.season;

import java.util.Optional;

import com.corazonmio.cantame.domain.serenata.season.dto.response.SeasonResponse;

public interface SeasonService {
    Optional<SeasonResponse> findCurrentSeason();
}
