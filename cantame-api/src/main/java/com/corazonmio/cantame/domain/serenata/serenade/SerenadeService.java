package com.corazonmio.cantame.domain.serenata.serenade;

import java.util.Optional;
import java.util.UUID;

import com.corazonmio.cantame.domain.serenata.serenade.dto.response.PublicSerenadeResponse;
import com.corazonmio.cantame.domain.serenata.serenade.dto.response.SerenadeResponse;

public interface SerenadeService {
    SerenadeResponse create(UUID userId);

    /* The user's serenade for the current season, if any */
    Optional<SerenadeResponse> findMine(UUID userId);

    /* The user's most recent serenade, whatever its season */
    Optional<SerenadeResponse> findLastMine(UUID userId);

    PublicSerenadeResponse getBySlugOrThrow(String slug);
}
