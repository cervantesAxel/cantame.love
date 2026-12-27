package com.corazonmio.cantame.domain.portrait.portrait;

/*
 * The limits that are also enforced by the database (see the triggers of V5__create_portraits.sql, V8__limit_one_active_portrait.sql and V11__seal_portraits_when_created.sql, the last one that sets each number), where they are
 * the backstop for requests that arrive at the same moment. The migration says "keep in step with" next to each one
 * and PortraitLimitsMigrationTest fails if they drift apart.
 */
public final class PortraitLimits {
    /* Portraits that are not archived: the one being built and the one already created count the same */
    public static final int MAX_ACTIVE_PORTRAITS = 1;
    /* Songs of the owner needed to create (seal) a portrait */
    public static final int MIN_OWN_SONGS = 1;
    public static final int MAX_OWN_SONGS = 5;
    public static final int MAX_SONGS_PER_DEVICE = 3;

    private PortraitLimits() {}
}
