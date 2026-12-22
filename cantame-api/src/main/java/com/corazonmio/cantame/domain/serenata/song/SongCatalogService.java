package com.corazonmio.cantame.domain.serenata.song;

import java.util.List;
import java.util.Optional;

import com.corazonmio.cantame.domain.serenata.song.record.SongInfo;

public interface SongCatalogService {
    List<SongInfo> search(String query, int limit);
    Optional<SongInfo> findSongByIdOrNull(String externalId); 
}
