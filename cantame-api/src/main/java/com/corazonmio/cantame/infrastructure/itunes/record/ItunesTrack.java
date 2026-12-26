package com.corazonmio.cantame.infrastructure.itunes.record;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record ItunesTrack(
        String kind, 
        Long trackId, 
        String trackName, 
        String artistName,
        String artworkUrl100, 
        String artworkUrl60, 
        String previewUrl, 
        String trackViewUrl,
        String primaryGenreName) {}
