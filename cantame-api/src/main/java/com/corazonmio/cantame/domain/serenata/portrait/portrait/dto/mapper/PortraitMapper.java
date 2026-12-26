package com.corazonmio.cantame.domain.serenata.portrait.portrait.dto.mapper;

import org.springframework.stereotype.Component;

import com.corazonmio.cantame.domain.serenata.portrait.look.dto.response.LookResponse;
import com.corazonmio.cantame.domain.serenata.portrait.look.entity.LookItem;
import com.corazonmio.cantame.domain.serenata.portrait.look.entity.PortraitLook;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.dto.response.PortraitResponse;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.dto.response.PortraitSideDetailResponse;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.dto.response.PortraitSideResponse;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.dto.response.PortraitSummaryResponse;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.dto.response.PublicPortraitResponse;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.infrastructure.config.FrontendProperties;

import lombok.RequiredArgsConstructor;

/* A component and not a static class because the url depends on FrontendProperties */
@Component
@RequiredArgsConstructor
public class PortraitMapper {

    private final FrontendProperties frontend;

    /* Reading the id of a lazy item does not load it from the database */
    public LookResponse toLook(PortraitLook look) {
        return new LookResponse(
            idOf(look.getHeadAccessory()),
            idOf(look.getShirt()),
            idOf(look.getOuterwear()),
            idOf(look.getBottom()),
            idOf(look.getShoes()),
            idOf(look.getBodyAccessory()),
            idOf(look.getTone()));
    }

    public PortraitResponse toOwnerResponse(Portrait portrait, PortraitSideDetailResponse self,
            PortraitSideDetailResponse others) {
        return new PortraitResponse(
            portrait.getPortraitId(),
            portrait.getSlug(),
            frontend.portraitUrl(portrait.getSlug()),
            portrait.getPortraitStatus(),
            portrait.getVisibility(),
            portrait.getCreatedAt(),
            portrait.getArchivedAt(),
            self,
            others);
    }

    public PortraitSummaryResponse toSummary(Portrait portrait, long selfSongCount, long othersSongCount) {
        return new PortraitSummaryResponse(
            portrait.getPortraitId(),
            portrait.getSlug(),
            frontend.portraitUrl(portrait.getSlug()),
            portrait.getPortraitStatus(),
            portrait.getVisibility(),
            portrait.getCreatedAt(),
            portrait.getArchivedAt(),
            selfSongCount,
            othersSongCount);
    }

    public PublicPortraitResponse toPublicResponse(Portrait portrait, boolean youContributed,
            PortraitSideResponse self, PortraitSideResponse others) {
        return new PublicPortraitResponse(
            portrait.getSlug(),
            portrait.getUser().getDisplayName(),
            portrait.getPortraitStatus(),
            !portrait.isArchived(),
            youContributed,
            self,
            others);
    }

    private static String idOf(LookItem item) {
        return item == null ? null : item.getLookItemId();
    }
}
