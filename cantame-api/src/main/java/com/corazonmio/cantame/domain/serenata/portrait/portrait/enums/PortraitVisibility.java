package com.corazonmio.cantame.domain.serenata.portrait.portrait.enums;

/*
 * What a visitor of the public link can read, chosen by the owner and changeable at any time, even after archiving.
 * The owner always sees both sides; this only limits what the server hands to anybody else.
 */
public enum PortraitVisibility {
    NONE,
    SELF,
    OTHERS,
    BOTH;

    public boolean showsSelf() {
        return this == SELF || this == BOTH;
    }

    public boolean showsOthers() {
        return this == OTHERS || this == BOTH;
    }
}
