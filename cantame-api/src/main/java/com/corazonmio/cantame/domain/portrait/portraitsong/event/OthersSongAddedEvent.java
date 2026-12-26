package com.corazonmio.cantame.domain.portrait.portraitsong.event;

import java.util.UUID;

/*
 * Somebody other than the owner added a song to a portrait. It is published inside the transaction that stored the
 * song, so whoever listens is part of it: what it writes is committed or undone together with the song.
 */
public record OthersSongAddedEvent(UUID portraitId) {}
