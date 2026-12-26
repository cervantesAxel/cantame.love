package com.corazonmio.cantame.domain.serenata.portrait.look.enums;

/*
 * The styles a song can point to and an item can suit. They are ours, not the provider's: the genres of a store
 * (hundreds of them, in its language) are translated into these by GenreStyles. NEUTRAL is never the style of a song:
 * it is what the items that suit everybody carry, so that a figure with no signal still gets plain clothes.
 *
 * Keep in step with ck_look_item_styles_family in the migration (PortraitLimitsMigrationTest style: a test checks it).
 */
public enum StyleFamily {
    ROCK,
    POP,
    URBANO,
    REGIONAL_MX,
    HIPHOP,
    BALADA,
    ELECTRONICA,
    CLASICO,
    NEUTRAL
}
