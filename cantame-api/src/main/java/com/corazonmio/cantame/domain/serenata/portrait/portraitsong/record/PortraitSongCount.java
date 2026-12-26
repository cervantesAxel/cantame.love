package com.corazonmio.cantame.domain.serenata.portrait.portraitsong.record;

import java.util.UUID;

import com.corazonmio.cantame.domain.serenata.portrait.portrait.enums.PortraitAuthor;

/* Visible songs of one side of one portrait, counted for a whole page at once */
public record PortraitSongCount(UUID portraitId, PortraitAuthor author, long total) {}
