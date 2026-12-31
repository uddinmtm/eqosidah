-- ============================================
-- E-Qosidah — Migration 007: 4shared link per song (optional)
-- Audio file users can open on 4shared. Stored as
-- https://www.4shared.com/<path> or https://www.4s.io/<path>, normalised by the app
-- (src/lib/utils/fourshared.ts). Safe to run more than once.
-- ============================================

ALTER TABLE songs ADD COLUMN IF NOT EXISTS fourshared_url TEXT;

ALTER TABLE songs DROP CONSTRAINT IF EXISTS songs_fourshared_url_format;
ALTER TABLE songs ADD CONSTRAINT songs_fourshared_url_format CHECK (
  fourshared_url IS NULL
  OR fourshared_url ~ '^https://www\.(4shared\.com|4s\.io)/[^/[:space:]?#]+/[^[:space:]?#]+$'
);

NOTIFY pgrst, 'reload schema';
