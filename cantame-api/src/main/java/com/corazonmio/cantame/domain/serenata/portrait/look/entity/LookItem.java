package com.corazonmio.cantame.domain.serenata.portrait.look.entity;

import java.time.Instant;
import java.util.Collections;
import java.util.EnumMap;
import java.util.Map;

import org.hibernate.annotations.Immutable;

import com.corazonmio.cantame.domain.serenata.portrait.look.enums.LookSlot;
import com.corazonmio.cantame.domain.serenata.portrait.look.enums.StyleFamily;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapKeyColumn;
import jakarta.persistence.MapKeyEnumerated;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/*
 * The catalog of what a figure can wear. The application only reads it: items are added (and retired) by migrations,
 * so every environment has the same ones. The id is a readable key that the front end also uses to find the drawing,
 * for example 'outerwear.leather-black'. An item is never deleted nor reused: archived portraits keep pointing to it.
 */
@Entity
@Immutable
@Table(name = "look_items")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LookItem {
    @Id
    @Column(name = "look_item_id", nullable = false, updatable = false)
    private String lookItemId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false)
    private LookSlot slot;

    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private Instant createdAt;

    /* Set when the item leaves the catalog: it stops being offered but stays for the portraits that already have it */
    @Column(name = "retired_at", insertable = false, updatable = false)
    private Instant retiredAt;

    /* How much the item suits each style, 1 (a little) to 10 (made for it). It is what the rules read. */
    @ElementCollection
    @CollectionTable(name = "look_item_styles", joinColumns = @JoinColumn(name = "look_item_id"))
    @MapKeyColumn(name = "style_family")
    @MapKeyEnumerated(EnumType.STRING)
    @Column(name = "weight", nullable = false)
    private Map<StyleFamily, Integer> styles = new EnumMap<>(StyleFamily.class);

    /* Only to build items in memory (tests); the application never persists them, migrations do */
    public LookItem(String lookItemId, LookSlot slot) {
        this.lookItemId = lookItemId;
        this.slot = slot;
    }

    public LookItem(String lookItemId, LookSlot slot, Map<StyleFamily, Integer> styles) {
        this(lookItemId, slot);
        this.styles.putAll(styles);
    }

    public Map<StyleFamily, Integer> getStyles() {
        return Collections.unmodifiableMap(styles);
    }

    /* 0 when the item has nothing to do with the style */
    public int weightFor(StyleFamily family) {
        return styles.getOrDefault(family, 0);
    }

    public boolean isRetired() {
        return retiredAt != null;
    }
}
