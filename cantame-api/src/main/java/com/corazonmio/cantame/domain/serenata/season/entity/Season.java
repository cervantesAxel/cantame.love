package com.corazonmio.cantame.domain.serenata.season.entity;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "seasons")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Season {
    @GeneratedValue(strategy = GenerationType.UUID)
    @Id
    @Column(name = "season_id", nullable = false, updatable = false)
    private UUID seasonId;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(name = "starts_at", nullable = false)
    private Instant startsAt;

    @Column(name = "receiving_ends_at", nullable = false)
    private Instant receivingEndsAt;

    @Column(name = "opens_at", nullable = false)
    private Instant opensAt;

    public Season(String slug, Instant startsAt, Instant receivingEndsAt, Instant opensAt) {
        this.slug = slug;
        this.startsAt = startsAt;
        this.receivingEndsAt = receivingEndsAt;
        this.opensAt = opensAt;
    }
}