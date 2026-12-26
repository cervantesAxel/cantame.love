-- The genre of a song as its provider names it (iTunes: a store's wording, e.g. 'Música mexicana'). It is stored raw on
-- purpose: what it means for a portrait is decided when it is read, so fixing a reading never needs a migration.
-- Nullable: dedications made before this column have none, and the provider may not give one.

ALTER TABLE dedications     ADD COLUMN song_genre TEXT;
ALTER TABLE portrait_songs  ADD COLUMN song_genre TEXT;
