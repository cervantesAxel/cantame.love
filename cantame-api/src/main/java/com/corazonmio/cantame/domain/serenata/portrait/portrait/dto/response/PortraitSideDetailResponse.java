package com.corazonmio.cantame.domain.serenata.portrait.portrait.dto.response;

import com.corazonmio.cantame.domain.serenata.portrait.look.dto.response.LookResponse;
import com.corazonmio.cantame.domain.serenata.portrait.look.dto.response.LookSnapshotResponse;

/*
 * One side of a portrait as its owner sees it. look is what to draw: the stored one once archived, otherwise the
 * current one. stored (null while ACTIVE) and current (null if the side has no songs) are both given so a client can
 * tell when the rules have moved on since the portrait was archived.
 */
public record PortraitSideDetailResponse(
    LookResponse look,
    long songCount,
    LookSnapshotResponse stored,
    LookSnapshotResponse current
) {}
