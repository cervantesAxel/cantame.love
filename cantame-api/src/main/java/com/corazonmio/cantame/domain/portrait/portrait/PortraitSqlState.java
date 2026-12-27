package com.corazonmio.cantame.domain.portrait.portrait;

import java.sql.SQLException;

/*
 * What the database says when it refuses a write. The 23Lxx codes are ours, raised by the triggers of V5 and V11 inside
 * class 23 (integrity constraint violation) so that Spring still reports them as a DataIntegrityViolationException.
 */
public final class PortraitSqlState {

    public static final String UNIQUE_VIOLATION = "23505";
    /* check_violation, raised by the triggers when the portrait is archived */
    public static final String ARCHIVED = "23514";
    public static final String ACTIVE_PORTRAITS_LIMIT = "23L01";
    public static final String OWN_SONGS_LIMIT = "23L02";
    public static final String DEVICE_SONGS_LIMIT = "23L03";
    /* An own song added or removed after the portrait was created */
    public static final String OWN_SONGS_SEALED = "23L04";
    /* A song of others sent before the portrait was created */
    public static final String NOT_CREATED_YET = "23L05";
    /* Created without the minimum of songs of its owner */
    public static final String OWN_SONGS_MISSING = "23L06";

    private PortraitSqlState() {}

    /* The SQLSTATE of the first SQLException in the chain of causes, or null if there is none */
    public static String of(Throwable error) {
        for (Throwable cause = error; cause != null; cause = cause.getCause()) {
            if (cause instanceof SQLException sql) {
                return sql.getSQLState();
            }
        }
        return null;
    }
}
