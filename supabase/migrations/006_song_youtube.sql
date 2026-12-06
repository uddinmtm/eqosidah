-- ============================================
-- E-Qosidah — Migration 006: YouTube reference per song
-- A recording users can follow along with while reading the lyrics.
-- Stored in canonical form (https://www.youtube.com/watch?v=<id>[&t=<sec>]),
-- normalised by the app (src/lib/utils/youtube.ts).
-- ============================================

ALTER TABLE songs ADD COLUMN youtube_url TEXT;

ALTER TABLE songs ADD CONSTRAINT songs_youtube_url_format CHECK (
  youtube_url IS NULL
  OR youtube_url ~ '^https://www\.youtube\.com/watch\?v=[A-Za-z0-9_-]{11}(&t=[0-9]+)?$'
);
