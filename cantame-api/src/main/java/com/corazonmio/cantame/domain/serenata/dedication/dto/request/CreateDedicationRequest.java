package com.corazonmio.cantame.domain.serenata.dedication.dto.request;

import com.corazonmio.cantame.domain.serenata.dedication.enums.SongProvider;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/* Song data comes from the client for now; once the Spotify integration exists the server will resolve it from externalId */
public record CreateDedicationRequest(
    @NotNull SongProvider provider,
    @NotBlank @Size(max = 64) String externalId,
    @Size(max = 50) String fromName,
    @Size(max = 280) String message
) {}
