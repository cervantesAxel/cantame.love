package com.corazonmio.cantame.domain.portrait.portrait;

import java.util.List;
import java.util.UUID;

import com.corazonmio.cantame.domain.portrait.portrait.dto.response.PortraitResponse;
import com.corazonmio.cantame.domain.portrait.portrait.dto.response.PortraitSummaryResponse;
import com.corazonmio.cantame.domain.portrait.portrait.dto.response.PublicPortraitResponse;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitAuthor;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitVisibility;
import com.corazonmio.cantame.domain.portrait.portraitsong.dto.request.AddPortraitSongRequest;
import com.corazonmio.cantame.domain.portrait.portraitsong.dto.response.PortraitSongResponse;
import com.corazonmio.cantame.domain.portrait.portraitsong.enums.PortraitSongStatus;
import com.corazonmio.cantame.shared.pagination.Paginated;
import com.corazonmio.cantame.shared.pagination.dto.CursorQuery;
import com.corazonmio.cantame.shared.pagination.dto.OffsetQuery;

public interface PortraitService {

    // ---- the owner
    PortraitResponse create(UUID userId);

    Paginated<List<PortraitSummaryResponse>> findMine(UUID userId, OffsetQuery query);

    PortraitResponse findMineBySlug(UUID userId, String slug);

    PortraitSongResponse addOwnSong(UUID userId, String slug, AddPortraitSongRequest request);

    void removeOwnSong(UUID userId, String slug, UUID songId);

    Paginated<List<PortraitSongResponse>> findSongs(UUID userId, String slug, PortraitAuthor author, CursorQuery query);

    PortraitSongResponse updateSongVisibility(UUID userId, String slug, UUID songId, PortraitSongStatus status);

    PortraitResponse updateVisibility(UUID userId, String slug, PortraitVisibility visibility);

    /* Irreversible. Archiving an archived portrait changes nothing and returns it as it is. */
    /* Creates the portrait: seals the owner's songs and freezes their look. A second call changes nothing. */
    PortraitResponse seal(UUID userId, String slug);

    /* Throws away a portrait that was never created, with its songs */
    void discard(UUID userId, String slug);

    PortraitResponse archive(UUID userId, String slug);

    // ---- visitors. contributorHash is the hash of the device token, or null if the device has none yet.
    PublicPortraitResponse getPublic(String slug, String contributorHash);

    PublicPortraitResponse contribute(String slug, AddPortraitSongRequest request, String contributorHash);
}
