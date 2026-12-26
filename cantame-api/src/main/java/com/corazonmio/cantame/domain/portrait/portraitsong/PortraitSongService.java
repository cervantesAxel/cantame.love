package com.corazonmio.cantame.domain.portrait.portraitsong;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;
import com.corazonmio.cantame.domain.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitAuthor;
import com.corazonmio.cantame.domain.portrait.portraitsong.dto.response.PortraitSongResponse;
import com.corazonmio.cantame.domain.portrait.portraitsong.enums.PortraitSongStatus;
import com.corazonmio.cantame.shared.pagination.Paginated;
import com.corazonmio.cantame.shared.pagination.dto.CursorQuery;

/*
 * The songs of portraits. The caller has already resolved the portrait and checked that it may act on it, so none of
 * these methods knows about users or slugs; they do refuse to change an archived portrait.
 */
public interface PortraitSongService {

    PortraitSongResponse addOwn(Portrait portrait, String externalId);

    /* Only the owner's own picks can be deleted; what others sent is moderated with updateStatus */
    void removeOwn(Portrait portrait, UUID songId);

    PortraitSongResponse updateStatus(Portrait portrait, UUID songId, PortraitSongStatus status);

    Paginated<List<PortraitSongResponse>> findPage(Portrait portrait, PortraitAuthor author, CursorQuery query);

    /* A visitor's song. contributorHash is the hash of the token of their device. */
    void contribute(Portrait portrait, String externalId, String contributorHash);

    boolean hasContributed(Portrait portrait, String contributorHash);

    /* How many songs others added after a moment, whatever their status; null counts them all */
    long countOthersSince(Portrait portrait, Instant since);

    /* Visible songs of each side, for a whole page of portraits at once */
    Map<UUID, Map<PortraitAuthor, Long>> countVisible(Collection<UUID> portraitIds);

    /* What the rules read for a side: its visible songs, oldest first, bounded */
    List<SongRef> findForLook(Portrait portrait, PortraitAuthor author);
}
