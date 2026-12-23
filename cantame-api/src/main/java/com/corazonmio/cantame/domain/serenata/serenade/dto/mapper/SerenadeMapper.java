package com.corazonmio.cantame.domain.serenata.serenade.dto.mapper;

import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Component;

import com.corazonmio.cantame.domain.serenata.season.dto.mapper.SeasonMapper;
import com.corazonmio.cantame.domain.serenata.serenade.dto.response.PublicSerenadeResponse;
import com.corazonmio.cantame.domain.serenata.serenade.dto.response.SerenadeResponse;
import com.corazonmio.cantame.domain.serenata.serenade.entity.Serenade;
import com.corazonmio.cantame.infrastructure.config.FrontendProperties;

import lombok.RequiredArgsConstructor;

/* A component and not a static class because the url depends on FrontendProperties */
@Component
@RequiredArgsConstructor
public class SerenadeMapper {

    private final FrontendProperties frontend;

    public SerenadeResponse toResponse(Serenade serenade, Instant now, long dedicationCount) {
        return toResponse(serenade, now, dedicationCount, List.of());
    }

    public SerenadeResponse toResponse(Serenade serenade, Instant now, long dedicationCount, List<String> covers) {
        return new SerenadeResponse(
            serenade.getSerenadeId(),
            serenade.getSlug(),
            frontend.serenadeUrl(serenade.getSlug()),
            serenade.getTitle(),
            serenade.getDescription(),
            serenade.statusAt(now),
            SeasonMapper.toResponse(serenade.getSeason()),
            serenade.getCreatedAt(),
            serenade.getClosedAt(),
            dedicationCount,
            covers);
    }

    public PublicSerenadeResponse toPublicResponse(Serenade serenade, Instant now) {
        return new PublicSerenadeResponse(
            serenade.getSlug(),
            frontend.serenadeUrl(serenade.getSlug()),
            serenade.getTitle(),
            serenade.getDescription(),
            serenade.statusAt(now),
            serenade.getUser().getDisplayName(),
            SeasonMapper.toResponse(serenade.getSeason()));
    }
}
