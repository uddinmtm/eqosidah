# Backend Specification — E-Qosidah

## Arsitektur

Backend menggunakan **Supabase** sebagai BaaS (*Backend as a Service*) yang menyediakan:

- PostgreSQL Database
- REST API otomatis
- Authentication (admin only for V1)
- File Storage (cover lagu & foto grup)
- Row Level Security (RLS)

Tidak diperlukan backend API terpisah pada V1. Semua operasi CRUD memanfaatkan Supabase client SDK dari Next.js.

---

## 1. Database Schema

### 1.1 Table: `groups`

Menyimpan data grup/qosidah.

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `id` | `uuid` | `PK DEFAULT gen_random_uuid()` | Primary key |
| `name` | `varchar(255)` | `NOT NULL` | Nama grup |
| `slug` | `varchar(255)` | `NOT NULL UNIQUE` | URL slug |
| `description` | `text` | | Deskripsi grup |
| `image_url` | `text` | | URL foto grup (dari Supabase Storage) |
| `created_at` | `timestamptz` | `DEFAULT now()` | Waktu dibuat |
| `updated_at` | `timestamptz` | `DEFAULT now()` | Waktu diperbarui |

**Indexes:**

```sql
CREATE UNIQUE INDEX idx_groups_slug ON groups (slug);
CREATE INDEX idx_groups_name ON groups USING gin (name gin_trgm_ops);
```

**Trigger: auto-update `updated_at`**

```sql
CREATE TRIGGER update_groups_updated_at
  BEFORE UPDATE ON groups
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

---

### 1.2 Table: `songs`

Menyimpan data lagu/lirik.

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `id` | `uuid` | `PK DEFAULT gen_random_uuid()` | Primary key |
| `group_id` | `uuid` | `NOT NULL REFERENCES groups(id) ON DELETE CASCADE` | Relasi ke grup |
| `title` | `varchar(255)` | `NOT NULL` | Judul lagu |
| `slug` | `varchar(255)` | `NOT NULL UNIQUE` | URL slug |
| `lyrics` | `text` | `NOT NULL` | Isi lirik lengkap |
| `album` | `varchar(255)` | | Nama album |
| `year` | `integer` | | Tahun rilis |
| `cover_url` | `text` | | URL cover lagu (dari Supabase Storage) |
| `play_count` | `integer` | `DEFAULT 0` | Counter dilihat (untuk popularitas) |
| `created_at` | `timestamptz` | `DEFAULT now()` | Waktu dibuat |
| `updated_at` | `timestamptz` | `DEFAULT now()` | Waktu diperbarui |

**Indexes:**

```sql
CREATE UNIQUE INDEX idx_songs_slug ON songs (slug);
CREATE INDEX idx_songs_group_id ON songs (group_id);
CREATE INDEX idx_songs_title ON songs USING gin (title gin_trg_mops);
CREATE INDEX idx_songs_lyrics ON songs USING gin (lyrics gin_trgm_ops);
CREATE INDEX idx_songs_created_at ON songs (created_at DESC);
CREATE INDEX idx_songs_play_count ON songs (play_count DESC);
```

**Trigger: auto-update `updated_at`**

```sql
CREATE TRIGGER update_songs_updated_at
  BEFORE UPDATE ON songs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

---

### 1.3 Table: `admins`

Menyimpan daftar admin yang diizinkan mengakses dashboard.

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `id` | `uuid` | `PK DEFAULT gen_random_uuid()` | Primary key |
| `email` | `varchar(255)` | `NOT NULL UNIQUE` | Email admin (harus terdaftar di Supabase Auth) |
| `created_at` | `timestamptz` | `DEFAULT now()` | Waktu dibuat |

**Index:**

```sql
CREATE UNIQUE INDEX idx_admins_email ON admins (email);
```

---

### 1.4 Helper Function: `update_updated_at_column()`

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

### 1.5 Entity Relationship Diagram (Text)

```
groups
  │
  │ (1)──────────(N)
  │
  ▼
songs
  │
  │ (1)──────────(1)
  │
  ▼
admins  (tidak ada relasi langsung, hanya lookup by email)
```

---

## 2. Row Level Security (RLS)

Semua tabel diaktifkan RLS. Kebijakan dibagi berdasarkan peran:

### 2.1 Policy: `groups`

| Action | Role | Policy | Description |
|--------|------|--------|-------------|
| `SELECT` | `anon` | `TRUE` | Semua orang bisa lihat grup |
| `INSERT` | `authenticated` | `check_admin()` | Hanya admin |
| `UPDATE` | `authenticated` | `check_admin()` | Hanya admin |
| `DELETE` | `authenticated` | `check_admin()` | Hanya admin |

### 2.2 Policy: `songs`

| Action | Role | Policy | Description |
|--------|------|--------|-------------|
| `SELECT` | `anon` | `TRUE` | Semua orang bisa lihat lagu |
| `INSERT` | `authenticated` | `check_admin()` | Hanya admin |
| `UPDATE` | `authenticated` | `check_admin()` | Hanya admin |
| `DELETE` | `authenticated` | `check_admin()` | Hanya admin |

### 2.3 Policy: `admins`

| Action | Role | Policy | Description |
|--------|------|--------|-------------|
| `SELECT` | `authenticated` | `check_admin()` | Hanya admin bisa lihat daftar admin |
| `INSERT` | `authenticated` | `check_admin()` | Hanya admin (super admin pertama) |
| `DELETE` | `authenticated` | `check_admin()` | Hanya admin |

### 2.4 Helper Function: `check_admin()`

```sql
CREATE OR REPLACE FUNCTION check_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admins WHERE email = auth.email()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

> **Catatan:** Admin pertama harus dimasukkan manual melalui Supabase SQL Editor atau Dashboard.

---

## 3. Storage

### 3.1 Buckets

| Bucket | Visibility | Max Size | Allowed MIME Types | Description |
|--------|-----------|----------|-------------------|-------------|
| `group-images` | Public | 2 MB | `image/webp, image/jpeg, image/png` | Foto grup |
| `song-covers` | Public | 1 MB | `image/webp, image/jpeg, image/png` | Cover lagu |

### 3.2 Storage RLS Policies

**Bucket: `group-images`**

| Action | Role | Policy |
|--------|------|--------|
| `SELECT` | `anon` | `TRUE` |
| `INSERT` | `authenticated` | `check_admin()` |
| `UPDATE` | `authenticated` | `check_admin()` |
| `DELETE` | `authenticated` | `check_admin()` |

**Bucket: `song-covers`**

| Action | Role | Policy |
|--------|------|--------|
| `SELECT` | `anon` | `TRUE` |
| `INSERT` | `authenticated` | `check_admin()` |
| `UPDATE` | `authenticated` | `check_admin()` |
| `DELETE` | `authenticated` | `check_admin()` |

### 3.3 Path Convention

```
group-images/{groupId}/{filename}
song-covers/{songId}/{filename}
```

Format file: `webp` (direkomendasikan), dengan fallback `jpeg` atau `png`.

---

## 4. Authentication

### 4.1 Flow

1. Admin mendaftar via Supabase Auth (email + password)
2. Email admin harus dimasukkan ke tabel `admins` terlebih dahulu melalui SQL Editor
3. Setelah login, Supabase session disimpan di cookie (via `@supabase/ssr`)
4. Middleware Next.js memeriksa session untuk rute `/admin/*`
5. `check_admin()` memvalidasi email ada di tabel `admins`

### 4.2 Auth Provider (V1)

- **Email + Password** (default Supabase)
- Belum menggunakan OAuth (Google, GitHub) — dapat ditambahkan di V2

### 4.3 Session Handling

Menggunakan `@supabase/ssr` untuk Next.js App Router:

- **Cookie-based session** (server-side)
- Middleware di `middleware.ts` untuk proteksi rute admin
- `supabase-server.ts` — client untuk server component & server actions
- `supabase-browser.ts` — client untuk client component

---

## 5. API Design

Tidak membuat REST API kustom di V1. Semua data diakses via **Supabase JavaScript SDK** (`@supabase/supabase-js`) yang menghasilkan query ke Supabase REST API.

### 5.1 Query Patterns

```typescript
// Contoh: Ambil semua grup
const { data: groups } = await supabase
  .from('groups')
  .select('*')
  .order('name');

// Contoh: Ambil lagu dengan grup
const { data: song } = await supabase
  .from('songs')
  .select('*, groups(*)')
  .eq('slug', slug)
  .single();

// Contoh: Cari lagu berdasarkan judul
const { data: results } = await supabase
  .from('songs')
  .select('id, title, slug, groups(name)')
  .textSearch('title', searchQuery)
  .limit(20);

// Contoh: Lagu terbaru
const { data: latest } = await supabase
  .from('songs')
  .select('id, title, slug, created_at, groups(name)')
  .order('created_at', { ascending: false })
  .limit(10);

// Contoh: Lagu populer
const { data: popular } = await supabase
  .from('songs')
  .select('id, title, slug, play_count, groups(name)')
  .order('play_count', { ascending: false })
  .limit(10);
```

### 5.2 Increment Play Count

Untuk menghindari abuse, play count diincrement via server action atau route handler:

```sql
-- Fungsi PostgreSQL untuk increment
CREATE OR REPLACE FUNCTION increment_play_count(song_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE songs SET play_count = play_count + 1 WHERE id = song_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

Dipanggil dari client:

```typescript
await supabase.rpc('increment_play_count', { song_id: id });
```

---

## 6. Data Validation

### 6.1 Slug Generation

Slug dibuat otomatis dari `name` (groups) atau `title` (songs) menggunakan fungsi:

```typescript
function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}
```

### 6.2 Validation Rules (Server-Side)

**Groups:**

| Field | Rule |
|-------|------|
| `name` | Required, max 255 chars |
| `slug` | Auto-generated, unique |
| `description` | Optional, max 5000 chars |
| `image_url` | Optional, valid URL |

**Songs:**

| Field | Rule |
|-------|------|
| `group_id` | Required, must exist in groups |
| `title` | Required, max 255 chars |
| `slug` | Auto-generated, unique |
| `lyrics` | Required |
| `album` | Optional, max 255 chars |
| `year` | Optional, integer 1900–2030 |
| `cover_url` | Optional, valid URL |

### 6.3 Image Optimization

Semua gambar harus dikonversi ke format **WebP** sebelum diupload untuk menghemat bandwidth. Ukuran:

- **Foto grup:** Maks 512×512 px
- **Cover lagu:** Maks 400×400 px

---

## 7. Full Migration SQL

File master: `supabase/migrations/001_init.sql`

```sql
-- ============================================================
-- E-Qosidah — Initial Migration
-- ============================================================

-- 1. Helper: auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 2. Enable extensions
CREATE EXTENSION IF NOT EXISTS pg_trgm;  -- untuk full-text search dengan trigram

-- 3. Table: groups
CREATE TABLE groups (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        varchar(255) NOT NULL,
  slug        varchar(255) NOT NULL UNIQUE,
  description text,
  image_url   text,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

CREATE UNIQUE INDEX idx_groups_slug ON groups (slug);
CREATE INDEX idx_groups_name ON groups USING gin (name gin_trgm_ops);

CREATE TRIGGER update_groups_updated_at
  BEFORE UPDATE ON groups
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 4. Table: songs
CREATE TABLE songs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id    uuid NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  title       varchar(255) NOT NULL,
  slug        varchar(255) NOT NULL UNIQUE,
  lyrics      text NOT NULL,
  album       varchar(255),
  year        integer CHECK (year >= 1900 AND year <= 2030),
  cover_url   text,
  play_count  integer DEFAULT 0,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

CREATE UNIQUE INDEX idx_songs_slug ON songs (slug);
CREATE INDEX idx_songs_group_id ON songs (group_id);
CREATE INDEX idx_songs_title ON songs USING gin (title gin_trgm_ops);
CREATE INDEX idx_songs_lyrics ON songs USING gin (lyrics gin_trgm_ops);
CREATE INDEX idx_songs_created_at ON songs (created_at DESC);
CREATE INDEX idx_songs_play_count ON songs (play_count DESC);

CREATE TRIGGER update_songs_updated_at
  BEFORE UPDATE ON songs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 5. Table: admins
CREATE TABLE admins (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email      varchar(255) NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now()
);

CREATE UNIQUE INDEX idx_admins_email ON admins (email);

-- 6. RLS helper
CREATE OR REPLACE FUNCTION check_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admins WHERE email = auth.email()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Enable RLS
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE songs  ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- 8. RLS Policies — groups
CREATE POLICY "groups_select_anon" ON groups FOR SELECT TO anon USING (true);
CREATE POLICY "groups_insert_admin" ON groups FOR INSERT TO authenticated WITH CHECK (check_admin());
CREATE POLICY "groups_update_admin" ON groups FOR UPDATE TO authenticated USING (check_admin());
CREATE POLICY "groups_delete_admin" ON groups FOR DELETE TO authenticated USING (check_admin());

-- 9. RLS Policies — songs
CREATE POLICY "songs_select_anon" ON songs FOR SELECT TO anon USING (true);
CREATE POLICY "songs_insert_admin" ON songs FOR INSERT TO authenticated WITH CHECK (check_admin());
CREATE POLICY "songs_update_admin" ON songs FOR UPDATE TO authenticated USING (check_admin());
CREATE POLICY "songs_delete_admin" ON songs FOR DELETE TO authenticated USING (check_admin());

-- 10. RLS Policies — admins
CREATE POLICY "admins_select_admin" ON admins FOR SELECT TO authenticated USING (check_admin());
CREATE POLICY "admins_insert_admin" ON admins FOR INSERT TO authenticated WITH CHECK (check_admin());
CREATE POLICY "admins_delete_admin" ON admins FOR DELETE TO authenticated USING (check_admin());

-- 11. Function: increment play count
CREATE OR REPLACE FUNCTION increment_play_count(song_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE songs SET play_count = play_count + 1 WHERE id = song_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 12. Storage buckets (dibuat via Supabase Dashboard / Management API)
-- Bucket: group-images (public)
-- Bucket: song-covers (public)
```

---

## 8. Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Optional: Service role key (hanya untuk server-side, jangan pernah di-expose ke client)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Site URL (untuk redirect dan SEO)
NEXT_PUBLIC_SITE_URL=https://e-qosidah.vercel.app
```

---

## 9. Supabase Client Setup

### 9.1 Server Client (`lib/supabase/server.ts`)

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )
}
```

### 9.2 Browser Client (`lib/supabase/browser.ts`)

```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

---

## 10. Middleware (`middleware.ts`)

Middleware melindungi rute `/admin/*` dan me-refresh session.

```typescript
import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
}
```

---

## 11. Seed Data

Contoh data awal untuk development:

```sql
-- Admin
INSERT INTO admins (email) VALUES ('admin@e-qosidah.com');

-- Groups
INSERT INTO groups (name, slug, description) VALUES
  ('Nasida Ria', 'nasida-ria', 'Group qosidah asal Semarang, Jawa Tengah'),
  ('El-Haq', 'el-haq', 'Group qosidah asal Pati, Jawa Tengah'),
  ('Ainul Mardliyah', 'ainul-mardliyah', 'Group qosidah asal Rembang, Jawa Tengah');

-- Songs
INSERT INTO songs (group_id, title, slug, lyrics, album, year)
VALUES
  (
    (SELECT id FROM groups WHERE slug = 'nasida-ria'),
    'Deen Assalam',
    'deen-assalam',
    'Deen assalam... (lirik lengkap)',
    'Deen Assalam',
    2019
  ),
  (
    (SELECT id FROM groups WHERE slug = 'nasida-ria'),
    'Perdamaian',
    'perdamaian',
    'Damai di hati... (lirik lengkap)',
    'Perdamaian',
    2020
  );
```

---

## 12. Monitoring & Logging (V1)

- **Supabase Dashboard** untuk monitoring database (query performance, active connections)
- **Vercel Dashboard** untuk monitoring frontend (serverless function logs, errors)
- Tidak menggunakan alat monitoring tambahan pada V1

---

## 13. Backup Strategy

- **Supabase Point-in-Time Recovery (PITR):** Tersedia di paket Pro (jika diperlukan)
- **V1:** Backup manual via Supabase Dashboard → Database → Backup → Download
- **Frekuensi:** Setiap kali selesai migrasi/perubahan skema

---

## 14. Development Workflow

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  Local Dev  │────▶│   Supabase   │────▶│   Vercel    │
│  (Next.js)  │     │  (Staging)   │     │ (Production)│
└─────────────┘     └──────────────┘     └─────────────┘
       │                    │                    │
       │                    │                    │
       ▼                    ▼                    ▼
┌─────────────────────────────────────────────────────┐
│                   GitHub Repository                  │
│          (branch: main, staging, feature/*)          │
└─────────────────────────────────────────────────────┘
```

### 14.1 Branch Strategy

| Branch | Environment | Database |
|--------|------------|----------|
| `main` | Production | Supabase Production |
| `staging` | Preview (Vercel) | Supabase Staging |
| `feature/*` | Local | Supabase Local / Remote |

### 14.2 Local Development

Menggunakan Supabase CLI untuk menjalankan database lokal:

```bash
supabase init
supabase start
supabase db push
supabase seed
```

---

## 15. Error Handling Pattern

Untuk operasi CRUD dari client, gunakan pattern:

```typescript
type SupabaseResponse<T> = {
  data: T | null
  error: string | null
}

async function getSongs(): Promise<SupabaseResponse<Song[]>> {
  const { data, error } = await supabase
    .from('songs')
    .select('*, groups(name)')
    .order('created_at', { ascending: false })

  if (error) {
    return { data: null, error: error.message }
  }

  return { data, error: null }
}
```

---

## 16. Performance Considerations

1. **Index** pada kolom yang sering di-query: `slug`, `name`, `title`, `group_id`, `created_at`, `play_count`
2. **Full-text search** menggunakan ekstensi `pg_trgm` dengan GIN index
3. **Pagination** menggunakan `.range()` dari Supabase untuk daftar lagu
4. **Image optimization** dengan format WebP dan ukuran yang sesuai
5. **Caching** di level Next.js (ISR atau full static generation) untuk halaman publik
6. **Avoid N+1 queries** — gunakan `select('*, groups(*)')` untuk join
