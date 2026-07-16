# Roadmap Backend — E-Qosidah V1

## Tahapan Pengerjaan

```
Phase 1 ─▶ Phase 2 ─▶ Phase 3 ─▶ Phase 4 ─▶ Phase 5
Setup      Database   Storage    Auth       Integrasi
```

---

## Phase 1: Setup Infrastruktur

**Estimasi: 1 hari**

### Step 1.1 — Buat Project Supabase

| Task | Detail |
|------|--------|
| Tujuan | Membuat project Supabase untuk backend |
| Action | Buka https://supabase.com → New Project |
| Konfigurasi | Nama: `e-qosidah`, Password Database: simpan aman, Region: Southeast Asia (Singapore) |
| Deliverable | Supabase project URL + anon key |
| Validasi | Bisa akses Supabase Dashboard |

### Step 1.2 — Setup Environment Variables Lokal

| Task | Detail |
|------|--------|
| Tujuan | Menyiapkan file env untuk frontend terhubung ke Supabase |
| Action | Buat `.env.local` di root project |
| Isi | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| Deliverable | File `.env.local` terisi |
| Validasi | `console.log(process.env.NEXT_PUBLIC_SUPABASE_URL)` tidak undefined |

### Step 1.3 — Install Dependencies

| Task | Detail |
|------|--------|
| Tujuan | Install package Supabase untuk Next.js |
| Action | `npm install @supabase/supabase-js @supabase/ssr` |
| Cek | Pastikan versi compatible dengan Next.js 15 |
| Deliverable | `package.json` terupdate |
| Validasi | `npm run build` tidak error |

### Step 1.4 — Setup Git Repository

| Task | Detail |
|------|--------|
| Tujuan | Version control backend migration files |
| Action | Buat folder `supabase/migrations/` |
| Deliverable | Folder `supabase/migrations/` di repo |
| Validasi | `git status` menunjukkan folder ter-track |

---

## Phase 2: Database Schema

**Estimasi: 2 hari**

### Step 2.1 — Migration: Helper Function

| Task | Detail |
|------|--------|
| File | `supabase/migrations/001_init.sql` — bagian helper |
| Isi | Function `update_updated_at_column()` |
| Action | Jalankan di Supabase SQL Editor |
| Deliverable | Function terdaftar di Database → Functions |
| Validasi | `SELECT update_updated_at_column()` tidak error |

### Step 2.2 — Migration: Enable Extensions

| Task | Detail |
|------|--------|
| File | `supabase/migrations/001_init.sql` — bagian extensions |
| Isi | `CREATE EXTENSION IF NOT EXISTS pg_trgm` |
| Action | Jalankan di Supabase SQL Editor |
| Deliverable | Extension `pg_trgm` aktif |
| Validasi | `SELECT * FROM pg_extension` muncul `pg_trgm` |

### Step 2.3 — Migration: Table `groups`

| Task | Detail |
|------|--------|
| File | `supabase/migrations/001_init.sql` — bagian groups |
| Isi | `CREATE TABLE groups (...)` + index + trigger |
| Action | Jalankan di Supabase SQL Editor |
| Deliverable | Table `groups` muncul di Table Editor |
| Validasi | Insert 1 row via SQL Editor, data tersimpan |
| Cek | `updated_at` otomatis terisi `now()` |
| Cek | Trigger `update_groups_updated_at` berfungsi saat UPDATE |

### Step 2.4 — Migration: Table `songs`

| Task | Detail |
|------|--------|
| File | `supabase/migrations/001_init.sql` — bagian songs |
| Isi | `CREATE TABLE songs (...)` + index + + trigger + FK ke groups |
| Action | Jalankan di Supabase SQL Editor |
| Deliverable | Table `songs` muncul |
| Validasi | Insert 1 row dengan `group_id` valid |
| Cek | FK constraint: insert dengan `group_id` random → error |
| Cek | `ON DELETE CASCADE`: hapus group → songs terhapus |

### Step 2.5 — Migration: Table `admins`

| Task | Detail |
|------|--------|
| File | `supabase/migrations/001_init.sql` — bagian admins |
| Isi | `CREATE TABLE admins (...)` + index |
| Action | Jalankan di Supabase SQL Editor |
| Deliverable | Table `admins` muncul |
| Validasi | Insert 1 row, cek unique constraint di email |

### Step 2.6 — Migration: Seed Data

| Task | Detail |
|------|--------|
| File | `supabase/migrations/001_init.sql` — bagian seed |
| Isi | INSERT 3 group + 2 song + 1 admin |
| Action | Jalankan di Supabase SQL Editor |
| Deliverable | Data awal masuk ke tabel |
| Validasi | `SELECT COUNT(*) FROM groups` → 3, `FROM songs` → 2 |

---

## Phase 3: Row Level Security

**Estimasi: 1 hari**

### Step 3.1 — Buat Function `check_admin()`

| Task | Detail |
|------|--------|
| File | `supabase/migrations/001_init.sql` — bagian RLS helper |
| Isi | `CREATE OR REPLACE FUNCTION check_admin()` |
| Action | Jalankan di Supabase SQL Editor |
| Deliverable | Function `check_admin()` terdaftar |
| Validasi | `SELECT check_admin()` → false (karena belum login) |

### Step 3.2 — Enable RLS & Buat Policies: `groups`

| Task | Detail |
|------|--------|
| Isi | `ALTER TABLE groups ENABLE ROW LEVEL SECURITY` |
| Isi | 4 policies: SELECT anon, INSERT/UPDATE/DELETE authenticated + check_admin |
| Action | Jalankan SQL |
| Validasi | `anon`: bisa SELECT → ✅, INSERT → ❌ |
| Validasi | Gunakan Supabase Dashboard → SQL Editor → role anon vs authenticated |

### Step 3.3 — Enable RLS & Buat Policies: `songs`

| Task | Detail |
|------|--------|
| Isi | Sama pattern dengan groups |
| Action | Jalankan SQL |
| Validasi | SELECT anon berhasil, INSERT anon gagal |

### Step 3.4 — Enable RLS & Buat Policies: `admins`

| Task | Detail |
|------|--------|
| Isi | `ALTER TABLE admins ENABLE ROW LEVEL SECURITY` |
| Isi | 3 policies: SELECT/INSERT/DELETE authenticated + check_admin |
| Action | Jalankan SQL |
| Validasi | SELECT anon gagal karena RLS tanpa policy |

### Step 3.5 — Test RLS End-to-End

| Task | Detail |
|------|--------|
| Tools | Supabase Dashboard → SQL Editor (role anon & authenticated) |
| Test cases | — SELECT groups/songs sebagai anon ✅ |
| | — INSERT groups sebagai anon ❌ |
| | — INSERT groups sebagai authenticated (email belum di admins) ❌ |
| | — INSERT groups sebagai authenticated (email di admins) ✅ |
| Deliverable | Semua policy berfungsi sesuai matrix |

**Matrix Validasi RLS:**

| Tabel | Action | anon | authenticated (non-admin) | authenticated (admin) |
|-------|--------|------|--------------------------|----------------------|
| groups | SELECT | ✅ | ✅ | ✅ |
| groups | INSERT | ❌ | ❌ | ✅ |
| groups | UPDATE | ❌ | ❌ | ✅ |
| groups | DELETE | ❌ | ❌ | ✅ |
| songs | SELECT | ✅ | ✅ | ✅ |
| songs | INSERT | ❌ | ❌ | ✅ |
| songs | UPDATE | ❌ | ❌ | ✅ |
| songs | DELETE | ❌ | ❌ | ✅ |
| admins | SELECT | ❌ | ✅ | ✅ |
| admins | INSERT | ❌ | ❌ | ✅ |
| admins | DELETE | ❌ | ❌ | ✅ |

---

## Phase 4: Storage & Function ✅

**Estimasi: 1 hari**

### Step 4.1 — Buat Storage Bucket: `group-images`

| Task | Detail |
|------|--------|
| Action | Supabase Dashboard → Storage → New Bucket |
| Konfigurasi | Nama: `group-images`, Public: ✅, File size: 2MB |
| Policy | SELECT public, INSERT/UPDATE/DELETE hanya authenticated + check_admin |
| Deliverable | Bucket siap |
| Validasi | Upload via Dashboard berhasil, akses public URL bisa |

### Step 4.2 — Buat Storage Bucket: `song-covers`

| Task | Detail |
|------|--------|
| Action | Same pattern |
| Konfigurasi | Nama: `song-covers`, Public: ✅, File size: 1MB |
| Policy | SELECT public, INSERT/UPDATE/DELETE hanya authenticated + check_admin |
| Deliverable | Bucket siap |
| Validasi | Upload + public access |

### Step 4.3 — Buat Function `increment_play_count()`

| Task | Detail |
|------|--------|
| Isi | `CREATE OR REPLACE FUNCTION increment_play_count(song_id uuid)` |
| Isi | `UPDATE songs SET play_count = play_count + 1 WHERE id = song_id` |
| Security | `SECURITY DEFINER` (bisa diakses anon via RPC) |
| Action | Jalankan di SQL Editor |
| Deliverable | Function terdaftar |
| Validasi | `SELECT increment_play_count('some-uuid')` tidak error |

### Step 4.4 — Test Storage + Function

| Task | Detail |
|------|--------|
| Storage | Upload file via Supabase JS SDK dari browser console |
| Storage | Verifikasi public URL bisa diakses tanpa auth |
| Function | Panggil `increment_play_count` via `supabase.rpc()` |
| Function | Cek `play_count` bertambah 1 |
| Deliverable | Storage & Function siap digunakan frontend |

---

## Phase 5: Supabase Client Integration ✅

**Estimasi: 1 hari**

### Step 5.1 — Buat Supabase Server Client

| Task | Detail |
|------|--------|
| File | `lib/supabase/server.ts` |
| Isi | `createServerClient` dengan cookie handling |
| Action | Tulis file + import `@supabase/ssr` |
| Validasi | Import tidak error, bisa dipanggil di server component |

### Step 5.2 — Buat Supabase Browser Client

| Task | Detail |
|------|--------|
| File | `lib/supabase/browser.ts` |
| Isi | `createBrowserClient` |
| Validasi | Import tidak error, bisa dipanggil di client component |

### Step 5.3 — Buat Supabase Proxy (Middleware)

| Task | Detail |
|------|--------|
| File | `src/proxy.ts` (Next.js 16: `middleware.ts` → `proxy.ts`) |
| Isi | `proxy()` untuk refresh token session |
| Validasi | Session cookie ter-refresh di setiap request |

### Step 5.4 — Setup Auth Admin ✅

| Task | Detail |
|------|--------|
| Action | Supabase Dashboard → Authentication → Settings |
| Konfigurasi | Disable "Confirm email" (V1, untuk development) |
| Action | Buat user admin via Supabase Authentication → Add User |
| Action | Insert email admin ke tabel `admins` via SQL |
| Deliverable | Admin bisa login |
| Validasi | Login via API / Next.js → session cookie ter-set |

### Step 5.5 — Test Auth Flow ✅

| Task | Detail |
|------|--------|
| Skenario | 1. Login dengan email + password → sukses |
| | 2. Akses `/admin` → boleh (session valid) |
| | 3. Logout → redirect ke login |
| | 4. Akses `/admin` tanpa session → redirect ke login |
| Deliverable | Auth flow lengkap berfungsi |

---

## Phase 6: Data Layer (Types & Queries) ✅

**Estimasi: 1 hari**

### Step 6.1 — Generate TypeScript Types

| Task | Detail |
|------|--------|
| File | `lib/types/database.ts` |
| Isi | Interface: `Group`, `Song`, `SongWithGroup`, `Admin`, `DashboardStats` |
| Opsional | Gunakan `supabase gen types typescript --linked` untuk auto-generate |
| Validasi | Type-check `npm run typecheck` tidak error |

### Step 6.2 — Buat Query Functions

| Task | Detail |
|------|--------|
| File | `lib/queries/groups.ts` |
| File | `lib/queries/songs.ts` |
| File | `lib/queries/stats.ts` |
| Isi | Fungsi reusable: `getAllGroups`, `getGroupBySlug`, `getLatestSongs`, `getPopularSongs`, `getSongBySlug`, `searchSongs`, `getDashboardStats` |
| Validasi | Setiap fungsi bisa dipanggil dan return data sesuai type |

### Step 6.3 — Buat Slug Utility

| Task | Detail |
|------|--------|
| File | `lib/utils/slug.ts` |
| Isi | `generateSlug(text: string): string` |
| Validasi | Input: "Deen Assalam!" → Output: "deen-assalam" |

### Step 6.4 — Buat Mutation Functions (Admin)

| Task | Detail |
|------|--------|
| File | `lib/mutations/groups.ts` |
| File | `lib/mutations/songs.ts` |
| Isi | `createGroup`, `updateGroup`, `deleteGroup`, `createSong`, `updateSong`, `deleteSong`, `uploadImage` |
| Pola | Gunakan server action pattern (`'use server'`) |
| Validasi | CRUD berfungsi melalui fungsi yang dipanggil dari form |

---

## Phase 7: Validasi & Error Handling ✅

**Estimasi: 0.5 hari**

### Step 7.1 — Buat Zod Schemas

| Task | Detail |
|------|--------|
| File | `lib/validations/song-schema.ts` |
| File | `lib/validations/group-schema.ts` |
| Isi | Schema validasi untuk form |
| Validasi | `songSchema.parse({...})` → valid/invalid sesuai aturan |

### Step 7.2 — Buat Error Handling Pattern

| Task | Detail |
|------|--------|
| File | `lib/utils/response.ts` |
| Isi | Type `SupabaseResponse<T>` dan helper `handleSupabaseError()` |
| Validasi | Pattern bisa dipakai di semua query function |

```
Selesai ✅ — Backend siap diintegrasikan dengan Frontend Phase 3
```

---

## Ringkasan Timeline

| Phase | Components | Estimasi |
|-------|-----------|----------|
| 1 | Setup Infrastruktur | 1 hari |
| 2 | Database Schema | 2 hari |
| 3 | Row Level Security | 1 hari |
| 4 | Storage & Function | 1 hari |
| 5 | Supabase Client Integration | 1 hari |
| 6 | Data Layer (Types & Queries) | 1 hari |
| 7 | Validasi & Error Handling | 0.5 hari |
| **Total** | | **7.5 hari** |

**Catatan:** Phase 1—5 bisa dikerjakan paralel dengan Frontend Phase 1 (Setup Frontend).  
Phase 6—7 harus selesai sebelum Frontend Phase 3 (Integrasi Data).
