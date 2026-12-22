package com.corazonmio.cantame.domain.serenata.serenade;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.dao.DataIntegrityViolationException;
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
        return serenadeMapper.toResponse(serenade, now);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<SerenadeResponse> findMine(UUID userId) {
        Instant now = Instant.now();
        return seasonRepository.findFirstByStartsAtLessThanEqualOrderByStartsAtDesc(now)
                .flatMap(season -> serenadeRepository
                        .findByUser_UserIdAndSeason_SeasonId(userId, season.getSeasonId()))
                .map(serenade -> serenadeMapper.toResponse(serenade, now));
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<SerenadeResponse> findLastMine(UUID userId) {
        Instant now = Instant.now();
        return serenadeRepository.findFirstByUser_UserIdOrderByCreatedAtDesc(userId)
                .map(serenade -> serenadeMapper.toResponse(serenade, now));
    }

    @Override
    @Transactional(readOnly = true)
    public Paginated<List<SerenadeResponse>> findAllMine(UUID userId, OffsetQuery query) {
        Instant now = Instant.now();
        Pageable pageable = PageRequest.of(query.page() - 1, query.limit(),
                Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("serenadeId")));
        return paginator.offset(
                serenadeRepository.findByUser_UserId(userId, pageable),
                query.page(), query.limit(),
                serenade -> serenadeMapper.toResponse(serenade, now));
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
