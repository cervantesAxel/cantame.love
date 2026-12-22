package com.corazonmio.cantame.domain.serenata.season;

import java.time.Instant;
import java.util.Optional;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import com.corazonmio.cantame.domain.serenata.season.dto.mapper.SeasonMapper;
import com.corazonmio.cantame.domain.serenata.season.dto.request.CreateSeasonRequest;
import com.corazonmio.cantame.domain.serenata.season.dto.response.SeasonResponse;
import com.corazonmio.cantame.domain.serenata.season.entity.Season;
import com.corazonmio.cantame.domain.serenata.season.exception.InvalidSeasonTimelineException;
import com.corazonmio.cantame.domain.serenata.season.exception.SeasonAlreadyExistsException;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SeasonServiceImpl implements SeasonService {
    private final SeasonRepository seasonRepository;

    @Override
    @Transactional
    public Optional<SeasonResponse> findCurrentSeason() {
        Instant now = Instant.now();
        return seasonRepository.findFirstByStartsAtLessThanEqualOrderByStartsAtDesc(now)
            .or(() -> seasonRepository.findFirstByStartsAtAfterOrderByStartsAtAsc(now))
            .map(SeasonMapper::toResponse);
    }

    @Override
    @Transactional
    public Optional<SeasonResponse> findBySlugOrNull(String slug) {
        return seasonRepository.findBySlug(slug).map(SeasonMapper::toResponse);
    }

    @Override
    @Transactional
    public SeasonResponse create(CreateSeasonRequest request) {
        // Same rule as ck_seasons_timeline: checked here to answer with a clear message instead of a constraint error
        if (!request.startsAt().isBefore(request.receivingEndsAt()) || request.opensAt().isBefore(request.receivingEndsAt())) {
            throw new InvalidSeasonTimelineException();
        }
        if (seasonRepository.findBySlug(request.slug()).isPresent()) {
            throw new SeasonAlreadyExistsException(request.slug());
        }
        try {
            Season season = seasonRepository.saveAndFlush(
                new Season(request.slug(), request.startsAt(), request.receivingEndsAt(), request.opensAt()));
            return SeasonMapper.toResponse(season);
        } catch (DataIntegrityViolationException e) {
            // Two creations of the same slug raced past the check above: the unique index decided
            throw new SeasonAlreadyExistsException(request.slug());
        }
    }
}
