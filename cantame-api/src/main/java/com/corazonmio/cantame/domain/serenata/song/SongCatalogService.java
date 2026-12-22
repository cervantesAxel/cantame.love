package com.corazonmio.cantame.domain.serenata.song;

import java.util.List;
import java.util.Optional;

import com.corazonmio.cantame.domain.serenata.song.record.SongInfo;
import com.corazonmio.cantame.domain.serenata.song.record.SongPreviewResponse;
import com.corazonmio.cantame.domain.serenata.song.record.SongSearchResponse;

public interface SongCatalogService {
    List<SongSearchResponse> search(String query, int limit);
    Optional<SongInfo> findSongByIdOrNull(String externalId); 
    SongInfo findSongByIdOrThrow(String externalId);
    SongPreviewResponse getPreviewByIdOrThrow(String externalId);
}
