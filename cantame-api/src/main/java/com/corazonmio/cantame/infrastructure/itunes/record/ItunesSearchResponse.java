package com.corazonmio.cantame.infrastructure.itunes.record;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record ItunesSearchResponse(List<ItunesTrack> results) {}
