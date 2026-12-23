package com.corazonmio.cantame.domain.serenata.serenade;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.corazonmio.cantame.domain.identityaccess.user.UserService;
import com.corazonmio.cantame.domain.identityaccess.user.entity.User;
import com.corazonmio.cantame.domain.serenata.season.SeasonRepository;
import com.corazonmio.cantame.domain.serenata.season.entity.Season;
import com.corazonmio.cantame.domain.serenata.season.exception.NoActiveSeasonException;
import com.corazonmio.cantame.domain.serenata.serenade.dto.mapper.SerenadeMapper;
import com.corazonmio.cantame.domain.serenata.serenade.dto.response.PublicSerenadeResponse;
import com.corazonmio.cantame.domain.serenata.serenade.dto.response.SerenadeResponse;
import com.corazonmio.cantame.domain.serenata.serenade.entity.Serenade;
import com.corazonmio.cantame.domain.serenata.serenade.enums.SerenadeStatus;
import com.corazonmio.cantame.domain.serenata.serenade.record.SerenadeCover;
import com.corazonmio.cantame.domain.serenata.serenade.record.SerenadeDedicationCount;
import com.corazonmio.cantame.domain.serenata.serenade.exception.SerenadeAlreadyExistsException;
import com.corazonmio.cantame.domain.serenata.serenade.exception.SerenadeCreationClosedException;
import com.corazonmio.cantame.domain.serenata.serenade.exception.SerenadeNotFoundException;

import com.corazonmio.cantame.shared.pagination.Paginated;
import com.corazonmio.cantame.shared.pagination.Paginator;
import com.corazonmio.cantame.shared.pagination.dto.OffsetQuery;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SerenadeServiceImpl implements SerenadeService {

    private static final int MAX_SLUG_ATTEMPTS = 5;
    // Covers on a record of the history: the label has room for four
    private static final int COVERS_PER_SERENADE = 4;

    private final SerenadeRepository serenadeRepository;
    private final SeasonRepository seasonRepository;
    private final UserService userService;
    private final SlugGenerator slugGenerator;
    private final SerenadeMapper serenadeMapper;
    private final Paginator paginator;

    @Override
    @Transactional
    public SerenadeResponse create(UUID userId) {
        Instant now = Instant.now();

        Season season = seasonRepository.findFirstByStartsAtLessThanEqualOrderByStartsAtDesc(now)
                .orElseThrow(NoActiveSeasonException::new);
        if (!now.isBefore(season.getReceivingEndsAt())) {
            throw new SerenadeCreationClosedException();
        }
        if (serenadeRepository.existsByUser_UserIdAndSeason_SeasonId(userId, season.getSeasonId())) {
            throw new SerenadeAlreadyExistsException();
        }

        User user = userService.getUserByIdOrThrow(userId);
        Serenade serenade = new Serenade(user, season, uniqueSlug(user.getDisplayName()));
        try {
            serenade = serenadeRepository.saveAndFlush(serenade);
        } catch (DataIntegrityViolationException e) {
            throw new SerenadeAlreadyExistsException();
        }
        // Nobody can have dedicated to it yet
        return serenadeMapper.toResponse(serenade, now, 0);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<SerenadeResponse> findMine(UUID userId) {
        Instant now = Instant.now();
        return seasonRepository.findFirstByStartsAtLessThanEqualOrderByStartsAtDesc(now)
                .flatMap(season -> serenadeRepository
                        .findByUser_UserIdAndSeason_SeasonId(userId, season.getSeasonId()))
                .map(serenade -> withCount(serenade, now));
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<SerenadeResponse> findLastMine(UUID userId) {
        Instant now = Instant.now();
        return serenadeRepository.findFirstByUser_UserIdOrderByCreatedAtDesc(userId)
                .map(serenade -> withCount(serenade, now));
    }

    @Override
    @Transactional(readOnly = true)
    public Paginated<List<SerenadeResponse>> findAllMine(UUID userId, OffsetQuery query) {
        Instant now = Instant.now();
        Pageable pageable = PageRequest.of(query.page() - 1, query.limit(),
                Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("serenadeId")));
        Page<Serenade> page = serenadeRepository.findByUser_UserId(userId, pageable);
        //One query for the whole page instead of one per serenade
        Map<UUID, Long> counts = serenadeRepository
                .countDedications(page.getContent().stream().map(Serenade::getSerenadeId).toList())
                .stream()
                .collect(Collectors.toMap(SerenadeDedicationCount::serenadeId, SerenadeDedicationCount::total));
        Map<UUID, List<String>> covers = coversOfOpened(page.getContent(), now);
        return paginator.offset(
                page,
                query.page(), query.limit(),
                serenade -> serenadeMapper.toResponse(serenade, now,
                        counts.getOrDefault(serenade.getSerenadeId(), 0L),
                        covers.getOrDefault(serenade.getSerenadeId(), List.of())));
    }

    /* What a record on the shelf shows. Only serenades that have opened: before that the songs stay a secret. */
    private Map<UUID, List<String>> coversOfOpened(List<Serenade> serenades, Instant now) {
        List<UUID> opened = serenades.stream()
                .filter(serenade -> serenade.statusAt(now) == SerenadeStatus.CLOSED)
                .map(Serenade::getSerenadeId)
                .toList();
        if (opened.isEmpty()) {
            return Map.of();
        }
        return serenadeRepository.findCovers(opened, COVERS_PER_SERENADE).stream()
                .collect(Collectors.groupingBy(SerenadeCover::getSerenadeId,
                        Collectors.mapping(SerenadeCover::getThumbnailUrl, Collectors.toList())));
    }

    private SerenadeResponse withCount(Serenade serenade, Instant now) {
        return serenadeMapper.toResponse(serenade, now, serenadeRepository.countDedications(serenade.getSerenadeId()));
    }

    @Override
    @Transactional(readOnly = true)
    public PublicSerenadeResponse getBySlugOrThrow(String slug) {
        Instant now = Instant.now();
        return serenadeRepository.findBySlug(slug)
                .map(serenade -> serenadeMapper.toPublicResponse(serenade, now))
                .orElseThrow(() -> new SerenadeNotFoundException(slug));
    }

    private String uniqueSlug(String displayName) {
        for (int attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
            String slug = slugGenerator.generate(displayName);
            if (!serenadeRepository.existsBySlug(slug)) {
                return slug;
            }
        }
        throw new IllegalStateException("Could not generate a unique serenade slug");
    }
}
