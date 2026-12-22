package com.corazonmio.cantame.domain.serenata.serenade.dto.response;

import com.corazonmio.cantame.domain.serenata.season.dto.response.SeasonResponse;
import com.corazonmio.cantame.domain.serenata.serenade.enums.SerenadeStatus;

/* What any visitor sees: never the owner's email or internal ids */
public record PublicSerenadeResponse(
    String slug,
    String url,
    String title,
    String description,
    SerenadeStatus status,
    String ownerName,
    SeasonResponse season
) {}
