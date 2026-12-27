package com.corazonmio.cantame.domain.portrait.portrait.enums;

/*
 * The life of a portrait, one way only: DRAFT -> ACTIVE -> ARCHIVED (the migration refuses any step back).
 * DRAFT: being built by its owner, private, with no public link. ACTIVE: created; the owner's songs are sealed and
 * others can send theirs. ARCHIVED: closed for good.
 */
public enum PortraitStatus {
    DRAFT,
    ACTIVE,
    ARCHIVED
}
