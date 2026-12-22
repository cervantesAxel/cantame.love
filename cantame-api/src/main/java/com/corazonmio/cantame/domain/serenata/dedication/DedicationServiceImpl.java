package com.corazonmio.cantame.domain.serenata.dedication;

import java.time.Instant;
import java.util.List;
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
import com.corazonmio.cantame.domain.serenata.serenade.SerenadeRepository;
import com.corazonmio.cantame.domain.serenata.serenade.entity.Serenade;
import com.corazonmio.cantame.domain.serenata.serenade.enums.SerenadeStatus;
import com.corazonmio.cantame.domain.serenata.serenade.exception.SerenadeNotFoundException;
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
    private final CursorCodec cursorCodec;
    private final Paginator paginator;

    @Override
    @Transactional
    public DedicationResponse create(String slug, CreateDedicationRequest request) {
        Instant now = Instant.now();
        Serenade serenade = findSerenadeOrThrow(slug);
        // The dates decide, not the stored status, because the opening job may run late
        if (serenade.statusAt(now) != SerenadeStatus.RECEIVING) {
            throw new SerenadeNotReceivingException();
        }

        SongRef song = new SongRef(
                request.provider(),
                request.externalId().trim(),
                request.title().trim(),
                request.artist().trim(),
                blankToNull(request.thumbnailUrl()));
        Dedication dedication = dedicationRepository.save(
                new Dedication(serenade, song, blankToNull(request.fromName()), blankToNull(request.message())));
        return DedicationMapper.toResponse(dedication);
    }

    @Override
    @Transactional(readOnly = true)
    public Paginated<List<DedicationResponse>> findBySerenade(String slug, CursorQuery query) {
        Serenade serenade = findSerenadeOrThrow(slug);
        if (serenade.statusAt(Instant.now()) != SerenadeStatus.CLOSED) {
            throw new SerenadeSealedException();
        }

        int limit = query.limit();
        Pageable window = PageRequest.ofSize(limit + 1);
        UUID serenadeId = serenade.getSerenadeId();

        List<Dedication> rows;
        if (query.after() == null) {
            rows = dedicationRepository.findFirstPage(serenadeId, DedicationStatus.VISIBLE, window);
        } else {
            TimeCursor cursor = cursorCodec.decode(query.after());
            rows = dedicationRepository.findPageAfter(
                    serenadeId, DedicationStatus.VISIBLE, cursor.at(), cursor.id(), window);
        }

        return paginator.cursor(rows, limit, query.after(),
                dedication -> new TimeCursor(dedication.getCreatedAt(), dedication.getDedicationId()),
                DedicationMapper::toResponse);
    }

    @Override
    @Transactional
    public DedicationResponse updateVisibility(UUID userId, UUID dedicationId, DedicationStatus status) {
        // Not owner and not found look the same, so ids of other people's dedications cannot be probed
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
