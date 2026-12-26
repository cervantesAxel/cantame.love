package com.corazonmio.cantame.domain.portrait.portrait;

/*
 * The limits that are also enforced by the database (see the triggers of V5__create_portraits.sql and V8__limit_one_active_portrait.sql, the last one that sets each number), where they are
 * the backstop for requests that arrive at the same moment. The migration says "keep in step with" next to each one
 * and PortraitLimitsMigrationTest fails if they drift apart.
 */
public final class PortraitLimits {

    public static final int MAX_ACTIVE_PORTRAITS = 1;
    public static final int MAX_OWN_SONGS = 5;
    public static final int MAX_SONGS_PER_DEVICE = 3;

    private PortraitLimits() {}
}
