-- ============================================
-- E-Qosidah — Migration 004: Song search
-- Partial, case-insensitive match on song title, group name and lyrics
-- (backed by the pg_trgm GIN indexes from 001).
-- ============================================

CREATE OR REPLACE FUNCTION search_songs(q TEXT, max_results INT DEFAULT 20)
RETURNS TABLE (
  id          UUID,
  title       VARCHAR,
  slug        VARCHAR,
  cover_url   TEXT,
  album       VARCHAR,
  year        INTEGER,
  group_name  VARCHAR,
  group_slug  VARCHAR,
  match_field TEXT,
  snippet     TEXT
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  WITH params AS (
    SELECT '%' || replace(replace(replace(btrim(q), '\', '\\'), '%', '\%'), '_', '\_') || '%' AS pattern,
           replace(replace(replace(btrim(q), '\', '\\'), '%', '\%'), '_', '\_') || '%' AS prefix
  ),
  matches AS (
    SELECT
      s.id, s.title, s.slug, s.cover_url, s.album, s.year,
      g.name AS group_name, g.slug AS group_slug,
      CASE
        WHEN s.title ILIKE p.pattern THEN 'title'
        WHEN g.name  ILIKE p.pattern THEN 'group'
        ELSE 'lyrics'
      END AS match_field,
      CASE
        WHEN s.title ILIKE p.prefix  THEN 0
        WHEN s.title ILIKE p.pattern THEN 1
        WHEN g.name  ILIKE p.pattern THEN 2
        ELSE 3
      END AS rank,
      p.pattern,
      s.lyrics
    FROM songs s
    JOIN groups g ON g.id = s.group_id
    CROSS JOIN params p
    WHERE length(btrim(q)) >= 2
      AND (s.title ILIKE p.pattern OR g.name ILIKE p.pattern OR s.lyrics ILIKE p.pattern)
  )
  SELECT
    m.id, m.title, m.slug, m.cover_url, m.album, m.year,
    m.group_name, m.group_slug, m.match_field,
    CASE WHEN m.match_field = 'lyrics' THEN (
      SELECT btrim(line)
      FROM regexp_split_to_table(m.lyrics, E'\n') AS line
      WHERE line ILIKE m.pattern
      LIMIT 1
    ) END AS snippet
  FROM matches m
  ORDER BY m.rank, m.title
  LIMIT LEAST(GREATEST(max_results, 1), 50);
$$;

GRANT EXECUTE ON FUNCTION search_songs(TEXT, INT) TO anon, authenticated;
