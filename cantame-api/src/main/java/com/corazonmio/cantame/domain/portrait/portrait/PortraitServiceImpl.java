package com.corazonmio.cantame.domain.portrait.portrait;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.corazonmio.cantame.domain.identityaccess.user.UserService;
import com.corazonmio.cantame.domain.identityaccess.user.entity.User;
import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;
import com.corazonmio.cantame.domain.portrait.look.dto.response.LookResponse;
import com.corazonmio.cantame.domain.portrait.look.dto.response.LookSnapshotResponse;
import com.corazonmio.cantame.domain.portrait.look.engine.PortraitLookEngine;
import com.corazonmio.cantame.domain.portrait.look.entity.PortraitLook;
import com.corazonmio.cantame.domain.portrait.look.exception.LookEngineUnavailableException;
import com.corazonmio.cantame.domain.portrait.portrait.dto.mapper.PortraitMapper;
import com.corazonmio.cantame.domain.portrait.portrait.dto.response.PortraitResponse;
import com.corazonmio.cantame.domain.portrait.portrait.dto.response.PortraitSideDetailResponse;
import com.corazonmio.cantame.domain.portrait.portrait.dto.response.PortraitSideResponse;
import com.corazonmio.cantame.domain.portrait.portrait.dto.response.PortraitSummaryResponse;
import com.corazonmio.cantame.domain.portrait.portrait.dto.response.PublicPortraitResponse;
import com.corazonmio.cantame.domain.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitAuthor;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitStatus;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitVisibility;
import com.corazonmio.cantame.domain.portrait.portrait.exception.PortraitArchivedException;
import com.corazonmio.cantame.domain.portrait.portrait.exception.PortraitLimitReachedException;
import com.corazonmio.cantame.domain.portrait.portrait.exception.PortraitNeedsSongsException;
import com.corazonmio.cantame.domain.portrait.portrait.exception.PortraitNotDraftException;
import com.corazonmio.cantame.domain.portrait.portrait.exception.PortraitNotFoundException;
import com.corazonmio.cantame.domain.portrait.portrait.exception.PortraitNotSealedException;
import com.corazonmio.cantame.domain.portrait.portraitresult.PortraitResultService;
import com.corazonmio.cantame.domain.portrait.portraitresult.entity.PortraitResult;
import com.corazonmio.cantame.domain.portrait.portraitsong.PortraitSongService;
import com.corazonmio.cantame.domain.portrait.portraitsong.dto.request.AddPortraitSongRequest;
import com.corazonmio.cantame.domain.portrait.portraitsong.dto.response.PortraitSongResponse;
import com.corazonmio.cantame.domain.portrait.portraitsong.enums.PortraitSongStatus;
import com.corazonmio.cantame.domain.serenata.serenade.SlugGenerator;
import com.corazonmio.cantame.shared.pagination.Paginated;
import com.corazonmio.cantame.shared.pagination.Paginator;
import com.corazonmio.cantame.shared.pagination.dto.CursorQuery;
import com.corazonmio.cantame.shared.pagination.dto.OffsetQuery;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/*
 * Portraits. Their songs and their frozen results belong to PortraitSongService and PortraitResultService: this class
 * resolves the portrait, checks who may act on it and delegates, and builds the views out of what they return.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PortraitServiceImpl implements PortraitService {

    private static final int MAX_SLUG_ATTEMPTS = 5;
    private static final List<PortraitStatus> OPEN = List.of(PortraitStatus.DRAFT, PortraitStatus.ACTIVE);

    private final PortraitRepository portraitRepository;
    private final PortraitSongService songService;
    private final PortraitResultService resultService;
    private final UserService userService;
    private final SlugGenerator slugGenerator;
    private final PortraitLookEngine engine;
    private final PortraitMapper mapper;
    private final Paginator paginator;

    // ------------------------------------------------------------------ the owner

    @Override
    @Transactional
    public PortraitResponse create(UUID userId) {
        // The one being built counts as much as the one already created
        if (portraitRepository.countByUser_UserIdAndPortraitStatusIn(userId, OPEN)
                >= PortraitLimits.MAX_ACTIVE_PORTRAITS) {
            throw new PortraitLimitReachedException(PortraitLimits.MAX_ACTIVE_PORTRAITS);
        }
        User user = userService.getUserByIdOrThrow(userId);
        return ownerView(save(new Portrait(user, uniqueSlug(user.getDisplayName())), userId));
    }

    @Override
    @Transactional(readOnly = true)
    public Paginated<List<PortraitSummaryResponse>> findMine(UUID userId, OffsetQuery query) {
        Pageable pageable = PageRequest.of(query.page() - 1, query.limit(),
                Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("portraitId")));
        Page<Portrait> page = portraitRepository.findByUser_UserId(userId, pageable);

        Map<UUID, Map<PortraitAuthor, Long>> counts =
                songService.countVisible(page.getContent().stream().map(Portrait::getPortraitId).toList());
        return paginator.offset(page, query.page(), query.limit(), portrait -> {
            Map<PortraitAuthor, Long> own = counts.getOrDefault(portrait.getPortraitId(), Map.of());
            return mapper.toSummary(portrait, own.getOrDefault(PortraitAuthor.SELF, 0L),
                    own.getOrDefault(PortraitAuthor.OTHERS, 0L));
        });
    }

    @Override
    @Transactional(readOnly = true)
    public PortraitResponse findMineBySlug(UUID userId, String slug) {
        return ownerView(ownedOrThrow(userId, slug));
    }

    @Override
    @Transactional
    public PortraitSongResponse addOwnSong(UUID userId, String slug, AddPortraitSongRequest request) {
        return songService.addOwn(ownedOrThrow(userId, slug), request.externalId());
    }

    @Override
    @Transactional
    public void removeOwnSong(UUID userId, String slug, UUID songId) {
        songService.removeOwn(ownedOrThrow(userId, slug), songId);
    }

    @Override
    @Transactional(readOnly = true)
    public Paginated<List<PortraitSongResponse>> findSongs(UUID userId, String slug, PortraitAuthor author,
            CursorQuery query) {
        return songService.findPage(ownedOrThrow(userId, slug), author, query);
    }

    @Override
    @Transactional
    public PortraitSongResponse updateSongVisibility(UUID userId, String slug, UUID songId, PortraitSongStatus status) {
        return songService.updateStatus(ownedOrThrow(userId, slug), songId, status);
    }

    @Override
    @Transactional
    public PortraitResponse updateVisibility(UUID userId, String slug, PortraitVisibility visibility) {
        Portrait portrait = ownedOrThrow(userId, slug);
        // Allowed in any status: the owner can open or close an old link whenever they want
        portrait.changeVisibility(visibility);
        return ownerView(portrait);
    }

    @Override
    @Transactional
    public PortraitResponse seal(UUID userId, String slug) {
        Portrait portrait = ownedForUpdateOrThrow(userId, slug);
        if (portrait.isArchived()) {
            throw new PortraitArchivedException();
        }
        if (portrait.isActive()) {
            // A second tap on the button, or a request that arrived twice: it is already created
            return ownerView(portrait);
        }
        List<SongRef> songs = songService.findForLook(portrait, PortraitAuthor.SELF);
        if (songs.size() < PortraitLimits.MIN_OWN_SONGS) {
            throw new PortraitNeedsSongsException(PortraitLimits.MIN_OWN_SONGS);
        }
        // Creating it is irreversible, so it never goes ahead without a look to freeze
        PortraitLook look = engine.resolve(songs).orElseThrow(() -> {
            log.warn("The rules could not decide a look for the owner's side of portrait {} ({} songs): creation aborted",
                    portrait.getPortraitId(), songs.size());
            return new LookEngineUnavailableException();
        });
        portrait.seal(Instant.now());
        resultService.freeze(portrait, PortraitAuthor.SELF, look, engine.version());
        flushSealing(portrait);
        log.info("Portrait {} created with {} song(s): the look of its owner was frozen with engine version {}",
                portrait.getPortraitId(), songs.size(), engine.version());
        return ownerView(portrait);
    }

    @Override
    @Transactional
    public void discard(UUID userId, String slug) {
        Portrait portrait = ownedForUpdateOrThrow(userId, slug);
        if (!portrait.isDraft()) {
            throw new PortraitNotDraftException();
        }
        // Its songs go with it (ON DELETE CASCADE): nothing outside the draft ever pointed to them
        portraitRepository.delete(portrait);
        log.info("Draft portrait {} discarded by its owner", portrait.getPortraitId());
    }

    @Override
    @Transactional
    public PortraitResponse archive(UUID userId, String slug) {
        Portrait portrait = ownedForUpdateOrThrow(userId, slug);
        if (portrait.isArchived()) {
            return ownerView(portrait);
        }
        if (portrait.isDraft()) {
            // Nothing to close: a draft is discarded
            throw new PortraitNotSealedException();
        }
        portrait.archive(Instant.now());
        // The owner's side was frozen when the portrait was created, so only what is missing is frozen now. A side
        // without songs has nothing to freeze. If the rules cannot decide a look for a side that has songs, the whole
        // archiving is undone: it is irreversible, so it must never freeze less than it should.
        Map<PortraitAuthor, PortraitResult> alreadyFrozen = resultService.findOf(portrait);
        int frozen = 0;
        for (PortraitAuthor author : PortraitAuthor.values()) {
            if (alreadyFrozen.containsKey(author)) {
                continue;
            }
            List<SongRef> songs = songService.findForLook(portrait, author);
            if (songs.isEmpty()) {
                continue;
            }
            PortraitLook look = engine.resolve(songs).orElseThrow(() -> {
                log.warn("The rules could not decide a look for the {} side of portrait {} ({} songs): archiving aborted",
                        author, portrait.getPortraitId(), songs.size());
                return new LookEngineUnavailableException();
            });
            resultService.freeze(portrait, author, look, engine.version());
            frozen++;
        }
        log.info("Portrait {} archived: {} side(s) frozen with engine version {}",
                portrait.getPortraitId(), frozen, engine.version());
        return ownerView(portrait);
    }

    // ------------------------------------------------------------------ visitors

    @Override
    @Transactional(readOnly = true)
    public PublicPortraitResponse getPublic(String slug, String contributorHash) {
        return publicView(findPublicOrThrow(slug), contributorHash);
    }

    @Override
    @Transactional
    public PublicPortraitResponse contribute(String slug, AddPortraitSongRequest request, String contributorHash) {
        Portrait portrait = findPublicOrThrow(slug);
        songService.contribute(portrait, request.externalId(), contributorHash);
        return publicView(portrait, contributorHash);
    }

    // ------------------------------------------------------------------ views

    private PortraitResponse ownerView(Portrait portrait) {
        Map<PortraitAuthor, Long> counts = countsOf(portrait);
        Map<PortraitAuthor, PortraitResult> stored = resultService.findOf(portrait);
        return mapper.toOwnerResponse(portrait,
                detailSide(portrait, PortraitAuthor.SELF, counts, stored),
                detailSide(portrait, PortraitAuthor.OTHERS, counts, stored));
    }

    private PortraitSideDetailResponse detailSide(Portrait portrait, PortraitAuthor author,
            Map<PortraitAuthor, Long> counts, Map<PortraitAuthor, PortraitResult> stored) {
        LookSnapshotResponse storedSnapshot = snapshotOf(stored.get(author));
        LookSnapshotResponse current = currentOf(portrait, author);
        // What was frozen is not rewritten: the owner's side from the moment the portrait is created, the other once archived
        LookResponse look = storedSnapshot != null ? storedSnapshot.look() : current == null ? null : current.look();
        return new PortraitSideDetailResponse(look, counts.getOrDefault(author, 0L), storedSnapshot, current);
    }

    private PublicPortraitResponse publicView(Portrait portrait, String contributorHash) {
        PortraitVisibility visibility = portrait.getVisibility();
        Map<PortraitAuthor, Long> counts = countsOf(portrait);
        Map<PortraitAuthor, PortraitResult> stored = resultService.findOf(portrait);
        return mapper.toPublicResponse(portrait, songService.hasContributed(portrait, contributorHash),
                visibility.showsSelf() ? publicSide(portrait, PortraitAuthor.SELF, counts, stored) : null,
                visibility.showsOthers() ? publicSide(portrait, PortraitAuthor.OTHERS, counts, stored) : null);
    }

    private PortraitSideResponse publicSide(Portrait portrait, PortraitAuthor author, Map<PortraitAuthor, Long> counts,
            Map<PortraitAuthor, PortraitResult> stored) {
        LookSnapshotResponse snapshot = snapshotOf(stored.get(author));
        if (snapshot == null && !portrait.isArchived()) {
            snapshot = currentOf(portrait, author);
        }
        return new PortraitSideResponse(snapshot == null ? null : snapshot.look(), counts.getOrDefault(author, 0L));
    }

    private LookSnapshotResponse snapshotOf(PortraitResult result) {
        return result == null ? null
                : new LookSnapshotResponse(mapper.toLook(result.getLook()), result.getEngineVersion());
    }

    /* What the rules decide today for the visible songs of a side; null if it has none or the rules cannot decide */
    private LookSnapshotResponse currentOf(Portrait portrait, PortraitAuthor author) {
        List<SongRef> songs = songService.findForLook(portrait, author);
        if (songs.isEmpty()) {
            return null;
        }
        return engine.resolve(songs)
                .map(look -> new LookSnapshotResponse(mapper.toLook(look), engine.version()))
                .orElse(null);
    }

    private Map<PortraitAuthor, Long> countsOf(Portrait portrait) {
        return songService.countVisible(List.of(portrait.getPortraitId()))
                .getOrDefault(portrait.getPortraitId(), Map.of());
    }

    // ------------------------------------------------------------------ helpers

    /* A draft has no link yet: for visitors it looks exactly like a portrait that does not exist */
    private Portrait findPublicOrThrow(String slug) {
        return portraitRepository.findBySlug(slug)
                .filter(found -> !found.isDraft())
                .orElseThrow(() -> new PortraitNotFoundException(slug));
    }

    /* Takes the row for itself: whoever changes its songs at the same time waits and then sees the final status */
    private Portrait ownedForUpdateOrThrow(UUID userId, String slug) {
        return portraitRepository.findBySlugForUpdate(slug)
                .filter(found -> found.getUser().getUserId().equals(userId))
                .orElseThrow(() -> new PortraitNotFoundException(slug));
    }

    /* A portrait of someone else looks exactly like one that does not exist */
    private Portrait ownedOrThrow(UUID userId, String slug) {
        return portraitRepository.findBySlug(slug)
                .filter(found -> found.getUser().getUserId().equals(userId))
                .orElseThrow(() -> new PortraitNotFoundException(slug));
    }

    /*
     * The flush is what makes the database speak here. The count in create can lose a race against another request;
     * the trigger of the migration is what decides it, and its answer is translated into the same error.
     */
    private Portrait save(Portrait portrait, UUID userId) {
        try {
            return portraitRepository.saveAndFlush(portrait);
        } catch (DataIntegrityViolationException e) {
            String state = PortraitSqlState.of(e);
            if (PortraitSqlState.ACTIVE_PORTRAITS_LIMIT.equals(state)) {
                log.debug("Concurrent portrait rejected: user {} is at the limit of active portraits", userId);
                throw new PortraitLimitReachedException(PortraitLimits.MAX_ACTIVE_PORTRAITS);
            }
            log.error("Unexpected database error creating a portrait for user {} (SQLSTATE {})", userId, state, e);
            throw e;
        }
    }

    /* The database has the last word on the minimum of songs, as it does on every limit */
    private void flushSealing(Portrait portrait) {
        try {
            portraitRepository.flush();
        } catch (DataIntegrityViolationException e) {
            if (PortraitSqlState.OWN_SONGS_MISSING.equals(PortraitSqlState.of(e))) {
                log.debug("Creation rejected: portrait {} lost a song meanwhile", portrait.getPortraitId());
                throw new PortraitNeedsSongsException(PortraitLimits.MIN_OWN_SONGS);
            }
            log.error("Unexpected database error creating portrait {} (SQLSTATE {})",
                    portrait.getPortraitId(), PortraitSqlState.of(e), e);
            throw e;
        }
    }

    private String uniqueSlug(String displayName) {
        for (int attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
            String slug = slugGenerator.generate(displayName);
            if (!portraitRepository.existsBySlug(slug)) {
                return slug;
            }
        }
        throw new IllegalStateException("Could not generate a unique portrait slug");
    }
}
