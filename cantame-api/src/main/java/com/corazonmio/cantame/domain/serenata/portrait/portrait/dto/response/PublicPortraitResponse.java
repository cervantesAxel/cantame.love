package com.corazonmio.cantame.domain.serenata.portrait.portrait.dto.response;

import com.corazonmio.cantame.domain.serenata.portrait.portrait.enums.PortraitStatus;

/* What a visitor of the link gets. A side the owner does not allow (see PortraitVisibility) is null as a whole. */
public record PublicPortraitResponse(
    String slug,
    String ownerName,
    PortraitStatus status,
    boolean acceptsSongs,
    boolean youContributed,
    PortraitSideResponse self,
    PortraitSideResponse others
) {}
