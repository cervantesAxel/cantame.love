package com.corazonmio.cantame.domain.portrait.portrait;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.sql.SQLException;
import java.time.Instant;
import java.util.Collection;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.util.ReflectionTestUtils;

import com.corazonmio.cantame.domain.identityaccess.user.UserService;
import com.corazonmio.cantame.domain.identityaccess.user.entity.User;
import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;
import com.corazonmio.cantame.domain.serenata.dedication.enums.SongProvider;
import com.corazonmio.cantame.domain.portrait.look.engine.PortraitLookEngine;
import com.corazonmio.cantame.domain.portrait.look.entity.LookItem;
import com.corazonmio.cantame.domain.portrait.look.entity.PortraitLook;
import com.corazonmio.cantame.domain.portrait.look.enums.LookSlot;
import com.corazonmio.cantame.domain.portrait.look.exception.LookEngineUnavailableException;
import com.corazonmio.cantame.domain.portrait.portrait.dto.mapper.PortraitMapper;
import com.corazonmio.cantame.domain.portrait.portrait.dto.response.PortraitResponse;
import com.corazonmio.cantame.domain.portrait.portrait.dto.response.PublicPortraitResponse;
import com.corazonmio.cantame.domain.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitAuthor;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitStatus;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitVisibility;
import com.corazonmio.cantame.domain.portrait.portrait.exception.PortraitLimitReachedException;
import com.corazonmio.cantame.domain.portrait.portrait.exception.PortraitArchivedException;
import com.corazonmio.cantame.domain.portrait.portrait.exception.PortraitNeedsSongsException;
import com.corazonmio.cantame.domain.portrait.portrait.exception.PortraitNotDraftException;
import com.corazonmio.cantame.domain.portrait.portrait.exception.PortraitNotSealedException;
import com.corazonmio.cantame.domain.portrait.portrait.exception.PortraitNotFoundException;
import com.corazonmio.cantame.domain.portrait.portraitresult.PortraitResultService;
import com.corazonmio.cantame.domain.portrait.portraitresult.entity.PortraitResult;
import com.corazonmio.cantame.domain.portrait.portraitsong.PortraitSongService;
import com.corazonmio.cantame.domain.portrait.portraitsong.dto.request.AddPortraitSongRequest;
import com.corazonmio.cantame.domain.portrait.portraitsong.enums.PortraitSongStatus;
import com.corazonmio.cantame.domain.serenata.serenade.SlugGenerator;
import com.corazonmio.cantame.infrastructure.config.FrontendProperties;
import com.corazonmio.cantame.shared.pagination.CursorCodec;
import com.corazonmio.cantame.shared.pagination.Paginator;
import com.corazonmio.cantame.shared.pagination.dto.CursorQuery;

class PortraitServiceImplTest {

    private final PortraitRepository portraitRepository = mock(PortraitRepository.class);
    private final PortraitSongService songService = mock(PortraitSongService.class);
    private final PortraitResultService resultService = mock(PortraitResultService.class);
    private final UserService userService = mock(UserService.class);
    private final SlugGenerator slugGenerator = mock(SlugGenerator.class);
    private final PortraitLookEngine engine = mock(PortraitLookEngine.class);

    private final UUID ownerId = UUID.randomUUID();
    private final User owner = mock(User.class);
    private final Portrait portrait = new Portrait(owner, "ana-abc123");
    private final UUID portraitId = UUID.randomUUID();

    private PortraitServiceImpl service;

    @BeforeEach
    void setUp() {
        when(owner.getUserId()).thenReturn(ownerId);
        when(owner.getDisplayName()).thenReturn("Ana");
        ReflectionTestUtils.setField(portrait, "portraitId", portraitId);
        // Most of what is tested happens to a portrait that was already created; draft() goes back to the start
        portrait.seal(Instant.parse("2026-12-20T10:00:00Z"));

        FrontendProperties frontend = new FrontendProperties("https://cantame.example", "/", "/signup", "/login",
                "/serenata/{slug}", "/retrato/{slug}", "/mariachi/{slug}");
        service = new PortraitServiceImpl(portraitRepository, songService, resultService, userService, slugGenerator,
                engine, new PortraitMapper(frontend), new Paginator(mock(CursorCodec.class)));

        when(portraitRepository.findBySlug("ana-abc123")).thenReturn(Optional.of(portrait));
        when(portraitRepository.findBySlugForUpdate("ana-abc123")).thenReturn(Optional.of(portrait));
        when(songService.countVisible(anyCollection())).thenReturn(Map.of());
        when(songService.findForLook(any(), any())).thenReturn(List.of());
        when(resultService.findOf(any())).thenReturn(Map.of());
        when(engine.version()).thenReturn(7);
    }

    // ---------------------------------------------------------------- helpers

    private static SongRef song(String id) {
        return new SongRef(SongProvider.ITUNES, id, "Title " + id, "Artist", null, null);
    }

    private void withSongs(PortraitAuthor author, String... ids) {
        when(songService.findForLook(portrait, author))
                .thenReturn(java.util.Arrays.stream(ids).map(PortraitServiceImplTest::song).toList());
    }

    private static PortraitLook fullLook(String prefix) {
        Map<LookSlot, LookItem> items = new EnumMap<>(LookSlot.class);
        for (LookSlot slot : LookSlot.values()) {
            items.put(slot, new LookItem(slot.name().toLowerCase() + "." + prefix, slot));
        }
        return new PortraitLook(items.get(LookSlot.HEAD_ACCESSORY), items.get(LookSlot.SHIRT),
                items.get(LookSlot.OUTERWEAR), items.get(LookSlot.BOTTOM), items.get(LookSlot.SHOES),
                items.get(LookSlot.BODY_ACCESSORY), items.get(LookSlot.TONE));
    }

    private static DataIntegrityViolationException violation(String sqlState) {
        return new DataIntegrityViolationException("db", new SQLException("db", sqlState));
    }

    private void archived() {
        ReflectionTestUtils.setField(portrait, "portraitStatus", PortraitStatus.ARCHIVED);
    }

    private void draft() {
        ReflectionTestUtils.setField(portrait, "portraitStatus", PortraitStatus.DRAFT);
        ReflectionTestUtils.setField(portrait, "sealedAt", null);
    }

    // ---------------------------------------------------------------- creating

    @Test
    void aPersonCannotHaveMoreThanOneOpenPortrait() {
        when(portraitRepository.countByUser_UserIdAndPortraitStatusIn(eq(ownerId), anyCollection())).thenReturn(1L);

        assertThatThrownBy(() -> service.create(ownerId)).isInstanceOf(PortraitLimitReachedException.class);
        verify(portraitRepository, never()).saveAndFlush(any());
    }

    @Test
    void ifTwoCreationsRaceTheDatabaseTriggerIsTranslatedIntoTheSameError() {
        when(portraitRepository.countByUser_UserIdAndPortraitStatusIn(eq(ownerId), anyCollection())).thenReturn(0L);
        when(userService.getUserByIdOrThrow(ownerId)).thenReturn(owner);
        when(slugGenerator.generate("Ana")).thenReturn("ana-zzzzzz");
        when(portraitRepository.saveAndFlush(any(Portrait.class))).thenThrow(violation("23L01"));

        assertThatThrownBy(() -> service.create(ownerId)).isInstanceOf(PortraitLimitReachedException.class);
    }

    @Test
    void anUnknownDatabaseErrorWhileCreatingIsNotDisguised() {
        when(userService.getUserByIdOrThrow(ownerId)).thenReturn(owner);
        when(slugGenerator.generate("Ana")).thenReturn("ana-zzzzzz");
        when(portraitRepository.saveAndFlush(any(Portrait.class))).thenThrow(violation("23503"));

        assertThatThrownBy(() -> service.create(ownerId)).isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void theOpenPortraitsAreTheOnesBeingBuiltAndTheOnesAlreadyCreated() {
        when(portraitRepository.countByUser_UserIdAndPortraitStatusIn(eq(ownerId), anyCollection())).thenReturn(0L);
        when(userService.getUserByIdOrThrow(ownerId)).thenReturn(owner);
        when(slugGenerator.generate("Ana")).thenReturn("ana-zzzzzz");
        when(portraitRepository.saveAndFlush(any(Portrait.class))).thenAnswer(call -> {
            Portrait saved = call.getArgument(0);
            ReflectionTestUtils.setField(saved, "portraitId", UUID.randomUUID()); // the database gives it one
            return saved;
        });

        service.create(ownerId);

        @SuppressWarnings("unchecked")
        ArgumentCaptor<Collection<PortraitStatus>> counted = ArgumentCaptor.forClass(Collection.class);
        verify(portraitRepository).countByUser_UserIdAndPortraitStatusIn(eq(ownerId), counted.capture());
        assertThat(counted.getValue()).containsExactlyInAnyOrder(PortraitStatus.DRAFT, PortraitStatus.ACTIVE);
    }

    @Test
    void aNewPortraitIsADraftWithoutACreationDate() {
        when(portraitRepository.countByUser_UserIdAndPortraitStatusIn(eq(ownerId), anyCollection())).thenReturn(0L);
        when(userService.getUserByIdOrThrow(ownerId)).thenReturn(owner);
        when(slugGenerator.generate("Ana")).thenReturn("ana-zzzzzz");
        when(portraitRepository.saveAndFlush(any(Portrait.class))).thenAnswer(call -> {
            Portrait saved = call.getArgument(0);
            ReflectionTestUtils.setField(saved, "portraitId", UUID.randomUUID()); // the database gives it one
            return saved;
        });

        PortraitResponse response = service.create(ownerId);

        assertThat(response.status()).isEqualTo(PortraitStatus.DRAFT);
        assertThat(response.sealedAt()).isNull();
        assertThat(response.self().stored()).isNull();
    }

    // ---------------------------------------------------------------- the owner

    @Test
    void aPortraitOfSomeoneElseLooksLikeOneThatDoesNotExist() {
        assertThatThrownBy(() -> service.findMineBySlug(UUID.randomUUID(), "ana-abc123"))
                .isInstanceOf(PortraitNotFoundException.class);
        assertThatThrownBy(() -> service.findMineBySlug(ownerId, "nobody-xxxxxx"))
                .isInstanceOf(PortraitNotFoundException.class);
    }

    @Test
    void theSongOperationsGoToTheSongServiceWithThePortraitOfTheOwner() {
        UUID songId = UUID.randomUUID();
        CursorQuery query = new CursorQuery(null, 10);

        service.addOwnSong(ownerId, "ana-abc123", new AddPortraitSongRequest("1"));
        service.removeOwnSong(ownerId, "ana-abc123", songId);
        service.updateSongVisibility(ownerId, "ana-abc123", songId, PortraitSongStatus.HIDDEN);
        service.findSongs(ownerId, "ana-abc123", PortraitAuthor.OTHERS, query);

        verify(songService).addOwn(portrait, "1");
        verify(songService).removeOwn(portrait, songId);
        verify(songService).updateStatus(portrait, songId, PortraitSongStatus.HIDDEN);
        verify(songService).findPage(portrait, PortraitAuthor.OTHERS, query);
    }

    @Test
    void theSongServiceIsNeverReachedForAPortraitOfSomeoneElse() {
        UUID stranger = UUID.randomUUID();

        assertThatThrownBy(() -> service.addOwnSong(stranger, "ana-abc123", new AddPortraitSongRequest("1")))
                .isInstanceOf(PortraitNotFoundException.class);
        assertThatThrownBy(() -> service.removeOwnSong(stranger, "ana-abc123", UUID.randomUUID()))
                .isInstanceOf(PortraitNotFoundException.class);
        assertThatThrownBy(() -> service.findSongs(stranger, "ana-abc123", PortraitAuthor.SELF, new CursorQuery(null, 10)))
                .isInstanceOf(PortraitNotFoundException.class);
        verifyNoInteractions(songService);
    }

    @Test
    void theVisibilityChangesEvenAfterArchiving() {
        archived();

        PortraitResponse response = service.updateVisibility(ownerId, "ana-abc123", PortraitVisibility.BOTH);

        assertThat(response.visibility()).isEqualTo(PortraitVisibility.BOTH);
        assertThat(response.status()).isEqualTo(PortraitStatus.ARCHIVED);
    }

    // ---------------------------------------------------------------- creating the mariachi (sealing)

    @Test
    void creatingFreezesTheLookOfTheOwnersSongsAndOpensThePortrait() {
        draft();
        withSongs(PortraitAuthor.SELF, "1", "2");
        PortraitLook look = fullLook("test");
        when(engine.resolve(any())).thenReturn(Optional.of(look));

        PortraitResponse response = service.seal(ownerId, "ana-abc123");

        verify(resultService).freeze(portrait, PortraitAuthor.SELF, look, 7);
        verify(resultService, never()).freeze(eq(portrait), eq(PortraitAuthor.OTHERS), any(), anyInt());
        verify(portraitRepository).flush();
        assertThat(portrait.isActive()).isTrue();
        assertThat(response.status()).isEqualTo(PortraitStatus.ACTIVE);
        assertThat(response.sealedAt()).isNotNull();
    }

    @Test
    void aPortraitWithoutSongsOfItsOwnerCannotBeCreated() {
        draft();
        when(engine.resolve(any())).thenReturn(Optional.of(fullLook("test")));

        assertThatThrownBy(() -> service.seal(ownerId, "ana-abc123")).isInstanceOf(PortraitNeedsSongsException.class);

        verify(resultService, never()).freeze(any(), any(), any(), anyInt());
        assertThat(portrait.isDraft()).isTrue();
    }

    @Test
    void ifTheRulesCannotDecideALookThePortraitIsLeftAsADraft() {
        draft();
        withSongs(PortraitAuthor.SELF, "1");
        when(engine.resolve(any())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.seal(ownerId, "ana-abc123")).isInstanceOf(LookEngineUnavailableException.class);

        verify(resultService, never()).freeze(any(), any(), any(), anyInt());
        assertThat(portrait.isDraft()).isTrue();
    }

    @Test
    void ifTheLastSongWasTakenBackMeanwhileTheDatabaseSaysSo() {
        draft();
        withSongs(PortraitAuthor.SELF, "1");
        when(engine.resolve(any())).thenReturn(Optional.of(fullLook("test")));
        doThrow(violation("23L06")).when(portraitRepository).flush();

        assertThatThrownBy(() -> service.seal(ownerId, "ana-abc123")).isInstanceOf(PortraitNeedsSongsException.class);
    }

    @Test
    void anUnknownDatabaseErrorWhileCreatingThePortraitIsNotDisguised() {
        draft();
        withSongs(PortraitAuthor.SELF, "1");
        when(engine.resolve(any())).thenReturn(Optional.of(fullLook("test")));
        doThrow(violation("23503")).when(portraitRepository).flush();

        assertThatThrownBy(() -> service.seal(ownerId, "ana-abc123")).isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void creatingAPortraitThatIsAlreadyCreatedChangesNothing() {
        withSongs(PortraitAuthor.SELF, "1");

        PortraitResponse response = service.seal(ownerId, "ana-abc123");

        assertThat(response.status()).isEqualTo(PortraitStatus.ACTIVE);
        verify(resultService, never()).freeze(any(), any(), any(), anyInt());
        verify(portraitRepository, never()).flush();
    }

    @Test
    void anArchivedPortraitCannotBeCreated() {
        archived();

        assertThatThrownBy(() -> service.seal(ownerId, "ana-abc123")).isInstanceOf(PortraitArchivedException.class);
    }

    @Test
    void thePortraitOfSomeoneElseCannotBeCreatedNorDiscarded() {
        draft();
        UUID stranger = UUID.randomUUID();

        assertThatThrownBy(() -> service.seal(stranger, "ana-abc123")).isInstanceOf(PortraitNotFoundException.class);
        assertThatThrownBy(() -> service.discard(stranger, "ana-abc123")).isInstanceOf(PortraitNotFoundException.class);

        verify(portraitRepository, never()).delete(any());
        verifyNoInteractions(resultService);
    }

    @Test
    void whileItIsADraftTheOwnerSeesItsLookTakeShapeSongBySong() {
        draft();
        withSongs(PortraitAuthor.SELF, "1");
        when(engine.resolve(any())).thenReturn(Optional.of(fullLook("live")));

        PortraitResponse response = service.findMineBySlug(ownerId, "ana-abc123");

        assertThat(response.self().look().shirt()).isEqualTo("shirt.live");
        assertThat(response.self().stored()).isNull();
        assertThat(response.others().look()).isNull();
    }

    // ---------------------------------------------------------------- discarding a draft

    @Test
    void aDraftCanBeDiscarded() {
        draft();

        service.discard(ownerId, "ana-abc123");

        verify(portraitRepository).delete(portrait);
    }

    @Test
    void aCreatedPortraitCannotBeDiscardedOnlyArchived() {
        assertThatThrownBy(() -> service.discard(ownerId, "ana-abc123")).isInstanceOf(PortraitNotDraftException.class);

        archived();
        assertThatThrownBy(() -> service.discard(ownerId, "ana-abc123")).isInstanceOf(PortraitNotDraftException.class);

        verify(portraitRepository, never()).delete(any());
    }

    // ---------------------------------------------------------------- archiving

    @Test
    void archivingFreezesOnlyTheSideThatWasNotFrozenWhenThePortraitWasCreated() {
        withSongs(PortraitAuthor.SELF, "1");
        withSongs(PortraitAuthor.OTHERS, "2");
        PortraitLook look = fullLook("others");
        when(engine.resolve(any())).thenReturn(Optional.of(look));
        when(resultService.findOf(portrait)).thenReturn(Map.of(PortraitAuthor.SELF,
                new PortraitResult(portrait, PortraitAuthor.SELF, fullLook("sealed"), 3)));

        service.archive(ownerId, "ana-abc123");

        verify(resultService).freeze(portrait, PortraitAuthor.OTHERS, look, 7);
        verify(resultService, never()).freeze(eq(portrait), eq(PortraitAuthor.SELF), any(), anyInt());
    }

    @Test
    void aDraftCannotBeArchived() {
        draft();

        assertThatThrownBy(() -> service.archive(ownerId, "ana-abc123")).isInstanceOf(PortraitNotSealedException.class);

        verify(resultService, never()).freeze(any(), any(), any(), anyInt());
        assertThat(portrait.isDraft()).isTrue();
    }

    @Test
    void archivingFreezesEachSideThatHasSongsWithTheEngineVersion() {
        withSongs(PortraitAuthor.SELF, "1", "2");
        withSongs(PortraitAuthor.OTHERS, "3");
        PortraitLook look = fullLook("test");
        when(engine.resolve(any())).thenReturn(Optional.of(look));

        service.archive(ownerId, "ana-abc123");

        verify(resultService).freeze(portrait, PortraitAuthor.SELF, look, 7);
        verify(resultService).freeze(portrait, PortraitAuthor.OTHERS, look, 7);
        assertThat(portrait.isArchived()).isTrue();
    }

    @Test
    void aSideWithoutSongsGetsNoResult() {
        withSongs(PortraitAuthor.SELF, "1");
        when(engine.resolve(any())).thenReturn(Optional.of(fullLook("test")));

        service.archive(ownerId, "ana-abc123");

        verify(resultService).freeze(eq(portrait), eq(PortraitAuthor.SELF), any(), eq(7));
        verify(resultService, never()).freeze(eq(portrait), eq(PortraitAuthor.OTHERS), any(), eq(7));
    }

    @Test
    void ifTheRulesCannotDecideALookTheArchivingFails() {
        withSongs(PortraitAuthor.SELF, "1");
        when(engine.resolve(any())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.archive(ownerId, "ana-abc123"))
                .isInstanceOf(LookEngineUnavailableException.class);
        verify(resultService, never()).freeze(any(), any(), any(), org.mockito.ArgumentMatchers.anyInt());
    }

    @Test
    void archivingTwiceChangesNothing() {
        archived();

        service.archive(ownerId, "ana-abc123");

        verify(resultService, never()).freeze(any(), any(), any(), org.mockito.ArgumentMatchers.anyInt());
        verify(engine, never()).resolve(any());
    }

    // ---------------------------------------------------------------- visitors

    @Test
    void aContributionGoesToTheSongServiceAndAnswersWhatTheVisitorMaySee() {
        when(songService.hasContributed(portrait, "hash")).thenReturn(true);

        PublicPortraitResponse response = service.contribute("ana-abc123", new AddPortraitSongRequest("1"), "hash");

        verify(songService).contribute(portrait, "1", "hash");
        assertThat(response.youContributed()).isTrue();
    }

    @Test
    void aDraftHasNoLinkItLooksLikeAPortraitThatDoesNotExist() {
        draft();

        assertThatThrownBy(() -> service.getPublic("ana-abc123", null)).isInstanceOf(PortraitNotFoundException.class);
        assertThatThrownBy(() -> service.contribute("ana-abc123", new AddPortraitSongRequest("1"), "hash"))
                .isInstanceOf(PortraitNotFoundException.class);

        verifyNoInteractions(songService);
    }

    @Test
    void aCreatedPortraitShowsTheLookFrozenForItsOwnerAndTheLiveOneForOthers() {
        portrait.changeVisibility(PortraitVisibility.BOTH);
        withSongs(PortraitAuthor.SELF, "1");
        withSongs(PortraitAuthor.OTHERS, "2");
        when(engine.resolve(any())).thenReturn(Optional.of(fullLook("today")));
        when(resultService.findOf(portrait)).thenReturn(Map.of(PortraitAuthor.SELF,
                new PortraitResult(portrait, PortraitAuthor.SELF, fullLook("sealed"), 3)));

        PublicPortraitResponse response = service.getPublic("ana-abc123", null);

        assertThat(response.acceptsSongs()).isTrue();
        assertThat(response.self().look().shirt()).isEqualTo("shirt.sealed");
        assertThat(response.others().look().shirt()).isEqualTo("shirt.today");
    }

    @Test
    void aPrivatePortraitShowsNoSideToVisitors() {
        PublicPortraitResponse response = service.getPublic("ana-abc123", null);

        assertThat(response.self()).isNull();
        assertThat(response.others()).isNull();
        assertThat(response.acceptsSongs()).isTrue();
        assertThat(response.ownerName()).isEqualTo("Ana");
        assertThat(response.youContributed()).isFalse();
    }

    @Test
    void eachVisibilityOpensOnlyItsSides() {
        withSongs(PortraitAuthor.SELF, "1");
        withSongs(PortraitAuthor.OTHERS, "2");
        when(engine.resolve(any())).thenReturn(Optional.of(fullLook("live")));

        portrait.changeVisibility(PortraitVisibility.SELF);
        PublicPortraitResponse onlySelf = service.getPublic("ana-abc123", null);
        assertThat(onlySelf.self()).isNotNull();
        assertThat(onlySelf.self().look().shirt()).isEqualTo("shirt.live");
        assertThat(onlySelf.others()).isNull();

        portrait.changeVisibility(PortraitVisibility.OTHERS);
        PublicPortraitResponse onlyOthers = service.getPublic("ana-abc123", null);
        assertThat(onlyOthers.self()).isNull();
        assertThat(onlyOthers.others()).isNotNull();

        portrait.changeVisibility(PortraitVisibility.BOTH);
        PublicPortraitResponse both = service.getPublic("ana-abc123", null);
        assertThat(both.self()).isNotNull();
        assertThat(both.others()).isNotNull();
    }

    @Test
    void anArchivedPortraitShowsWhatWasFrozenNotWhatTheRulesSayToday() {
        archived();
        portrait.changeVisibility(PortraitVisibility.BOTH);
        withSongs(PortraitAuthor.SELF, "1");
        when(engine.resolve(any())).thenReturn(Optional.of(fullLook("today")));
        PortraitResult frozen = new PortraitResult(portrait, PortraitAuthor.SELF, fullLook("frozen"), 3);
        when(resultService.findOf(portrait)).thenReturn(Map.of(PortraitAuthor.SELF, frozen));

        PublicPortraitResponse response = service.getPublic("ana-abc123", null);

        assertThat(response.acceptsSongs()).isFalse();
        assertThat(response.self().look().shirt()).isEqualTo("shirt.frozen");
        // only the self side had songs: the other one has nothing to show
        assertThat(response.others().look()).isNull();
    }

    @Test
    void theOwnerSeesStoredAndCurrentSoADriftCanBeTold() {
        archived();
        withSongs(PortraitAuthor.SELF, "1");
        when(engine.resolve(any())).thenReturn(Optional.of(fullLook("today")));
        when(resultService.findOf(portrait)).thenReturn(
                Map.of(PortraitAuthor.SELF, new PortraitResult(portrait, PortraitAuthor.SELF, fullLook("frozen"), 3)));
        when(songService.countVisible(anyCollection())).thenReturn(Map.of(portraitId, Map.of(PortraitAuthor.SELF, 1L)));

        PortraitResponse response = service.findMineBySlug(ownerId, "ana-abc123");

        assertThat(response.self().look().shirt()).isEqualTo("shirt.frozen");
        assertThat(response.self().stored().engineVersion()).isEqualTo(3);
        assertThat(response.self().current().engineVersion()).isEqualTo(7);
        assertThat(response.self().current().look()).isNotEqualTo(response.self().stored().look());
        assertThat(response.self().songCount()).isEqualTo(1);
        assertThat(response.others().stored()).isNull();
        assertThat(response.others().look()).isNull();
    }
}
