package com.corazonmio.cantame.domain.identityaccess.userpreferences.event;

import java.util.UUID;

/*
 * A user saved their preferences. It carries the values as they are now, not what changed, and it is published inside
 * the transaction that saved them.
 */
public record UserPreferencesChangedEvent(UUID userId, boolean notifyPortraitSongs) {}
