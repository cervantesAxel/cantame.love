package com.corazonmio.cantame.infrastructure.itunes;

import java.net.URI;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.util.UriBuilder;

import com.corazonmio.cantame.domain.serenata.song.exception.SongCatalogUnavailableException;
import com.corazonmio.cantame.infrastructure.config.ItunesProperties;
import com.corazonmio.cantame.infrastructure.itunes.record.ItunesSearchResponse;
import com.corazonmio.cantame.infrastructure.itunes.record.ItunesTrack;

import lombok.extern.slf4j.Slf4j;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

/*
 * iTunes answers with "Content-Type: text/javascript", which the JSON converter of RestClient refuses to read.
 * That is why the body is read as a String and parsed here with the JsonMapper.
 * Every failure (network, timeout, non-2xx, broken JSON) becomes SongCatalogUnavailableException.
 */
@Slf4j
@Component
public class ITunesClient {

    private static final String SONG_KIND = "song";

    private final RestClient restClient;
    private final JsonMapper jsonMapper;
    private final ItunesProperties itunesProperties;

    public ITunesClient(RestClient.Builder restClientBuilder, JsonMapper jsonMapper, ItunesProperties itunesProperties) {
        this.restClient = restClientBuilder.baseUrl(itunesProperties.baseUrl()).build();
        this.jsonMapper = jsonMapper;
        this.itunesProperties = itunesProperties;
    }

    @Cacheable(cacheNames = "itunesSearch", key = "#term")
    public List<ItunesTrack> search(String term) {
        // The term goes in as a URI variable: it is fully encoded, so a "&" typed by the user cannot add parameters
        String body = fetch(uri -> uri.path("/search")
                .queryParam("term", "{term}")
                .queryParam("media", "music")
                .queryParam("entity", "song")
                .queryParam("country", itunesProperties.country())
                .queryParam("limit", itunesProperties.searchLimit())
                .build(Map.of("term", term)));
        return parseSongs(body);
    }

    @Cacheable(cacheNames = "itunesLookup", unless = "#result == null")
    public Optional<ItunesTrack> lookup(long trackId) {
        String body = fetch(uri -> uri.path("/lookup")
                .queryParam("id", trackId)
                .queryParam("country", itunesProperties.country())
                .build());
        return parseSongs(body).stream().findFirst();
    }

    private String fetch(Function<UriBuilder, URI> uri) {
        try {
            String body = restClient.get().uri(uri).retrieve().body(String.class);
            if (body == null || body.isBlank()) {
                log.warn("iTunes returned an empty body");
                throw new SongCatalogUnavailableException();
            }
            return body;
        } catch (RestClientException ex) {
            log.warn("iTunes request failed: {}", ex.getMessage());
            throw new SongCatalogUnavailableException();
        }
    }

    private List<ItunesTrack> parseSongs(String body) {
        try {
            ItunesSearchResponse response = jsonMapper.readValue(body, ItunesSearchResponse.class);
            if (response == null || response.results() == null) {
                return List.of();
            }
            // Only songs with everything the dedication needs; artwork and preview are allowed to be missing
            return response.results().stream()
                    .filter(track -> SONG_KIND.equals(track.kind())
                            && track.trackId() != null
                            && track.trackName() != null
                            && track.artistName() != null)
                    .toList();
        } catch (JacksonException ex) {
            log.warn("iTunes returned a body that is not valid JSON: {}", ex.getMessage());
            throw new SongCatalogUnavailableException();
        }
    }
}
