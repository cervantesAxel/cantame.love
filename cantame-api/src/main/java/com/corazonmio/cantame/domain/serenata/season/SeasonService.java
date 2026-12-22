package com.corazonmio.cantame.domain.serenata.season;

import java.util.Optional;

import com.corazonmio.cantame.domain.serenata.season.dto.request.CreateSeasonRequest;
import com.corazonmio.cantame.domain.serenata.season.dto.response.SeasonResponse;

public interface SeasonService {
    Optional<SeasonResponse> findCurrentSeason();

    Optional<SeasonResponse> findBySlugOrNull(String slug);

    SeasonResponse create(CreateSeasonRequest request);
}
