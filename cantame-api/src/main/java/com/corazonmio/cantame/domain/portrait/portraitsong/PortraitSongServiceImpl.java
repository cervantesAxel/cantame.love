package com.corazonmio.cantame.domain.portrait.portraitsong;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;
import com.corazonmio.cantame.domain.portrait.portrait.PortraitLimits;
import com.corazonmio.cantame.domain.portrait.portrait.PortraitSqlState;
import com.corazonmio.cantame.domain.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitAuthor;
import com.corazonmio.cantame.domain.portrait.portrait.exception.PortraitArchivedException;
import com.corazonmio.cantame.domain.portrait.portrait.exception.PortraitNotSealedException;
import com.corazonmio.cantame.domain.portrait.portrait.exception.PortraitSealedException;
import com.corazonmio.cantame.domain.portrait.portraitsong.dto.mapper.PortraitSongMapper;
import com.corazonmio.cantame.domain.portrait.portraitsong.dto.response.PortraitSongResponse;
import com.corazonmio.cantame.domain.portrait.portraitsong.entity.PortraitSong;
import com.corazonmio.cantame.domain.portrait.portraitsong.enums.PortraitSongStatus;
import com.corazonmio.cantame.domain.portrait.portraitsong.event.OthersSongAddedEvent;
import com.corazonmio.cantame.domain.portrait.portraitsong.exception.ContributionLimitReachedException;
import com.corazonmio.cantame.domain.portrait.portraitsong.exception.OwnSongAlreadyAddedException;
import com.corazonmio.cantame.domain.portrait.portraitsong.exception.OwnSongCannotBeHiddenException;
import com.corazonmio.cantame.domain.portrait.portraitsong.exception.OwnSongLimitReachedException;
import com.corazonmio.cantame.domain.portrait.portraitsong.exception.PortraitSongNotFoundException;
import com.corazonmio.cantame.domain.portrait.portraitsong.exception.SongAlreadySentException;
import com.corazonmio.cantame.domain.portrait.portraitsong.record.PortraitSongCount;
import com.corazonmio.cantame.domain.serenata.song.SongCatalogService;
import com.corazonmio.cantame.domain.serenata.song.dto.mapper.SongMapper;
import com.corazonmio.cantame.shared.pagination.CursorCodec;
import com.corazonmio.cantame.shared.pagination.Paginated;
import com.corazonmio.cantame.shared.pagination.Paginator;
import com.corazonmio.cantame.shared.pagination.TimeCursor;
import com.corazonmio.cantame.shared.pagination.dto.CursorQuery;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class PortraitSongServiceImpl implements PortraitSongService {

    // Songs the rules read per side. It bounds the work of a public read: nobody caps how many devices contribute.
    static final int MAX_SONGS_FOR_LOOK = 200;

    private final PortraitSongRepository songRepository;
    private final SongCatalogService songCatalogService;
    private final CursorCodec cursorCodec;
    private final Paginator paginator;
    private final ApplicationEventPublisher events;

    @Override
    @Transactional
    public PortraitSongResponse addOwn(Portrait portrait, String externalId) {
        requireDraft(portrait);
        if (songRepository.countByPortrait_PortraitIdAndAuthor(portrait.getPortraitId(), PortraitAuthor.SELF)
                >= PortraitLimits.MAX_OWN_SONGS) {
            throw new OwnSongLimitReachedException(PortraitLimits.MAX_OWN_SONGS);
        }
        return PortraitSongMapper.toResponse(save(new PortraitSong(portrait, songRefOf(externalId))));
    }

    @Override
    @Transactional
    public void removeOwn(Portrait portrait, UUID songId) {
        PortraitSong song = findInOrThrow(portrait, songId);
        // This route is for the owner's own picks; what others sent is moderated, not deleted
        if (song.getAuthor() != PortraitAuthor.SELF) {
            throw new PortraitSongNotFoundException(songId);
        }
        requireDraft(portrait);
        try {
            songRepository.delete(song);
            songRepository.flush();
        } catch (DataIntegrityViolationException e) {
            // Same as in save: the check above can lose a race against creating or archiving the portrait
            String state = PortraitSqlState.of(e);
            if (PortraitSqlState.OWN_SONGS_SEALED.equals(state)) {
                log.debug("Own song removal rejected: portrait {} was created meanwhile", portrait.getPortraitId());
                throw new PortraitSealedException();
            }
            if (PortraitSqlState.ARCHIVED.equals(state)) {
                log.debug("Own song removal rejected: portrait {} was archived meanwhile", portrait.getPortraitId());
                throw new PortraitArchivedException();
            }
            log.error("Unexpected database error removing song {} of portrait {} (SQLSTATE {})",
                    songId, portrait.getPortraitId(), state, e);
            throw e;
        }
    }

    @Override
    @Transactional
    public PortraitSongResponse updateStatus(Portrait portrait, UUID songId, PortraitSongStatus status) {
        PortraitSong song = findInOrThrow(portrait, songId);
        if (song.getAuthor() != PortraitAuthor.OTHERS) {
            throw new OwnSongCannotBeHiddenException();
        }
        requireCreated(portrait);
        song.changeStatus(status);
        return PortraitSongMapper.toResponse(song);
    }

    @Override
    @Transactional(readOnly = true)
    public Paginated<List<PortraitSongResponse>> findPage(Portrait portrait, PortraitAuthor author, CursorQuery query) {
        int limit = query.limit();
        Pageable window = PageRequest.ofSize(limit + 1);
        TimeCursor cursor = query.after() == null ? null : cursorCodec.decode(query.after());
        List<PortraitSong> rows = cursor == null
                ? songRepository.findFirstPage(portrait.getPortraitId(), author, window)
                : songRepository.findPageAfter(portrait.getPortraitId(), author, cursor.at(), cursor.id(), window);
        return paginator.cursor(rows, limit, query.after(),
                song -> new TimeCursor(song.getCreatedAt(), song.getPortraitSongId()),
                PortraitSongMapper::toResponse);
    }

    @Override
    @Transactional
    public void contribute(Portrait portrait, String externalId, String contributorHash) {
        requireCreated(portrait);
        if (songRepository.countByPortrait_PortraitIdAndAuthorAndContributorTokenHash(
                portrait.getPortraitId(), PortraitAuthor.OTHERS, contributorHash)
                >= PortraitLimits.MAX_SONGS_PER_DEVICE) {
            throw new ContributionLimitReachedException(PortraitLimits.MAX_SONGS_PER_DEVICE);
        }
        save(new PortraitSong(portrait, songRefOf(externalId), contributorHash));
        events.publishEvent(new OthersSongAddedEvent(portrait.getPortraitId()));
    }

    @Override
    @Transactional(readOnly = true)
    public long countOthersSince(Portrait portrait, Instant since) {
        return songRepository.countByPortrait_PortraitIdAndAuthorAndCreatedAtAfter(
                portrait.getPortraitId(), PortraitAuthor.OTHERS, since == null ? Instant.EPOCH : since);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean hasContributed(Portrait portrait, String contributorHash) {
        return contributorHash != null && songRepository
                .existsByPortrait_PortraitIdAndContributorTokenHash(portrait.getPortraitId(), contributorHash);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<UUID, Map<PortraitAuthor, Long>> countVisible(Collection<UUID> portraitIds) {
        if (portraitIds.isEmpty()) {
            return Map.of();
        }
        return songRepository.countByPortraitAndAuthor(portraitIds, PortraitSongStatus.VISIBLE).stream()
                .collect(Collectors.groupingBy(PortraitSongCount::portraitId,
                        Collectors.toMap(PortraitSongCount::author, PortraitSongCount::total)));
    }

    @Override
    @Transactional(readOnly = true)
    public List<SongRef> findForLook(Portrait portrait, PortraitAuthor author) {
        return songRepository.findForLook(portrait.getPortraitId(), author, PortraitSongStatus.VISIBLE,
                        PageRequest.ofSize(MAX_SONGS_FOR_LOOK))
                .stream()
                .map(PortraitSong::getSong)
                .toList();
    }

    private PortraitSong findInOrThrow(Portrait portrait, UUID songId) {
        return songRepository.findByPortraitSongIdAndPortrait_PortraitId(songId, portrait.getPortraitId())
                .orElseThrow(() -> new PortraitSongNotFoundException(songId));
    }

    /* The owner's own songs change only while the portrait is being built: creating it seals them */
    private static void requireDraft(Portrait portrait) {
        if (portrait.isArchived()) {
            throw new PortraitArchivedException();
        }
        if (!portrait.isDraft()) {
            throw new PortraitSealedException();
        }
    }

    /* What others send, and what the owner does with it, exists only once the portrait was created and until it is archived */
    private static void requireCreated(Portrait portrait) {
        if (portrait.isArchived()) {
            throw new PortraitArchivedException();
        }
        if (portrait.isDraft()) {
            throw new PortraitNotSealedException();
        }
    }

    /*
     * The flush is what makes the database speak here. The checks of this class can lose a race against another
     * request, and the unique indexes and the triggers of the migration are what decide it, so their answer is
     * translated into the same errors the checks give.
     */
    private PortraitSong save(PortraitSong song) {
        try {
            return songRepository.saveAndFlush(song);
        } catch (DataIntegrityViolationException e) {
            UUID portraitId = song.getPortrait().getPortraitId();
            String state = PortraitSqlState.of(e);
            if (PortraitSqlState.ARCHIVED.equals(state)) {
                log.debug("Song rejected: portrait {} was archived meanwhile", portraitId);
                throw new PortraitArchivedException();
            }
            if (PortraitSqlState.OWN_SONGS_SEALED.equals(state)) {
                log.debug("Own song rejected: portrait {} was created meanwhile", portraitId);
                throw new PortraitSealedException();
            }
            if (PortraitSqlState.NOT_CREATED_YET.equals(state)) {
                log.debug("Contribution rejected: portrait {} is not created yet", portraitId);
                throw new PortraitNotSealedException();
            }
            if (PortraitSqlState.UNIQUE_VIOLATION.equals(state)) {
                log.debug("Concurrent duplicate song rejected for portrait {} ({})", portraitId, song.getAuthor());
                // The index is per contributor for visitors and per portrait for the owner, so who tried decides the message
                throw song.getAuthor() == PortraitAuthor.SELF
                        ? new OwnSongAlreadyAddedException()
                        : new SongAlreadySentException();
            }
            if (PortraitSqlState.OWN_SONGS_LIMIT.equals(state)) {
                log.debug("Concurrent own song rejected: portrait {} is at its limit", portraitId);
                throw new OwnSongLimitReachedException(PortraitLimits.MAX_OWN_SONGS);
            }
            if (PortraitSqlState.DEVICE_SONGS_LIMIT.equals(state)) {
                log.debug("Concurrent contribution rejected: a device is at its limit on portrait {}", portraitId);
                throw new ContributionLimitReachedException(PortraitLimits.MAX_SONGS_PER_DEVICE);
            }
            log.error("Unexpected database error saving a {} song of portrait {} (SQLSTATE {})",
                    song.getAuthor(), portraitId, state, e);
            throw e;
        }
    }

    private SongRef songRefOf(String externalId) {
        return SongMapper.toSongRef(songCatalogService.findSongByIdOrThrow(externalId));
    }
}
