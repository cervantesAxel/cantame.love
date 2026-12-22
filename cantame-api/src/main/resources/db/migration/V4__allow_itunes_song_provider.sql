-- Songs are now resolved through the iTunes Search API.
-- Widen the allowed providers in a single statement so the table is never left without the check.
-- SPOTIFY stays allowed because SongProvider still declares it.
ALTER TABLE dedications
    DROP CONSTRAINT ck_dedications_song_provider,
    ADD CONSTRAINT ck_dedications_song_provider
        CHECK (song_provider IN ('SPOTIFY', 'ITUNES'));
