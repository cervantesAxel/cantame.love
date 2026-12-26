package com.corazonmio.cantame.domain.serenata.portrait.look.entity;

import com.corazonmio.cantame.domain.serenata.portrait.look.enums.LookSlot;

import jakarta.persistence.Embeddable;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/*
 * What the figure wears: a LookItem for each slot (see LookSlot, one per attribute here). It is what the rules engine
 * returns and it is stored as plain columns, each one a foreign key to the catalog.
 */
@Embeddable
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PortraitLook {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "head_accessory_look_item_id", updatable = false)
    private LookItem headAccessory;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "shirt_look_item_id", nullable = false, updatable = false)
    private LookItem shirt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "outerwear_look_item_id", updatable = false)
    private LookItem outerwear;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "bottom_look_item_id", nullable = false, updatable = false)
    private LookItem bottom;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "shoes_look_item_id", nullable = false, updatable = false)
    private LookItem shoes;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "body_accessory_look_item_id", updatable = false)
    private LookItem bodyAccessory;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tone_look_item_id", nullable = false, updatable = false)
    private LookItem tone;

    public PortraitLook(LookItem headAccessory, LookItem shirt, LookItem outerwear, LookItem bottom, LookItem shoes,
                        LookItem bodyAccessory, LookItem tone) {
        this.headAccessory = headAccessory;
        this.shirt = shirt;
        this.outerwear = outerwear;
        this.bottom = bottom;
        this.shoes = shoes;
        this.bodyAccessory = bodyAccessory;
        this.tone = tone;
        for (LookSlot slot : LookSlot.values()) {
            requireFits(slot, itemIn(slot));
        }
    }

    /* The foreign keys only say that an item exists; this says that it is the right kind (no shoes as a shirt) */
    private static void requireFits(LookSlot slot, LookItem item) {
        if (item == null) {
            if (slot.isRequired()) {
                throw new IllegalArgumentException("The slot " + slot + " is required");
            }
            return;
        }
        if (item.getSlot() != slot) {
            throw new IllegalArgumentException("The item " + item.getLookItemId() + " is for the slot "
                    + item.getSlot() + ", not for " + slot);
        }
    }

    /* The item in a slot, or null if the slot is empty. Exhaustive on purpose: a new slot must be handled here. */
    public LookItem itemIn(LookSlot slot) {
        return switch (slot) {
            case HEAD_ACCESSORY -> headAccessory;
            case SHIRT -> shirt;
            case OUTERWEAR -> outerwear;
            case BOTTOM -> bottom;
            case SHOES -> shoes;
            case BODY_ACCESSORY -> bodyAccessory;
            case TONE -> tone;
        };
    }
}
