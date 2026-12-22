package com.corazonmio.cantame.domain.serenata.serenade;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.corazonmio.cantame.domain.serenata.serenade.dto.response.PublicSerenadeResponse;
import com.corazonmio.cantame.domain.serenata.serenade.dto.response.SerenadeResponse;
import com.corazonmio.cantame.shared.pagination.Paginated;
import com.corazonmio.cantame.shared.pagination.dto.OffsetQuery;

public interface SerenadeService {
    SerenadeResponse create(UUID userId);

    /* The user's serenade for the current season, if any */
    Optional<SerenadeResponse> findMine(UUID userId);

    /* The user's most recent serenade, whatever its season */
    Optional<SerenadeResponse> findLastMine(UUID userId);

    /* All the user's serenades, newest first */
    Paginated<List<SerenadeResponse>> findAllMine(UUID userId, OffsetQuery query);

    PublicSerenadeResponse getBySlugOrThrow(String slug);
}
