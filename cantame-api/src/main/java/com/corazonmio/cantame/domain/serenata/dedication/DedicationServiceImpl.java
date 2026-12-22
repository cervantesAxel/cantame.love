package com.corazonmio.cantame.domain.serenata.dedication;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.corazonmio.cantame.domain.serenata.dedication.dto.mapper.DedicationMapper;
import com.corazonmio.cantame.domain.serenata.dedication.dto.request.CreateDedicationRequest;
import com.corazonmio.cantame.domain.serenata.dedication.dto.response.DedicationResponse;
import com.corazonmio.cantame.domain.serenata.dedication.entity.Dedication;
import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;
import com.corazonmio.cantame.domain.serenata.dedication.enums.DedicationStatus;
import com.corazonmio.cantame.domain.serenata.dedication.exception.DedicationNotFoundException;
import com.corazonmio.cantame.domain.serenata.dedication.exception.SerenadeNotReceivingException;
import com.corazonmio.cantame.domain.serenata.dedication.exception.SerenadeSealedException;
import com.corazonmio.cantame.domain.serenata.season.SeasonRepository;
import com.corazonmio.cantame.domain.serenata.serenade.SerenadeRepository;
import com.corazonmio.cantame.domain.serenata.serenade.entity.Serenade;
import com.corazonmio.cantame.domain.serenata.serenade.enums.SerenadeStatus;
import com.corazonmio.cantame.domain.serenata.serenade.exception.MySerenadeNotFoundException;
import com.corazonmio.cantame.domain.serenata.serenade.exception.SerenadeNotFoundException;
import com.corazonmio.cantame.domain.serenata.song.SongCatalogService;
import com.corazonmio.cantame.domain.serenata.song.record.SongInfo;
import com.corazonmio.cantame.shared.pagination.CursorCodec;
import com.corazonmio.cantame.shared.pagination.Paginated;
import com.corazonmio.cantame.shared.pagination.Paginator;
import com.corazonmio.cantame.shared.pagination.TimeCursor;
import com.corazonmio.cantame.shared.pagination.dto.CursorQuery;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DedicationServiceImpl implements DedicationService {

    private final DedicationRepository dedicationRepository;
    private final SerenadeRepository serenadeRepository;
    private final SeasonRepository seasonRepository;
    private final CursorCodec cursorCodec;
    private final Paginator paginator;
    private final SongCatalogService songCatalogService;

    @Override
    @Transactional
    public DedicationResponse create(String slug, CreateDedicationRequest request) {
        Instant now = Instant.now();
        Serenade serenade = findSerenadeOrThrow(slug);
        // The dates decide, not the stored status, because the opening job may run late
        if (serenade.statusAt(now) != SerenadeStatus.RECEIVING) {
            throw new SerenadeNotReceivingException();
        }

        SongInfo song = songCatalogService.findSongByIdOrThrow(request.externalId());

        SongRef songRef = new SongRef(
                request.provider(),
                request.externalId().trim(),
                song.title().trim(),
                song.artist().trim(),
                blankToNull(song.previewUrl()));
        Dedication dedication = dedicationRepository.save(
                new Dedication(serenade, songRef, blankToNull(request.fromName()), blankToNull(request.message())));
        return DedicationMapper.toResponse(dedication);
    }

    @Override
    @Transactional(readOnly = true)
    public Paginated<List<DedicationResponse>> findBySerenade(String slug, CursorQuery query) {
        Serenade serenade = findSerenadeOrThrow(slug);
        requireOpened(serenade);
        return page(serenade.getSerenadeId(), query, DedicationStatus.VISIBLE);
    }

    @Override
    @Transactional(readOnly = true)
    public Paginated<List<DedicationResponse>> findMine(UUID userId, CursorQuery query) {
        Instant now = Instant.now();
        Serenade serenade = seasonRepository.findFirstByStartsAtLessThanEqualOrderByStartsAtDesc(now)
                .flatMap(season -> serenadeRepository
                        .findByUser_UserIdAndSeason_SeasonId(userId, season.getSeasonId()))
                .orElseThrow(MySerenadeNotFoundException::new);
        // The owner does not get to peek either: the surprise holds until it opens
        requireOpened(serenade);
        return page(serenade.getSerenadeId(), query, null);
    }

    private void requireOpened(Serenade serenade) {
        if (serenade.statusAt(Instant.now()) != SerenadeStatus.CLOSED) {
            throw new SerenadeSealedException();
        }
    }

    /* status == null means every status (owner view) */
    private Paginated<List<DedicationResponse>> page(UUID serenadeId, CursorQuery query, DedicationStatus status) {
        int limit = query.limit();
        Pageable window = PageRequest.ofSize(limit + 1);
        TimeCursor cursor = query.after() == null ? null : cursorCodec.decode(query.after());

        List<Dedication> rows;
        if (status == null) {
            rows = cursor == null
                    ? dedicationRepository.findAllFirstPage(serenadeId, window)
                    : dedicationRepository.findAllPageAfter(serenadeId, cursor.at(), cursor.id(), window);
        } else {
            rows = cursor == null
                    ? dedicationRepository.findFirstPage(serenadeId, status, window)
                    : dedicationRepository.findPageAfter(serenadeId, status, cursor.at(), cursor.id(), window);
        }

        return paginator.cursor(rows, limit, query.after(),
                dedication -> new TimeCursor(dedication.getCreatedAt(), dedication.getDedicationId()),
                DedicationMapper::toResponse);
    }

    @Override
    @Transactional
    public DedicationResponse updateVisibility(UUID userId, UUID dedicationId, DedicationStatus status) {
        Dedication dedication = dedicationRepository.findByDedicationId(dedicationId)
                .filter(found -> found.getSerenade().getUser().getUserId().equals(userId))
                .orElseThrow(() -> new DedicationNotFoundException(dedicationId));
        dedication.changeStatus(status);
        return DedicationMapper.toResponse(dedication);
    }

    private Serenade findSerenadeOrThrow(String slug) {
        return serenadeRepository.findBySlug(slug)
                .orElseThrow(() -> new SerenadeNotFoundException(slug));
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
