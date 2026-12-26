package com.corazonmio.cantame.domain.serenata.portrait.look.entity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.lang.reflect.Field;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.Map;
import java.util.TreeMap;

import org.junit.jupiter.api.Test;

import com.corazonmio.cantame.domain.serenata.portrait.look.enums.LookSlot;

import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

class PortraitLookTest {

    private static final String COLUMN_SUFFIX = "_look_item_id";

    @Test
    void everySlotIsAnAttributeOfTheLookAndTheOtherWayAround() {
        // slot name -> nullable, read from the mapping of each attribute
        Map<String, Boolean> columns = new TreeMap<>();
        for (Field field : PortraitLook.class.getDeclaredFields()) {
            JoinColumn column = field.getAnnotation(JoinColumn.class);
            if (column == null) {
                continue;
            }
            assertThat(field.getType()).as("type of %s", field.getName()).isEqualTo(LookItem.class);
            assertThat(column.name()).as("column of %s", field.getName()).endsWith(COLUMN_SUFFIX);
            String slot = column.name().substring(0, column.name().length() - COLUMN_SUFFIX.length()).toUpperCase();
            // The two ways to say "required" in the mapping must agree with each other
            assertThat(field.getAnnotation(ManyToOne.class).optional())
                    .as("optional of %s", field.getName())
                    .isEqualTo(column.nullable());
            columns.put(slot, column.nullable());
        }

        assertThat(columns.keySet())
                .containsExactlyInAnyOrderElementsOf(Arrays.stream(LookSlot.values()).map(Enum::name).toList());
        for (LookSlot slot : LookSlot.values()) {
            assertThat(columns.get(slot.name()))
                    .as("is %s optional in the mapping?", slot)
                    .isEqualTo(!slot.isRequired());
        }
    }

    @Test
    void itemInReturnsWhatEachSlotHolds() {
        LookItem head = new LookItem("head-accessory.cap", LookSlot.HEAD_ACCESSORY);
        LookItem shirt = new LookItem("shirt.plain", LookSlot.SHIRT);
        LookItem outerwear = new LookItem("outerwear.leather-black", LookSlot.OUTERWEAR);
        LookItem bottom = new LookItem("bottom.jeans", LookSlot.BOTTOM);
        LookItem shoes = new LookItem("shoes.boots", LookSlot.SHOES);
        LookItem body = new LookItem("body-accessory.chain", LookSlot.BODY_ACCESSORY);
        LookItem tone = new LookItem("tone.warm", LookSlot.TONE);

        PortraitLook look = new PortraitLook(head, shirt, outerwear, bottom, shoes, body, tone);

        assertThat(look.itemIn(LookSlot.HEAD_ACCESSORY)).isSameAs(head);
        assertThat(look.itemIn(LookSlot.SHIRT)).isSameAs(shirt);
        assertThat(look.itemIn(LookSlot.OUTERWEAR)).isSameAs(outerwear);
        assertThat(look.itemIn(LookSlot.BOTTOM)).isSameAs(bottom);
        assertThat(look.itemIn(LookSlot.SHOES)).isSameAs(shoes);
        assertThat(look.itemIn(LookSlot.BODY_ACCESSORY)).isSameAs(body);
        assertThat(look.itemIn(LookSlot.TONE)).isSameAs(tone);
    }

    private static Map<LookSlot, LookItem> fullOutfit() {
        Map<LookSlot, LookItem> items = new EnumMap<>(LookSlot.class);
        for (LookSlot slot : LookSlot.values()) {
            items.put(slot, new LookItem(slot.name().toLowerCase() + ".test", slot));
        }
        return items;
    }

    private static PortraitLook lookOf(Map<LookSlot, LookItem> items) {
        return new PortraitLook(items.get(LookSlot.HEAD_ACCESSORY), items.get(LookSlot.SHIRT),
                items.get(LookSlot.OUTERWEAR), items.get(LookSlot.BOTTOM), items.get(LookSlot.SHOES),
                items.get(LookSlot.BODY_ACCESSORY), items.get(LookSlot.TONE));
    }

    @Test
    void anItemOfAnotherSlotIsRefusedInEverySlot() {
        LookSlot[] slots = LookSlot.values();
        for (int i = 0; i < slots.length; i++) {
            LookSlot slot = slots[i];
            Map<LookSlot, LookItem> items = fullOutfit();
            items.put(slot, items.get(slots[(i + 1) % slots.length]));

            assertThatThrownBy(() -> lookOf(items))
                    .as("a wrong item in %s", slot)
                    .isInstanceOf(IllegalArgumentException.class)
                    .hasMessageContaining("not for " + slot);
        }
    }

    @Test
    void aRequiredSlotCannotBeEmptyButAnOptionalOneCan() {
        for (LookSlot slot : LookSlot.values()) {
            Map<LookSlot, LookItem> items = fullOutfit();
            items.put(slot, null);

            if (slot.isRequired()) {
                assertThatThrownBy(() -> lookOf(items)).as("empty %s", slot)
                        .isInstanceOf(IllegalArgumentException.class)
                        .hasMessageContaining(slot + " is required");
            } else {
                assertThatCode(() -> lookOf(items)).as("empty %s", slot).doesNotThrowAnyException();
            }
        }
    }

    @Test
    void anEmptyOptionalSlotIsNull() {
        PortraitLook look = new PortraitLook(null, new LookItem("shirt.plain", LookSlot.SHIRT), null,
                new LookItem("bottom.jeans", LookSlot.BOTTOM), new LookItem("shoes.boots", LookSlot.SHOES), null,
                new LookItem("tone.warm", LookSlot.TONE));

        assertThat(look.itemIn(LookSlot.OUTERWEAR)).isNull();
        assertThat(look.itemIn(LookSlot.HEAD_ACCESSORY)).isNull();
    }
}
