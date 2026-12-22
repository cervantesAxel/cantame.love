package com.corazonmio.cantame.domain.serenata.dedication.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/* The client only sends the catalog id of the song; title, artist and cover are resolved server-side from the catalog */
public record CreateDedicationRequest(
    @NotBlank @Size(max = 64) String externalId,
    @Size(max = 50) String fromName,
    @Size(max = 280) String message
) {}
