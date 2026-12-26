package com.corazonmio.cantame.domain.portrait.portraitsong.record;

import java.util.UUID;

import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitAuthor;

/* Visible songs of one side of one portrait, counted for a whole page at once */
public record PortraitSongCount(UUID portraitId, PortraitAuthor author, long total) {}
