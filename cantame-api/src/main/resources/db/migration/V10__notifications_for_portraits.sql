-- Notifications about portraits (mariachis), next to the one about serenades.

ALTER TABLE notifications
    -- What a PORTRAIT_SONG_ADDED notification is about. The serenade ones keep pointing at serenade_id.
    ADD COLUMN portrait_id  UUID REFERENCES portraits (portrait_id) ON DELETE CASCADE,
    -- Not claimable before this moment. It is what lets a notification wait a few minutes and gather what happens
    -- meanwhile, so several songs in a row make one email. The default makes everything else claimable at once.
    ADD COLUMN available_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- What already exists was claimable from the moment it was created
UPDATE notifications SET available_at = created_at;

-- Keep in step with the NotificationType enum
ALTER TABLE notifications DROP CONSTRAINT ck_notifications_type;
ALTER TABLE notifications
    ADD CONSTRAINT ck_notifications_type
        CHECK (notification_type IN ('SERENADE_OPENED', 'PORTRAIT_SONG_ADDED'));

-- Each type is about exactly one kind of thing, so a row cannot point at the wrong one or at both
ALTER TABLE notifications
    ADD CONSTRAINT ck_notifications_subject
        CHECK (
            (notification_type = 'SERENADE_OPENED'     AND serenade_id IS NOT NULL AND portrait_id IS NULL)
         OR (notification_type = 'PORTRAIT_SONG_ADDED' AND portrait_id  IS NOT NULL AND serenade_id IS NULL)
        );

-- One notification waiting per portrait. The next song while one waits adds nothing (ON CONFLICT DO NOTHING), which is
-- what turns a burst of songs into one email; once it is sent or has failed, the next song makes a new one.
CREATE UNIQUE INDEX uq_notifications_portrait_waiting
    ON notifications (portrait_id)
    WHERE notification_type = 'PORTRAIT_SONG_ADDED' AND notification_status = 'PENDING';

-- Finds what was already sent about a portrait (to count only the songs that came after)
CREATE INDEX ix_notifications_portrait_id ON notifications (portrait_id) WHERE portrait_id IS NOT NULL;

-- The queue is read by when a notification becomes available, no longer by when it was created
DROP INDEX ix_notifications_pending;
CREATE INDEX ix_notifications_pending
    ON notifications (available_at)
    WHERE notification_status = 'PENDING';
