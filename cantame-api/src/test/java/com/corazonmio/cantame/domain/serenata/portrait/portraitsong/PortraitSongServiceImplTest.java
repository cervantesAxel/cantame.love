package com.corazonmio.cantame.domain.serenata.portrait.portraitsong;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.sql.SQLException;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Pageable;
import org.springframework.test.util.ReflectionTestUtils;

import com.corazonmio.cantame.domain.identityaccess.user.entity.User;
import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;
import com.corazonmio.cantame.domain.serenata.dedication.enums.SongProvider;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.enums.PortraitAuthor;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.enums.PortraitStatus;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.exception.PortraitArchivedException;
import com.corazonmio.cantame.domain.serenata.portrait.portraitsong.dto.response.PortraitSongResponse;
import com.corazonmio.cantame.domain.serenata.portrait.portraitsong.entity.PortraitSong;
import com.corazonmio.cantame.domain.serenata.portrait.portraitsong.enums.PortraitSongStatus;
import com.corazonmio.cantame.domain.serenata.portrait.portraitsong.exception.ContributionLimitReachedException;
import com.corazonmio.cantame.domain.serenata.portrait.portraitsong.exception.OwnSongAlreadyAddedException;
import com.corazonmio.cantame.domain.serenata.portrait.portraitsong.exception.OwnSongCannotBeHiddenException;
import com.corazonmio.cantame.domain.serenata.portrait.portraitsong.exception.OwnSongLimitReachedException;
import com.corazonmio.cantame.domain.serenata.portrait.portraitsong.exception.PortraitSongNotFoundException;
import com.corazonmio.cantame.domain.serenata.portrait.portraitsong.exception.SongAlreadySentException;
import com.corazonmio.cantame.domain.serenata.portrait.portraitsong.record.PortraitSongCount;
import com.corazonmio.cantame.domain.serenata.song.SongCatalogService;
import com.corazonmio.cantame.domain.serenata.song.record.SongInfo;
import com.corazonmio.cantame.shared.pagination.CursorCodec;
import com.corazonmio.cantame.shared.pagination.Paginated;
import com.corazonmio.cantame.shared.pagination.Pagination;
import com.corazonmio.cantame.shared.pagination.Paginator;
import com.corazonmio.cantame.shared.pagination.dto.CursorQuery;

class PortraitSongServiceImplTest {

    private final PortraitSongRepository songRepository = mock(PortraitSongRepository.class);
    private final SongCatalogService songCatalog = mock(SongCatalogService.class);

    private final Portrait portrait = new Portrait(mock(User.class), "ana-abc123");
    private final UUID portraitId = UUID.randomUUID();

    private PortraitSongServiceImpl service;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(portrait, "portraitId", portraitId);
        CursorCodec cursorCodec = mock(CursorCodec.class);
        service = new PortraitSongServiceImpl(songRepository, songCatalog, cursorCodec, new Paginator(cursorCodec));

        when(songRepository.saveAndFlush(any(PortraitSong.class))).thenAnswer(call -> call.getArgument(0));
        when(songCatalog.findSongByIdOrThrow(any())).thenReturn(
                new SongInfo(SongProvider.ITUNES, "1", " Title ", " Artist ", null, null, null, " Música mexicana "));
    }

    private static SongRef song(String id) {
        return new SongRef(SongProvider.ITUNES, id, "Title " + id, "Artist", null, null);
    }

    private static DataIntegrityViolationException violation(String sqlState) {
        return new DataIntegrityViolationException("db", new SQLException("db", sqlState));
    }

    private void archived() {
        ReflectionTestUtils.setField(portrait, "portraitStatus", PortraitStatus.ARCHIVED);
    }

    // ---------------------------------------------------------------- the owner's own songs

    @Test
    void theOwnerTakesAtMostFiveSongs() {
        when(songRepository.countByPortrait_PortraitIdAndAuthor(portraitId, PortraitAuthor.SELF)).thenReturn(5L);

        assertThatThrownBy(() -> service.addOwn(portrait, "1")).isInstanceOf(OwnSongLimitReachedException.class);
        verify(songRepository, never()).saveAndFlush(any());
    }

    @Test
    void anArchivedPortraitTakesNoMoreOwnSongs() {
        archived();

        assertThatThrownBy(() -> service.addOwn(portrait, "1")).isInstanceOf(PortraitArchivedException.class);
    }

    @Test
    void theOwnerRepeatingAPickIsToldItIsAmongTheirPicks() {
        when(songRepository.saveAndFlush(any(PortraitSong.class))).thenThrow(violation("23505"));

        assertThatThrownBy(() -> service.addOwn(portrait, "1"))
                .isInstanceOf(OwnSongAlreadyAddedException.class)
                .hasMessage("That song is already among your picks");
    }

    @Test
    void ifTwoOwnSongsRaceTheDatabaseTriggerIsTranslatedIntoTheSameError() {
        when(songRepository.saveAndFlush(any(PortraitSong.class))).thenThrow(violation("23L02"));

        assertThatThrownBy(() -> service.addOwn(portrait, "1")).isInstanceOf(OwnSongLimitReachedException.class);
    }

    @Test
    void onlyTheOwnPicksCanBeDeleted() {
        UUID ownId = UUID.randomUUID(), otherId = UUID.randomUUID();
        PortraitSong own = new PortraitSong(portrait, song("1"));
        PortraitSong other = new PortraitSong(portrait, song("2"), "hash");
        when(songRepository.findByPortraitSongIdAndPortrait_PortraitId(ownId, portraitId)).thenReturn(Optional.of(own));
        when(songRepository.findByPortraitSongIdAndPortrait_PortraitId(otherId, portraitId)).thenReturn(Optional.of(other));

        service.removeOwn(portrait, ownId);
        verify(songRepository).delete(own);

        assertThatThrownBy(() -> service.removeOwn(portrait, otherId)).isInstanceOf(PortraitSongNotFoundException.class);
        verify(songRepository, never()).delete(other);
    }

    @Test
    void aSongOfAnotherPortraitIsNotFoundHere() {
        UUID songId = UUID.randomUUID();
        when(songRepository.findByPortraitSongIdAndPortrait_PortraitId(songId, portraitId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.removeOwn(portrait, songId)).isInstanceOf(PortraitSongNotFoundException.class);
        assertThatThrownBy(() -> service.updateStatus(portrait, songId, PortraitSongStatus.HIDDEN))
                .isInstanceOf(PortraitSongNotFoundException.class);
    }

    // ---------------------------------------------------------------- moderation

    @Test
    void anOwnSongCannotBeHidden() {
        UUID songId = UUID.randomUUID();
        when(songRepository.findByPortraitSongIdAndPortrait_PortraitId(songId, portraitId))
                .thenReturn(Optional.of(new PortraitSong(portrait, song("1"))));

        assertThatThrownBy(() -> service.updateStatus(portrait, songId, PortraitSongStatus.HIDDEN))
                .isInstanceOf(OwnSongCannotBeHiddenException.class);
    }

    @Test
    void theOwnerHidesWhatOthersSent() {
        UUID songId = UUID.randomUUID();
        PortraitSong other = new PortraitSong(portrait, song("1"), "hash");
        when(songRepository.findByPortraitSongIdAndPortrait_PortraitId(songId, portraitId)).thenReturn(Optional.of(other));

        PortraitSongResponse response = service.updateStatus(portrait, songId, PortraitSongStatus.HIDDEN);

        assertThat(other.getPortraitSongStatus()).isEqualTo(PortraitSongStatus.HIDDEN);
        assertThat(response.status()).isEqualTo(PortraitSongStatus.HIDDEN);
    }

    @Test
    void anArchivedPortraitCannotBeModerated() {
        UUID songId = UUID.randomUUID();
        when(songRepository.findByPortraitSongIdAndPortrait_PortraitId(songId, portraitId))
                .thenReturn(Optional.of(new PortraitSong(portrait, song("1"), "hash")));
        archived();

        assertThatThrownBy(() -> service.updateStatus(portrait, songId, PortraitSongStatus.HIDDEN))
                .isInstanceOf(PortraitArchivedException.class);
    }

    // ---------------------------------------------------------------- visitors

    @Test
    void aDeviceSendsAtMostThreeSongs() {
        when(songRepository.countByPortrait_PortraitIdAndAuthorAndContributorTokenHash(
                portraitId, PortraitAuthor.OTHERS, "hash")).thenReturn(3L);

        assertThatThrownBy(() -> service.contribute(portrait, "1", "hash"))
                .isInstanceOf(ContributionLimitReachedException.class);
        verify(songRepository, never()).saveAndFlush(any());
    }

    @Test
    void ifTwoContributionsRaceTheDatabaseTriggerIsTranslatedIntoTheSameError() {
        when(songRepository.saveAndFlush(any(PortraitSong.class))).thenThrow(violation("23L03"));

        assertThatThrownBy(() -> service.contribute(portrait, "1", "hash"))
                .isInstanceOf(ContributionLimitReachedException.class);
    }

    @Test
    void anArchivedPortraitReceivesNothing() {
        archived();

        assertThatThrownBy(() -> service.contribute(portrait, "1", "hash")).isInstanceOf(PortraitArchivedException.class);
    }

    @Test
    void ifTheArchivedTriggerWinsTheRaceTheVisitorIsToldItIsArchived() {
        when(songRepository.saveAndFlush(any(PortraitSong.class))).thenThrow(violation("23514"));

        assertThatThrownBy(() -> service.contribute(portrait, "1", "hash")).isInstanceOf(PortraitArchivedException.class);
    }

    @Test
    void theSameSongFromTheSameDeviceIsRefusedWithAMessageForVisitors() {
        when(songRepository.saveAndFlush(any(PortraitSong.class))).thenThrow(violation("23505"));

        assertThatThrownBy(() -> service.contribute(portrait, "1", "hash"))
                .isInstanceOf(SongAlreadySentException.class)
                .hasMessage("You already sent that song to this portrait");
    }

    @Test
    void anUnknownDatabaseErrorIsNotDisguised() {
        when(songRepository.saveAndFlush(any(PortraitSong.class))).thenThrow(violation("23503"));

        assertThatThrownBy(() -> service.contribute(portrait, "1", "hash"))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void theSongIsStoredWithTheCatalogDataAndTheDeviceHash() {
        service.contribute(portrait, "1", "hash");

        ArgumentCaptor<PortraitSong> saved = ArgumentCaptor.forClass(PortraitSong.class);
        verify(songRepository).saveAndFlush(saved.capture());
        assertThat(saved.getValue().getAuthor()).isEqualTo(PortraitAuthor.OTHERS);
        assertThat(saved.getValue().getContributorTokenHash()).isEqualTo("hash");
        assertThat(saved.getValue().getSong().getTitle()).isEqualTo("Title");
        assertThat(saved.getValue().getSong().getArtist()).isEqualTo("Artist");
        assertThat(saved.getValue().getSong().getGenre()).isEqualTo("Música mexicana");
    }

    @Test
    void aVisitorWithoutATokenHasNotContributed() {
        when(songRepository.existsByPortrait_PortraitIdAndContributorTokenHash(portraitId, "hash")).thenReturn(true);

        assertThat(service.hasContributed(portrait, "hash")).isTrue();
        assertThat(service.hasContributed(portrait, null)).isFalse();
        verify(songRepository, never()).existsByPortrait_PortraitIdAndContributorTokenHash(portraitId, null);
    }

    // ---------------------------------------------------------------- reading

    @Test
    void theCountsAreGroupedByPortraitAndSide() {
        UUID other = UUID.randomUUID();
        when(songRepository.countByPortraitAndAuthor(any(), eq(PortraitSongStatus.VISIBLE))).thenReturn(List.of(
                new PortraitSongCount(portraitId, PortraitAuthor.SELF, 2),
                new PortraitSongCount(portraitId, PortraitAuthor.OTHERS, 9),
                new PortraitSongCount(other, PortraitAuthor.OTHERS, 1)));

        Map<UUID, Map<PortraitAuthor, Long>> counts = service.countVisible(List.of(portraitId, other));

        assertThat(counts.get(portraitId)).containsEntry(PortraitAuthor.SELF, 2L).containsEntry(PortraitAuthor.OTHERS, 9L);
        assertThat(counts.get(other)).containsOnlyKeys(PortraitAuthor.OTHERS);
        assertThat(service.countVisible(List.of())).isEmpty();
    }

    @Test
    void theRulesReadAtMostTwoHundredVisibleSongsOfASide() {
        when(songRepository.findForLook(any(), any(), any(), any()))
                .thenReturn(List.of(new PortraitSong(portrait, song("1")), new PortraitSong(portrait, song("2"))));

        List<SongRef> songs = service.findForLook(portrait, PortraitAuthor.SELF);

        assertThat(songs).extracting(SongRef::getExternalId).containsExactly("1", "2");
        ArgumentCaptor<Pageable> window = ArgumentCaptor.forClass(Pageable.class);
        verify(songRepository).findForLook(eq(portraitId), eq(PortraitAuthor.SELF), eq(PortraitSongStatus.VISIBLE), window.capture());
        assertThat(window.getValue().getPageSize()).isEqualTo(200);
    }

    @Test
    void aPageHasAnotherPageWhenThereIsOneMoreRowThanTheLimit() {
        when(songRepository.findFirstPage(eq(portraitId), eq(PortraitAuthor.OTHERS), any())).thenReturn(List.of(
                new PortraitSong(portrait, song("1"), "a"),
                new PortraitSong(portrait, song("2"), "b"),
                new PortraitSong(portrait, song("3"), "c")));

        Paginated<List<PortraitSongResponse>> page = service.findPage(portrait, PortraitAuthor.OTHERS, new CursorQuery(null, 2));

        assertThat(page.data()).hasSize(2);
        assertThat(((Pagination.Cursor) page.pagination()).hasNextPage()).isTrue();
    }
}
