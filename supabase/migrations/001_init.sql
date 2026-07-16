-- ============================================
-- E-Qosidah — Migration 001: Database Schema
-- ============================================

-- 1. HELPER FUNCTION: update_updated_at_column()
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- 2. EXTENSIONS
-- ============================================

CREATE EXTENSION IF NOT EXISTS pg_trgm;


-- 3. TABLE: groups
-- ============================================

CREATE TABLE groups (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(255) NOT NULL,
  slug        VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  image_url   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_groups_slug ON groups (slug);
CREATE INDEX idx_groups_name_trgm ON groups USING GIN (name gin_trgm_ops);

CREATE TRIGGER update_groups_updated_at
  BEFORE UPDATE ON groups
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();


-- 4. TABLE: songs
-- ============================================

CREATE TABLE songs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id    UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  title       VARCHAR(255) NOT NULL,
  slug        VARCHAR(255) NOT NULL UNIQUE,
  lyrics      TEXT,
  album       VARCHAR(255),
  year        INTEGER,
  play_count  INTEGER NOT NULL DEFAULT 0,
  cover_url   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_songs_slug ON songs (slug);
CREATE INDEX idx_songs_group_id ON songs (group_id);
CREATE INDEX idx_songs_title_trgm ON songs USING GIN (title gin_trgm_ops);
CREATE INDEX idx_songs_lyrics_trgm ON songs USING GIN (lyrics gin_trgm_ops);

CREATE TRIGGER update_songs_updated_at
  BEFORE UPDATE ON songs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();


-- 5. TABLE: admins
-- ============================================

CREATE TABLE admins (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email      VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_admins_email ON admins (email);


-- 6. SEED DATA
-- ============================================

INSERT INTO groups (name, slug, description) VALUES
  ('Nasida Ria', 'nasida-ria', 'Group qosidah asal Semarang yang sudah eksis sejak era 1980-an. Dikenal dengan irama khas rebana dan lirik spiritual yang mendalam.'),
  ('Ainur Raudhotul Quran', 'ainur-raudhotul-quran', 'Grup rebana modern asal Jepara dengan ciri khas vokal anak-anak yang ceria dan syair religi penuh makna.'),
  ('Sabyan Gambus', 'sabyan-gambus', 'Grup musik gambus asal Jakarta yang populer dengan lagu-lagu religi bernuansa Timur Tengah.');

INSERT INTO songs (group_id, title, slug, lyrics, album, year) VALUES
  (
    (SELECT id FROM groups WHERE slug = 'nasida-ria'),
    'Deen Assalam',
    'deen-assalam',
    'بسم الله الرحمن الرحيم

Deen Assalam, Deen Assalam
Agama Islam agama salam
Deen Assalam, Deen Assalam
Agama Islam agama salam

Islam agama yang penuh kedamaian
Mengajarkan cinta dan kasih sayang
Untuk seluruh alam semesta
Rahmatan lil alamin adanya

Deen Assalam, Deen Assalam
Agama Islam agama salam
Deen Assalam, Deen Assalam
Agama Islam agama salam

Janganlah engkau berputus asa
Rahmat Allah sangatlah luas
Bertobatlah kepada-Nya
Allah Maha Pengampun lagi Maha Penyayang

Deen Assalam, Deen Assalam
Agama Islam agama salam
Deen Assalam, Deen Assalam
Agama Islam agama salam

Ya Allah ya Rahman ya Rahim
Ampunilah dosa-dosa kami
Bimbinglah kami ke jalan-Mu
Jalan yang lurus lagi diridhoi',
    'Album Deen Assalam',
    2020
  ),
  (
    (SELECT id FROM groups WHERE slug = 'ainur-raudhotul-quran'),
    'Perdamaian',
    'perdamaian',
    'Assalamu alaikum, wahai sahabat
Semoga damai selalu menyertai
Mari kita jalin persaudaraan
Tanpa ada kebencian dan permusuhan

Perdamaian, itulah indahnya
Islam mengajarkan kasih sayang sesama
Perdamaian, itulah mulianya
Hidup rukun penuh dengan berkah

Jangan biarkan perbedaan
Menjadi penghalang untuk bersaudara
Kita semua adalah sama
Di hadapan Allah Yang Maha Esa

Perdamaian, itulah indahnya
Islam mengajarkan kasih sayang sesama
Perdamaian, itulah mulianya
Hidup rukun penuh dengan berkah',
    'Album Perdamaian',
    2021
  );

INSERT INTO admins (email) VALUES
  ('admin@eqosidah.com');
