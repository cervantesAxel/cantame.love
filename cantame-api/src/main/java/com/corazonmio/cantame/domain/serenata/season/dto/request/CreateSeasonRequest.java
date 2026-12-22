package com.corazonmio.cantame.domain.serenata.season.dto.request;

import java.time.Instant;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateSeasonRequest(
    @NotBlank
    @Size(max = 64)
    @Pattern(regexp = "^[a-z0-9]+(-[a-z0-9]+)*$", message = "must be lowercase words separated by hyphens, e.g. san-valentin-2027")
    String slug,

    @NotNull Instant startsAt,
    @NotNull Instant receivingEndsAt,
    @NotNull Instant opensAt
) {}
