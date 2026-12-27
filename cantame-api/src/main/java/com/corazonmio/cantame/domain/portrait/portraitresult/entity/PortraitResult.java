package com.corazonmio.cantame.domain.portrait.portraitresult.entity;

import java.time.Instant;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;

import com.corazonmio.cantame.domain.portrait.look.entity.PortraitLook;
import com.corazonmio.cantame.domain.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitAuthor;

import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/*
 * The frozen result of one side of a portrait, written once and never changed: the owner's side when the portrait is
 * created (its songs are sealed then), the other side when it is archived. Until then nothing is stored for a side:
 * its look is computed from the songs on every read.
 */
@Entity
@Table(name = "portrait_results")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PortraitResult {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "portrait_result_id", nullable = false, updatable = false)
    private UUID portraitResultId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "portrait_id", nullable = false, updatable = false)
    private Portrait portrait;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false)
    private PortraitAuthor author;

    @Embedded
    private PortraitLook look;

    /*
     * Which version of the rules engine decided this look. The items are stable (never reused, only retired), so
     * drawing a result does not depend on it; it is the record of how the look was chosen.
     */
    @Column(name = "engine_version", nullable = false, updatable = false)
    private Integer engineVersion;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public PortraitResult(Portrait portrait, PortraitAuthor author, PortraitLook look, Integer engineVersion) {
        this.portrait = portrait;
        this.author = author;
        this.look = look;
        this.engineVersion = engineVersion;
    }
}
