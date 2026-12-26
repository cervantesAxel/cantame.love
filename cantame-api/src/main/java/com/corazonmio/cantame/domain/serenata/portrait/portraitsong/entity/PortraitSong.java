package com.corazonmio.cantame.domain.serenata.portrait.portraitsong.entity;

import java.time.Instant;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;

import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.entity.Portrait;
import com.corazonmio.cantame.domain.serenata.portrait.portrait.enums.PortraitAuthor;
import com.corazonmio.cantame.domain.serenata.portrait.portraitsong.enums.PortraitSongStatus;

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
 * A song of a portrait. It hangs from the portrait, not from its result, so it exists before any result does.
 * Append-only: only the status changes, and only for the songs that other people sent.
 */
@Entity
@Table(name = "portrait_songs")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PortraitSong {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "portrait_song_id", nullable = false, updatable = false)
    private UUID portraitSongId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "portrait_id", nullable = false, updatable = false)
    private Portrait portrait;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false)
    private PortraitAuthor author;

    @Embedded
    private SongRef song;

    /* Hash of a per-device token (never the token) that tells visitors apart. Only for songs sent by others. */
    @Column(name = "contributor_token_hash", updatable = false)
    private String contributorTokenHash;

    @Column(nullable = false, name = "portrait_song_status")
    @Enumerated(EnumType.STRING)
    private PortraitSongStatus portraitSongStatus = PortraitSongStatus.VISIBLE;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /* A song the owner picked for their own side */
    public PortraitSong(Portrait portrait, SongRef song) {
        this.portrait = portrait;
        this.author = PortraitAuthor.SELF;
        this.song = song;
    }

    /* A song sent by a visitor, identified only by the hash of their device token */
    public PortraitSong(Portrait portrait, SongRef song, String contributorTokenHash) {
        this.portrait = portrait;
        this.author = PortraitAuthor.OTHERS;
        this.song = song;
        this.contributorTokenHash = contributorTokenHash;
    }

    /* The only field that changes after creation. Hiding is the owner's moderation of what others sent. */
    public void changeStatus(PortraitSongStatus status) {
        if (author == PortraitAuthor.SELF && status != PortraitSongStatus.VISIBLE) {
            throw new IllegalStateException("The owner's own songs cannot be hidden");
        }
        this.portraitSongStatus = status;
    }
}
