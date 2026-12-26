-- Portraits: the always-on mode ("what I built for myself" vs "what people think of me"), apart from the seasons.
--
-- While a portrait is ACTIVE its look is computed on every read from its songs and nothing derived is stored.
-- Archiving is a one-way decision: it freezes the look of each side into portrait_results, and from then on the
-- portrait neither receives songs nor changes anything, except its visibility: the owner decides at any time what
-- visitors of the link may read.


-- 1. Catalog of what a figure can wear. Rows are added (and retired) by migrations, never by the application, and
--    are never deleted nor reused: archived portraits keep pointing to them.
--    The id is a readable key that starts with its slot, e.g. 'outerwear.leather-black', and is also what the
--    front end uses to find the drawing.
CREATE TABLE look_items (
    look_item_id TEXT        PRIMARY KEY,
    slot         TEXT        NOT NULL,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    retired_at   TIMESTAMPTZ,
    -- Keep in step with the LookSlot enum
    CONSTRAINT ck_look_items_slot
        CHECK (slot IN ('HEAD_ACCESSORY', 'SHIRT', 'OUTERWEAR', 'BOTTOM', 'SHOES', 'BODY_ACCESSORY', 'TONE')),
    CONSTRAINT ck_look_items_id_prefix
        CHECK (starts_with(look_item_id, lower(slot) || '.'))
);


-- 2. Portraits: a person has as many as they want. To "restart" one, archive it and create another.
CREATE TABLE portraits (
    portrait_id     UUID        PRIMARY KEY,
    user_id         UUID        NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
    slug            TEXT        NOT NULL,
    portrait_status TEXT        NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    archived_at     TIMESTAMPTZ,
    -- What visitors of the public link can read. Private until the owner decides otherwise.
    visibility      TEXT        NOT NULL DEFAULT 'NONE',
    CONSTRAINT uq_portraits_slug UNIQUE (slug),
    CONSTRAINT ck_portraits_status
        CHECK (portrait_status IN ('ACTIVE', 'ARCHIVED')),
    -- Keep in step with the PortraitVisibility enum
    CONSTRAINT ck_portraits_visibility
        CHECK (visibility IN ('NONE', 'SELF', 'OTHERS', 'BOTH')),
    CONSTRAINT ck_portraits_archived_at
        CHECK ((portrait_status = 'ARCHIVED') = (archived_at IS NOT NULL))
);

-- A person's portraits, newest first
CREATE INDEX ix_portraits_user_created
    ON portraits (user_id, created_at DESC);


-- 3. Songs of a portrait. They hang from the portrait and not from its results, so they exist before any result.
--    SELF: the owner's own picks. OTHERS: what anonymous visitors sent.
CREATE TABLE portrait_songs (
    portrait_song_id       UUID        PRIMARY KEY,
    portrait_id            UUID        NOT NULL REFERENCES portraits (portrait_id) ON DELETE CASCADE,
    author                 TEXT        NOT NULL,
    song_provider          TEXT        NOT NULL,
    song_external_id       TEXT        NOT NULL,
    song_title             TEXT        NOT NULL,
    song_artist            TEXT        NOT NULL,
    song_thumbnail_url     TEXT,
    -- Hash of a per-device token that tells visitors apart (never the token itself). Only for OTHERS.
    contributor_token_hash TEXT,
    portrait_song_status   TEXT        NOT NULL DEFAULT 'VISIBLE',
    created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_portrait_songs_author
        CHECK (author IN ('SELF', 'OTHERS')),
    CONSTRAINT ck_portrait_songs_status
        CHECK (portrait_song_status IN ('VISIBLE', 'HIDDEN')),
    CONSTRAINT ck_portrait_songs_provider
        CHECK (song_provider IN ('SPOTIFY', 'ITUNES')),
    CONSTRAINT ck_portrait_songs_token
        CHECK ((author = 'OTHERS') = (contributor_token_hash IS NOT NULL)),
    -- Hiding is the owner's moderation of what others sent, not of their own picks
    CONSTRAINT ck_portrait_songs_self_visible
        CHECK (author = 'OTHERS' OR portrait_song_status = 'VISIBLE')
);

-- The owner picks a song once; a visitor sends a song once per device (the same song from other devices is a vote)
CREATE UNIQUE INDEX uq_portrait_songs_self
    ON portrait_songs (portrait_id, song_provider, song_external_id)
    WHERE author = 'SELF';

CREATE UNIQUE INDEX uq_portrait_songs_others
    ON portrait_songs (portrait_id, contributor_token_hash, song_provider, song_external_id)
    WHERE author = 'OTHERS';

-- Read to compute a look
CREATE INDEX ix_portrait_songs_portrait_author
    ON portrait_songs (portrait_id, author, created_at);


-- 4. Frozen looks, written once when the portrait is archived: one per side that has at least one song, so up to two
--    per portrait. A side without songs has nothing to freeze and gets no row.
--    Each slot is a foreign key to the catalog. Required slots mirror LookSlot.isRequired().
CREATE TABLE portrait_results (
    portrait_result_id          UUID        PRIMARY KEY,
    portrait_id                 UUID        NOT NULL REFERENCES portraits (portrait_id) ON DELETE CASCADE,
    author                      TEXT        NOT NULL,
    head_accessory_look_item_id TEXT        REFERENCES look_items (look_item_id),
    shirt_look_item_id          TEXT        NOT NULL REFERENCES look_items (look_item_id),
    outerwear_look_item_id      TEXT        REFERENCES look_items (look_item_id),
    bottom_look_item_id         TEXT        NOT NULL REFERENCES look_items (look_item_id),
    shoes_look_item_id          TEXT        NOT NULL REFERENCES look_items (look_item_id),
    body_accessory_look_item_id TEXT        REFERENCES look_items (look_item_id),
    tone_look_item_id           TEXT        NOT NULL REFERENCES look_items (look_item_id),
    -- Which version of the rules engine decided the look
    engine_version              INTEGER     NOT NULL,
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_portrait_results_author UNIQUE (portrait_id, author),
    CONSTRAINT ck_portrait_results_author
        CHECK (author IN ('SELF', 'OTHERS')),
    CONSTRAINT ck_portrait_results_engine_version
        CHECK (engine_version > 0)
);


-- 5. Archiving is irreversible: the database itself refuses what would undo it.
--    Deleting stays possible, because a person asking for their data to be removed deletes their portraits by cascade.

-- An archived portrait never changes again, except its visibility (the update that archives it passes: it is still
-- ACTIVE when it runs)
CREATE FUNCTION portraits_reject_change_when_archived() RETURNS trigger AS $$
BEGIN
    IF OLD.portrait_status = 'ARCHIVED'
       AND (NEW.portrait_id, NEW.user_id, NEW.slug, NEW.portrait_status, NEW.created_at, NEW.archived_at)
           IS DISTINCT FROM
           (OLD.portrait_id, OLD.user_id, OLD.slug, OLD.portrait_status, OLD.created_at, OLD.archived_at) THEN
        RAISE EXCEPTION 'portrait % is archived and only its visibility can change', OLD.portrait_id
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_portraits_archived_is_final
    BEFORE UPDATE ON portraits
    FOR EACH ROW EXECUTE FUNCTION portraits_reject_change_when_archived();

-- The songs of a portrait: refused once it is archived, and capped. The checks of the application give the friendly
-- errors; this is what holds when two requests arrive at the same moment and both pass them.
--
-- FOR NO KEY UPDATE on the portrait does two things. Requests for the same portrait take turns, so the counts below
-- are never stale. And a song that arrives while the portrait is being archived waits for that transaction and then
-- sees the final status: it is either in the frozen look or refused, never accepted and forgotten.
--
-- SQLSTATE 23L02 / 23L03 are ours (class 23, integrity constraint violation); the application translates them.
CREATE FUNCTION portrait_songs_guard() RETURNS trigger AS $$
DECLARE
    max_own_songs        CONSTANT INTEGER := 5; -- keep in step with PortraitLimits.MAX_OWN_SONGS
    max_songs_per_device CONSTANT INTEGER := 3; -- keep in step with PortraitLimits.MAX_SONGS_PER_DEVICE
    current_status TEXT;
BEGIN
    SELECT portrait_status INTO current_status
    FROM portraits
    WHERE portrait_id = NEW.portrait_id
    FOR NO KEY UPDATE;

    IF current_status = 'ARCHIVED' THEN
        RAISE EXCEPTION 'portrait % is archived and does not accept changes to its songs', NEW.portrait_id
            USING ERRCODE = 'check_violation';
    END IF;

    IF TG_OP = 'INSERT' THEN
        IF NEW.author = 'SELF'
           AND (SELECT count(*) FROM portrait_songs
                WHERE portrait_id = NEW.portrait_id AND author = 'SELF') >= max_own_songs THEN
            RAISE EXCEPTION 'portrait % already has % songs of its owner', NEW.portrait_id, max_own_songs
                USING ERRCODE = '23L02';
        END IF;
        IF NEW.author = 'OTHERS'
           AND (SELECT count(*) FROM portrait_songs
                WHERE portrait_id = NEW.portrait_id AND author = 'OTHERS'
                  AND contributor_token_hash = NEW.contributor_token_hash) >= max_songs_per_device THEN
            RAISE EXCEPTION 'a device already sent % songs to portrait %', max_songs_per_device, NEW.portrait_id
                USING ERRCODE = '23L03';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_portrait_songs_guard
    BEFORE INSERT OR UPDATE ON portrait_songs
    FOR EACH ROW EXECUTE FUNCTION portrait_songs_guard();

-- A frozen look is never rewritten
CREATE FUNCTION portrait_results_reject_update() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'portrait result % is frozen', OLD.portrait_result_id
        USING ERRCODE = 'check_violation';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_portrait_results_are_final
    BEFORE UPDATE ON portrait_results
    FOR EACH ROW EXECUTE FUNCTION portrait_results_reject_update();


-- 6. At most three active portraits per person. Creations by the same person take turns (FOR NO KEY UPDATE on their
--    user row), so two requests at the same moment cannot both count two and both insert. SQLSTATE 23L01 is ours.
CREATE FUNCTION portraits_limit_active_per_user() RETURNS trigger AS $$
DECLARE
    max_active CONSTANT INTEGER := 3; -- keep in step with PortraitLimits.MAX_ACTIVE_PORTRAITS
BEGIN
    IF NEW.portrait_status = 'ACTIVE' THEN
        PERFORM 1 FROM users WHERE user_id = NEW.user_id FOR NO KEY UPDATE;

        IF (SELECT count(*) FROM portraits
            WHERE user_id = NEW.user_id AND portrait_status = 'ACTIVE') >= max_active THEN
            RAISE EXCEPTION 'user % already has % active portraits', NEW.user_id, max_active
                USING ERRCODE = '23L01';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_portraits_active_limit
    BEFORE INSERT ON portraits
    FOR EACH ROW EXECUTE FUNCTION portraits_limit_active_per_user();
