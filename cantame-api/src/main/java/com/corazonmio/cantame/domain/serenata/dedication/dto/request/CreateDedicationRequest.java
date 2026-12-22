package com.corazonmio.cantame.domain.serenata.dedication.dto.request;

import com.corazonmio.cantame.domain.serenata.dedication.enums.SongProvider;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/* Song data comes from the client for now; once the Spotify integration exists the server will resolve it from externalId */
public record CreateDedicationRequest(
    @NotNull SongProvider provider,
    @NotBlank @Size(max = 64) String externalId,
    @NotBlank @Size(max = 200) String title,
    @NotBlank @Size(max = 200) String artist,
    @Size(max = 500) @Pattern(regexp = "^(https?://.*)?$") String thumbnailUrl,
    @Size(max = 50) String fromName,
    @Size(max = 280) String message
) {}
