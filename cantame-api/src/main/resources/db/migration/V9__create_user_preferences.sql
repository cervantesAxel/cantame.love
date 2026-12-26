-- What each person chose to change about how the site treats them. One row per user, and only for those who changed
-- something: no row means every preference has its default, so nobody has to be backfilled and the sign-up does not
-- have to create anything. The first change creates the row (an upsert on user_id).
CREATE TABLE user_preferences (
    user_id               UUID        PRIMARY KEY REFERENCES users (user_id) ON DELETE CASCADE,
    -- An email when other people add songs to the user's mariachi. Keep the default in step with
    -- UserPreferences.DEFAULT_NOTIFY_PORTRAIT_SONGS.
    notify_portrait_songs BOOLEAN     NOT NULL DEFAULT true,
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);
