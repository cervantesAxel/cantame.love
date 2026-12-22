package com.corazonmio.cantame.domain.serenata.dedication.entity;

import java.time.Instant;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;

import com.corazonmio.cantame.domain.serenata.dedication.enums.DedicationStatus;
import com.corazonmio.cantame.domain.serenata.serenade.entity.Serenade;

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

/* Append-only: a dedication is never edited once created */
@Entity
@Table(name = "dedications")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Dedication {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "dedication_id", nullable = false, updatable = false)
    private UUID dedicationId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "serenade_id", nullable = false, updatable = false)
    private Serenade serenade;

    @Embedded
    private SongRef song;

    /* Free text written by an anonymous visitor */
    @Column(name = "from_name", updatable = false)
    private String fromName;

    @Column(updatable = false)
    private String message;

    @Column(nullable = false, name= "dedication_status")
    @Enumerated(EnumType.STRING)
    private DedicationStatus dedicationStatus = DedicationStatus.VISIBLE;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public Dedication(Serenade serenade, SongRef song, String fromName, String message) {
        this.serenade = serenade;
        this.song = song;
        this.fromName = fromName;
        this.message = message;
    }

    /* The only field that changes after creation */
    public void changeStatus(DedicationStatus status) {
        this.dedicationStatus = status;
    }
}
