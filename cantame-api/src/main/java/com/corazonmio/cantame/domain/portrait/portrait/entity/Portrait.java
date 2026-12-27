package com.corazonmio.cantame.domain.portrait.portrait.entity;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;

import com.corazonmio.cantame.domain.identityaccess.user.entity.User;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitStatus;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitVisibility;

import jakarta.persistence.Column;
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
 * One of the portraits of a person, who can have several over time but only one that is not archived (one for work,
 * one for friends...). It owns the two sides: the songs the owner picked and the songs other people sent
 * (PortraitSong), told apart by their author.
 *
 * It is a DRAFT while the owner builds it: they add and take back their own songs, nobody else can send any and the
 * link does not exist yet. Creating it ("sealing" it) makes it ACTIVE, seals those songs and freezes the look of the
 * owner's side into a PortraitResult; from then on others can send songs, whose look is computed on every read.
 * Archiving freezes the other side too. None of these steps can be undone; to "restart" a portrait the owner archives
 * it and builds another one. The only thing that keeps changing after archiving is the visibility: what visitors of
 * the link are allowed to read.
 */
@Entity
@Table(name = "portraits")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Portrait {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "portrait_id", nullable = false, updatable = false)
    private UUID portraitId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, updatable = false)
    private User user;

    @Column(nullable = false, unique = true, updatable = false)
    private String slug;

    @Column(nullable = false, name = "portrait_status")
    @Enumerated(EnumType.STRING)
    private PortraitStatus portraitStatus = PortraitStatus.DRAFT;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /* When it was created (sealed); null while it is a draft */
    @Column(name = "sealed_at")
    private Instant sealedAt;

    @Column(name = "archived_at")
    private Instant archivedAt;

    /* Private until the owner decides otherwise */
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private PortraitVisibility visibility = PortraitVisibility.NONE;

    public Portrait(User user, String slug) {
        this.user = user;
        this.slug = slug;
    }

    /* Allowed in any status: the owner can open or close an old link whenever they want */
    public void changeVisibility(PortraitVisibility visibility) {
        this.visibility = Objects.requireNonNull(visibility, "visibility");
    }

    public boolean isDraft() {
        return portraitStatus == PortraitStatus.DRAFT;
    }

    public boolean isActive() {
        return portraitStatus == PortraitStatus.ACTIVE;
    }

    public boolean isArchived() {
        return portraitStatus == PortraitStatus.ARCHIVED;
    }

    /* Creates the portrait. The caller writes the result of the owner's side in the same transaction. */
    public void seal(Instant now) {
        if (!isDraft()) {
            throw new IllegalStateException("Portrait " + portraitId + " is not a draft");
        }
        this.portraitStatus = PortraitStatus.ACTIVE;
        this.sealedAt = now;
    }

    /* The last step, and it is one way. The caller writes the results of the other side in the same transaction. */
    public void archive(Instant now) {
        if (!isActive()) {
            throw new IllegalStateException("Portrait " + portraitId + " is not active, only a created portrait can be archived");
        }
        this.portraitStatus = PortraitStatus.ARCHIVED;
        this.archivedAt = now;
    }
}
