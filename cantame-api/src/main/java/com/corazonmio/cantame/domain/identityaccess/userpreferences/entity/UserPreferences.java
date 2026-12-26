package com.corazonmio.cantame.domain.identityaccess.userpreferences.entity;

import java.util.UUID;

import org.hibernate.annotations.Immutable;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/*
 * What a user chose to change about how the site treats them. There is at most one row per user, and no row means
 * "nothing was ever changed": every preference has its default. Rows are never created ahead of time; the first
 * change creates it (see UserPreferencesRepository.upsert), so the entity is only read through JPA.
 *
 * The key is the user's id and nothing more: the row never needs the user loaded, so it does not reference User.
 */
@Entity
@Table(name = "user_preferences")
@Immutable
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class UserPreferences {

    /* What a user who never chose gets. Keep in step with the column default in V9. */
    public static final boolean DEFAULT_NOTIFY_PORTRAIT_SONGS = true;

    @Id
    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    /* An email when other people add songs to the user's mariachi */
    @Column(name = "notify_portrait_songs", nullable = false)
    private boolean notifyPortraitSongs = DEFAULT_NOTIFY_PORTRAIT_SONGS;
}
