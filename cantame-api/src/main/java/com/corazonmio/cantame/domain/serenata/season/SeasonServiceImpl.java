package com.corazonmio.cantame.domain.serenata.season;

import java.time.Instant;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.corazonmio.cantame.domain.serenata.season.dto.mapper.SeasonMapper;
import com.corazonmio.cantame.domain.serenata.season.dto.response.SeasonResponse;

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
}
