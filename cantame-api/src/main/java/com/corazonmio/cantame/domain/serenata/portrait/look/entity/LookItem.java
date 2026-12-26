package com.corazonmio.cantame.domain.serenata.portrait.look.entity;

import java.time.Instant;

import org.hibernate.annotations.Immutable;

import com.corazonmio.cantame.domain.serenata.portrait.look.enums.LookSlot;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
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

    /* Only to build items in memory (tests); the application never persists them, migrations do */
    public LookItem(String lookItemId, LookSlot slot) {
        this.lookItemId = lookItemId;
        this.slot = slot;
    }

    public boolean isRetired() {
        return retiredAt != null;
    }
}
