package com.corazonmio.cantame.domain.serenata.song.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GetSongQuery(
    @NotBlank @Size(min = 2, max = 100) String q,
    @Min(1) @Max(10) Integer limit
) {
    public static final int DEFAULT_LIMIT = 5;
    public GetSongQuery {
        if (limit == null) limit = DEFAULT_LIMIT;
    }
}