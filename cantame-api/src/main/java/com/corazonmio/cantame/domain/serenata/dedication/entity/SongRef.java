package com.corazonmio.cantame.domain.serenata.dedication.entity;

import com.corazonmio.cantame.domain.serenata.dedication.enums.SongProvider;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/* Copy of the song data at the moment of the dedication, so it survives if the provider changes or removes the track */
@Embeddable
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SongRef {
    @Enumerated(EnumType.STRING)
    @Column(name = "song_provider", nullable = false, updatable = false)
    private SongProvider provider;

    @Column(name = "song_external_id", nullable = false, updatable = false)
    private String externalId;

    @Column(name = "song_title", nullable = false, updatable = false)
    private String title;

    @Column(name = "song_artist", nullable = false, updatable = false)
    private String artist;

    @Column(name = "song_thumbnail_url", updatable = false)
    private String thumbnailUrl;

    // As the provider names it (a store's wording, in its language): what it means is decided when it is read, not here
    @Column(name = "song_genre", updatable = false)
    private String genre;

    public SongRef(SongProvider provider, String externalId, String title, String artist, String thumbnailUrl,
            String genre) {
        this.provider = provider;
        this.externalId = externalId;
        this.title = title;
        this.artist = artist;
        this.thumbnailUrl = thumbnailUrl;
        this.genre = genre;
    }
}
