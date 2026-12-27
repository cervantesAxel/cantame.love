-- A mariachi is built first and created afterwards. Until it is created it is a DRAFT: private, with no link that works
-- and no songs from other people, and the owner can add and take back their own songs. Creating it ("sealing" it) seals
-- those songs for good and freezes the look of the owner's side, so nothing that changes later (the rules, a catalog)
-- can touch what was sealed. From then on the link works and others can send songs.
--
--     DRAFT  ->  ACTIVE  ->  ARCHIVED        (one way, nothing goes back)
--
-- The rules live here and not only in the application: a request that arrives late, a bug or a hand-written query must
-- not be able to change a mariachi that was already created.


-- 1. The new status, and when the mariachi was created
ALTER TABLE portraits DROP CONSTRAINT ck_portraits_status;
ALTER TABLE portraits
    ADD CONSTRAINT ck_portraits_status CHECK (portrait_status IN ('DRAFT', 'ACTIVE', 'ARCHIVED'));

ALTER TABLE portraits ADD COLUMN sealed_at TIMESTAMPTZ;
ALTER TABLE portraits ALTER COLUMN portrait_status SET DEFAULT 'DRAFT';

-- The archived ones were created the day they were made: that is how they behaved
UPDATE portraits SET sealed_at = created_at WHERE portrait_status = 'ARCHIVED';

-- The ones still active were never created in the sense of this migration: their songs were never sealed and their
-- look was never frozen. They go back to being drafts, with every song they have, and their owner creates them when
-- ready. The statuses have no trigger yet, so nothing refuses the step back.
UPDATE portraits SET portrait_status = 'DRAFT' WHERE portrait_status = 'ACTIVE';

-- Only a draft has no creation date
ALTER TABLE portraits
    ADD CONSTRAINT ck_portraits_sealed_at CHECK ((portrait_status = 'DRAFT') = (sealed_at IS NULL));


-- 2. Statuses only move forward, and creating a mariachi needs at least one song of its owner.
--    Creating and adding a song take turns (the song trigger asks for a lock on this row, and so does the service when
--    it creates), so the count below is never stale.
--    SQLSTATE 23L06 is ours (class 23, integrity constraint violation); the application translates it.
CREATE FUNCTION portraits_status_moves_forward() RETURNS trigger AS $$
DECLARE
    min_own_songs CONSTANT INTEGER := 1; -- keep in step with PortraitLimits.MIN_OWN_SONGS
BEGIN
    IF NEW.portrait_status = OLD.portrait_status THEN
        IF NEW.sealed_at IS DISTINCT FROM OLD.sealed_at THEN
            RAISE EXCEPTION 'the creation date of portrait % is written once', OLD.portrait_id
                USING ERRCODE = 'check_violation';
        END IF;
        RETURN NEW;
    END IF;

    IF OLD.portrait_status = 'DRAFT' AND NEW.portrait_status = 'ACTIVE' THEN
        IF (SELECT count(*) FROM portrait_songs
            WHERE portrait_id = NEW.portrait_id AND author = 'SELF') < min_own_songs THEN
            RAISE EXCEPTION 'portrait % needs at least % song(s) of its owner to be created', NEW.portrait_id, min_own_songs
                USING ERRCODE = '23L06';
        END IF;
        RETURN NEW;
    END IF;

    IF OLD.portrait_status = 'ACTIVE' AND NEW.portrait_status = 'ARCHIVED' THEN
        RETURN NEW;
    END IF;

    RAISE EXCEPTION 'portrait % cannot go from % to %', OLD.portrait_id, OLD.portrait_status, NEW.portrait_status
        USING ERRCODE = 'check_violation';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_portraits_status_moves_forward
    BEFORE UPDATE ON portraits
    FOR EACH ROW EXECUTE FUNCTION portraits_status_moves_forward();

-- An archived portrait still changes nothing but its visibility, and now its creation date is part of "nothing"
CREATE OR REPLACE FUNCTION portraits_reject_change_when_archived() RETURNS trigger AS $$
BEGIN
    IF OLD.portrait_status = 'ARCHIVED'
       AND (NEW.portrait_id, NEW.user_id, NEW.slug, NEW.portrait_status, NEW.created_at, NEW.sealed_at, NEW.archived_at)
           IS DISTINCT FROM
           (OLD.portrait_id, OLD.user_id, OLD.slug, OLD.portrait_status, OLD.created_at, OLD.sealed_at, OLD.archived_at) THEN
        RAISE EXCEPTION 'portrait % is archived and only its visibility can change', OLD.portrait_id
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- 3. A mariachi that was created has the frozen look of its owner's side. The application writes it in the same
--    transaction that creates the mariachi; this is checked when that transaction ends, so the two writes can come in
--    either order but a created mariachi can never be left without its look.
CREATE FUNCTION portraits_sealed_has_its_look() RETURNS trigger AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM portrait_results WHERE portrait_id = NEW.portrait_id AND author = 'SELF') THEN
        RAISE EXCEPTION 'portrait % was created without freezing the look of its owner', NEW.portrait_id
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE CONSTRAINT TRIGGER trg_portraits_sealed_has_its_look
    AFTER UPDATE OF portrait_status ON portraits
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW
    WHEN (OLD.portrait_status = 'DRAFT' AND NEW.portrait_status = 'ACTIVE')
    EXECUTE FUNCTION portraits_sealed_has_its_look();


-- 4. The songs of a portrait, by status:
--      DRAFT     the owner's songs can be added and taken back; others cannot send any yet
--      ACTIVE    the owner's songs are sealed; others can send, and the owner can hide what they sent
--      ARCHIVED  nothing changes
--    A song never changes, only the status of one that others sent. What others sent is never deleted, and neither are
--    the owner's songs once sealed. The portrait itself being deleted (a draft that is discarded, or a person asking
--    for their data to be removed) takes its songs with it: by then its row is gone and there is nothing to guard.
--
--    FOR NO KEY UPDATE on the portrait does what it did in V5: requests for the same portrait take turns, and a song
--    that arrives while the portrait is being created or archived waits and then sees the final status.
--    SQLSTATE 23L02 / 23L03 / 23L04 / 23L05 are ours (class 23, integrity constraint violation).
CREATE OR REPLACE FUNCTION portrait_songs_guard() RETURNS trigger AS $$
DECLARE
    max_own_songs        CONSTANT INTEGER := 5; -- keep in step with PortraitLimits.MAX_OWN_SONGS
    max_songs_per_device CONSTANT INTEGER := 3; -- keep in step with PortraitLimits.MAX_SONGS_PER_DEVICE
    the_portrait   UUID;
    current_status TEXT;
BEGIN
    IF TG_OP = 'DELETE' THEN
        the_portrait := OLD.portrait_id;
    ELSE
        the_portrait := NEW.portrait_id;
    END IF;

    SELECT portrait_status INTO current_status
    FROM portraits
    WHERE portrait_id = the_portrait
    FOR NO KEY UPDATE;

    IF NOT FOUND THEN
        IF TG_OP = 'DELETE' THEN
            RETURN OLD;
        END IF;
        RETURN NEW;
    END IF;

    IF current_status = 'ARCHIVED' THEN
        RAISE EXCEPTION 'portrait % is archived and does not accept changes to its songs', the_portrait
            USING ERRCODE = 'check_violation';
    END IF;

    IF TG_OP = 'INSERT' THEN
        IF NEW.author = 'SELF' THEN
            IF current_status <> 'DRAFT' THEN
                RAISE EXCEPTION 'the songs of portrait % are sealed: it was already created', the_portrait
                    USING ERRCODE = '23L04';
            END IF;
            IF (SELECT count(*) FROM portrait_songs
                WHERE portrait_id = the_portrait AND author = 'SELF') >= max_own_songs THEN
                RAISE EXCEPTION 'portrait % already has % songs of its owner', the_portrait, max_own_songs
                    USING ERRCODE = '23L02';
            END IF;
        ELSE
            IF current_status <> 'ACTIVE' THEN
                RAISE EXCEPTION 'portrait % has not been created and does not accept songs from others yet', the_portrait
                    USING ERRCODE = '23L05';
            END IF;
            IF (SELECT count(*) FROM portrait_songs
                WHERE portrait_id = the_portrait AND author = 'OTHERS'
                  AND contributor_token_hash = NEW.contributor_token_hash) >= max_songs_per_device THEN
                RAISE EXCEPTION 'a device already sent % songs to portrait %', max_songs_per_device, the_portrait
                    USING ERRCODE = '23L03';
            END IF;
        END IF;
        RETURN NEW;
    END IF;

    IF TG_OP = 'DELETE' THEN
        IF OLD.author = 'SELF' THEN
            IF current_status <> 'DRAFT' THEN
                RAISE EXCEPTION 'the songs of portrait % are sealed: it was already created', the_portrait
                    USING ERRCODE = '23L04';
            END IF;
            RETURN OLD;
        END IF;
        RAISE EXCEPTION 'what others sent to portrait % is never deleted', the_portrait
            USING ERRCODE = 'check_violation';
    END IF;

    -- UPDATE: a song is the same song; only the status of one that others sent can change, and only once it can have any
    IF to_jsonb(NEW) - 'portrait_song_status' IS DISTINCT FROM to_jsonb(OLD) - 'portrait_song_status' THEN
        RAISE EXCEPTION 'a song of portrait % never changes, only its status does', the_portrait
            USING ERRCODE = 'check_violation';
    END IF;
    IF current_status <> 'ACTIVE' THEN
        RAISE EXCEPTION 'portrait % has not been created: its songs have no status to change', the_portrait
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- It watched inserts and updates; now it watches deletes too
DROP TRIGGER trg_portrait_songs_guard ON portrait_songs;
CREATE TRIGGER trg_portrait_songs_guard
    BEFORE INSERT OR UPDATE OR DELETE ON portrait_songs
    FOR EACH ROW EXECUTE FUNCTION portrait_songs_guard();


-- 5. One mariachi at a time: the one being built counts as much as the one already created, otherwise a draft could be
--    left behind to make another. The function is replaced and the trigger stays as it was.
--    SQLSTATE 23L01 is ours.
CREATE OR REPLACE FUNCTION portraits_limit_active_per_user() RETURNS trigger AS $$
DECLARE
    max_active CONSTANT INTEGER := 1; -- keep in step with PortraitLimits.MAX_ACTIVE_PORTRAITS
BEGIN
    IF NEW.portrait_status IN ('DRAFT', 'ACTIVE') THEN
        PERFORM 1 FROM users WHERE user_id = NEW.user_id FOR NO KEY UPDATE;

        IF (SELECT count(*) FROM portraits
            WHERE user_id = NEW.user_id AND portrait_status IN ('DRAFT', 'ACTIVE')) >= max_active THEN
            RAISE EXCEPTION 'user % already has % portrait(s) that are not archived', NEW.user_id, max_active
                USING ERRCODE = '23L01';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
