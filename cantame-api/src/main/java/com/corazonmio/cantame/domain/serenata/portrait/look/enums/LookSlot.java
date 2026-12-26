package com.corazonmio.cantame.domain.serenata.portrait.look.enums;

/*
 * The places of the figure that an item can fill. There is one per attribute of PortraitLook, with the same name:
 * PortraitLook.itemIn(slot) is a switch over this enum (adding a slot without handling it does not compile) and
 * PortraitLookTest checks that the two stay in step, including which ones are required.
 */
public enum LookSlot {
    HEAD_ACCESSORY(false),
    SHIRT(true),
    OUTERWEAR(false),
    BOTTOM(true),
    SHOES(true),
    BODY_ACCESSORY(false),
    TONE(true);

    private final boolean required;

    LookSlot(boolean required) {
        this.required = required;
    }

    /* A figure always has it (a shirt, a skin tone...); the others are extras */
    public boolean isRequired() {
        return required;
    }
}
