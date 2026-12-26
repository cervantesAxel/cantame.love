package com.corazonmio.cantame.domain.serenata.portrait.portrait.entity;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;

import com.corazonmio.cantame.domain.identityaccess.user.entity.User;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.enums.PortraitStatus;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.enums.PortraitVisibility;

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
 * One of the portraits of a person, who can have several (one for work, one for friends...). It owns the two sides: the
 * songs the owner picked and the songs other people sent (PortraitSong), told apart by their author. While it is ACTIVE
 * its look is computed from those songs on every read; archiving freezes each side that has songs into a
 * PortraitResult and cannot be undone. To "restart" a portrait the owner archives it and creates another one.
 * The only thing that keeps changing after archiving is the visibility: what visitors of the link are allowed to read.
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
    private PortraitStatus portraitStatus = PortraitStatus.ACTIVE;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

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

    public boolean isArchived() {
        return portraitStatus == PortraitStatus.ARCHIVED;
    }

    /* The only change a portrait goes through, and it is one way. The caller writes the results in the same transaction. */
    public void archive(Instant now) {
        if (isArchived()) {
            throw new IllegalStateException("Portrait " + portraitId + " is already archived");
        }
        this.portraitStatus = PortraitStatus.ARCHIVED;
        this.archivedAt = now;
    }
}
