-- ============================================
-- E-Qosidah — Migration 005: Arabic-aware search
-- Lyrics are mostly Arabic and usually fully vocalised, while users type
-- without harakat. normalize_arabic() strips diacritics/tatweel and folds
-- letter variants so "محمد" matches "مُحَمَّدٍ" and "اللة" matches "اللهِ".
-- ============================================

CREATE OR REPLACE FUNCTION normalize_arabic(t TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
AS $$
  SELECT translate(
    -- harakat, Quranic annotation marks, superscript alef, tatweel
    regexp_replace(t, '[ؐ-ًؚ-ٰٟۖ-ۭـ]', '', 'g'),
    'أإآٱىة',
    'اااايه'
  )
$$;

-- Expression indexes so ILIKE on the normalised text can use pg_trgm.
CREATE INDEX idx_songs_title_norm_trgm  ON songs  USING GIN (normalize_arabic(title)  gin_trgm_ops);
CREATE INDEX idx_songs_lyrics_norm_trgm ON songs  USING GIN (normalize_arabic(lyrics) gin_trgm_ops);
CREATE INDEX idx_groups_name_norm_trgm  ON groups USING GIN (normalize_arabic(name)   gin_trgm_ops);

-- Shared: normalised, LIKE-escaped query text (no surrounding %).
CREATE OR REPLACE FUNCTION search_term(q TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
AS $$
  SELECT replace(replace(replace(normalize_arabic(btrim(q)), '\', '\\'), '%', '\%'), '_', '\_')
$$;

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
    SELECT '%' || search_term(q) || '%' AS pattern,
           search_term(q) || '%'        AS prefix
  ),
  matches AS (
    SELECT
      s.id, s.title, s.slug, s.cover_url, s.album, s.year,
      g.name AS group_name, g.slug AS group_slug,
      CASE
        WHEN normalize_arabic(s.title) ILIKE p.pattern THEN 'title'
        WHEN normalize_arabic(g.name)  ILIKE p.pattern THEN 'group'
        ELSE 'lyrics'
      END AS match_field,
      CASE
        WHEN normalize_arabic(s.title) ILIKE p.prefix  THEN 0
        WHEN normalize_arabic(s.title) ILIKE p.pattern THEN 1
        WHEN normalize_arabic(g.name)  ILIKE p.pattern THEN 2
        ELSE 3
      END AS rank,
      p.pattern,
      s.lyrics
    FROM songs s
    JOIN groups g ON g.id = s.group_id
    CROSS JOIN params p
    WHERE length(btrim(q)) >= 2
      AND (
        normalize_arabic(s.title)  ILIKE p.pattern OR
        normalize_arabic(g.name)   ILIKE p.pattern OR
        normalize_arabic(s.lyrics) ILIKE p.pattern
      )
  )
  SELECT
    m.id, m.title, m.slug, m.cover_url, m.album, m.year,
    m.group_name, m.group_slug, m.match_field,
    CASE WHEN m.match_field = 'lyrics' THEN (
      SELECT btrim(line)
      FROM regexp_split_to_table(m.lyrics, E'\n') AS line
      WHERE normalize_arabic(line) ILIKE m.pattern
      LIMIT 1
    ) END AS snippet
  FROM matches m
  ORDER BY m.rank, m.title
  LIMIT LEAST(GREATEST(max_results, 1), 50);
$$;

CREATE OR REPLACE FUNCTION search_groups(q TEXT, max_results INT DEFAULT 5)
RETURNS SETOF groups
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT *
  FROM groups
  WHERE length(btrim(q)) >= 2
    AND normalize_arabic(name) ILIKE '%' || search_term(q) || '%'
  ORDER BY name
  LIMIT LEAST(GREATEST(max_results, 1), 20);
$$;

GRANT EXECUTE ON FUNCTION normalize_arabic(TEXT), search_term(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION search_songs(TEXT, INT), search_groups(TEXT, INT) TO anon, authenticated;
