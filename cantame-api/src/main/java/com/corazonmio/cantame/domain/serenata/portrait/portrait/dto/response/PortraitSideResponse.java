package com.corazonmio.cantame.domain.serenata.portrait.portrait.dto.response;

import com.corazonmio.cantame.domain.serenata.portrait.look.dto.response.LookResponse;

/* One side of a portrait as a visitor sees it. look is null when the side has no songs yet. */
public record PortraitSideResponse(LookResponse look, long songCount) {}
