-- One active portrait per person (V5 allowed three). The function is replaced and the trigger stays as it was, so a
-- database that already applied V5 changes its limit without touching an applied migration. Whoever wants more
-- portraits at once archives the one they have and makes another.
CREATE OR REPLACE FUNCTION portraits_limit_active_per_user() RETURNS trigger AS $$
DECLARE
    max_active CONSTANT INTEGER := 1; -- keep in step with PortraitLimits.MAX_ACTIVE_PORTRAITS
BEGIN
    IF NEW.portrait_status = 'ACTIVE' THEN
        PERFORM 1 FROM users WHERE user_id = NEW.user_id FOR NO KEY UPDATE;

        IF (SELECT count(*) FROM portraits
            WHERE user_id = NEW.user_id AND portrait_status = 'ACTIVE') >= max_active THEN
            RAISE EXCEPTION 'user % already has % active portrait(s)', NEW.user_id, max_active
                USING ERRCODE = '23L01';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
