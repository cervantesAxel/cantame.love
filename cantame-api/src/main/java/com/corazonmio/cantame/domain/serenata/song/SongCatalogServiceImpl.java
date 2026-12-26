package com.corazonmio.cantame.domain.serenata.song;

import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

import com.corazonmio.cantame.domain.serenata.dedication.enums.SongProvider;
import com.corazonmio.cantame.domain.serenata.song.dto.mapper.SongMapper;
import com.corazonmio.cantame.domain.serenata.song.exception.SongNotFoundException;
import com.corazonmio.cantame.domain.serenata.song.record.SongInfo;
import com.corazonmio.cantame.domain.serenata.song.record.SongPreviewResponse;
import com.corazonmio.cantame.domain.serenata.song.record.SongSearchResponse;
import com.corazonmio.cantame.infrastructure.itunes.ITunesClient;
import com.corazonmio.cantame.infrastructure.itunes.record.ItunesTrack;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SongCatalogServiceImpl implements SongCatalogService {

    private static final int MIN_QUERY_LENGTH = 2;
    private static final int MAX_QUERY_LENGTH = 100;
    // The id goes into the lookup url, so only digits are accepted (a trackId has 10 digits today)
    private static final Pattern TRACK_ID = Pattern.compile("^\\d{1,15}$");

    private final ITunesClient iTunesClient;

    @Override
    public List<SongSearchResponse> search(String query, int limit) {
        String term = query == null ? "" : query.trim().toLowerCase();
        if (term.length() < MIN_QUERY_LENGTH || limit < 1) return List.of();
        if (term.length() > MAX_QUERY_LENGTH) term = term.substring(0, MAX_QUERY_LENGTH);
        return iTunesClient.search(term).stream()
                .limit(limit)
                .map(SongCatalogServiceImpl::toSongInfo)
                .map(SongMapper::fromSongInfoToSongSearchResponse)
                .toList();
    }

    @Override
    public Optional<SongInfo> findSongByIdOrNull(String externalId) {
        if (externalId == null || !TRACK_ID.matcher(externalId).matches()) {
            return Optional.empty();
        }
        return iTunesClient.lookup(Long.parseLong(externalId))
                .map(SongCatalogServiceImpl::toSongInfo);
    }

    @Override
    public SongInfo findSongByIdOrThrow(String externalId) {
        return findSongByIdOrNull(externalId).orElseThrow(() -> new SongNotFoundException(externalId));

    }

    @Override
    public SongPreviewResponse getPreviewByIdOrThrow(String externalId) {
        return SongMapper.fromSongInfoToSongPreviewResponse(findSongByIdOrThrow(externalId));
    }

    private static SongInfo toSongInfo(ItunesTrack track) {
        return new SongInfo(
                SongProvider.ITUNES,
                String.valueOf(track.trackId()),
                track.trackName(),
                track.artistName(),
                track.artworkUrl100() != null ? track.artworkUrl100() : track.artworkUrl60(),
                track.previewUrl(),
                track.trackViewUrl(),
                track.primaryGenreName());
    }
}
