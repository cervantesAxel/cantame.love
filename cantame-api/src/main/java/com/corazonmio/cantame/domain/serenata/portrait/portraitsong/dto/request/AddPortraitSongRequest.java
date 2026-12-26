package com.corazonmio.cantame.domain.serenata.portrait.portraitsong.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/* Used by the owner and by visitors alike. Only the catalog id travels: title, artist and cover are resolved server-side. */
public record AddPortraitSongRequest(@NotBlank @Size(max = 64) String externalId) {}
