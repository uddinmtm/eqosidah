# Roadmap Frontend — E-Qosidah V1

## Tahapan Pengerjaan

```
Phase 1 ─▶ Phase 2 ─▶ Phase 3 ─▶ Phase 4 ─▶ Phase 5 ─▶ Phase 6
Setup      Design      Shared     Public     Admin      SEO &
Init       System     Comp.      Pages      Pages      Deploy
```

---

## Phase 1: Setup & Initialization

**Estimasi: 1 hari**

### Step 1.1 — Inisialisasi Next.js

| Task | Detail |
|------|--------|
| Action | `npx create-next-app@latest e-qosidah` |
| Opsi | TypeScript: ✅, ESLint: ✅, Tailwind CSS: ✅, App Router: ✅, Import alias: `@/*` |
| Deliverable | Project Next.js siap |
| Validasi | `npm run dev` → buka `http://localhost:3000` |

### Step 1.2 — Install Dependencies

| Task | Detail |
|------|--------|
| Action | Install semua package yang dibutuhkan |
| Packages | `npm install lucide-react clsx tailwind-merge zod react-hook-form @hookform/resolvers` |
| | `npm install @supabase/supabase-js @supabase/ssr` |
| | `npm install next@latest` (pastikan versi 15) |
| Deliverable | `package.json` terisi semua dependencies |

### Step 1.3 — Setup Tailwind CSS v4

| Task | Detail |
|------|--------|
| File | `src/app/globals.css` |
| Isi | Import Tailwind v4: `@import "tailwindcss"` |
| | Tambahkan `@theme` block dengan color palette: hijau primary, emas accent |
| | Tambahkan font family Inter |
| Validasi | `tailwindcss` tidak error, `@theme` dikenali |

### Step 1.4 — Setup Root Layout & Font

| Task | Detail |
|------|--------|
| File | `src/app/layout.tsx` |
| Isi | Load Inter dari `next/font/google` |
| | Set `metadata` global (title template, description) |
| | Import `globals.css` |
| | Tambahkan `cn()` utility |
| Deliverable | Halaman dengan font Inter dan style global |

### Step 1.5 — Setup Alias & Utility Functions

| Files | Detail |
|-------|--------|
| `src/lib/utils/cn.ts` | `import { clsx } from 'clsx'; import { twMerge } from 'tailwind-merge'; export function cn(...inputs) { return twMerge(clsx(inputs)) }` |
| `src/lib/utils/slug.ts` | Fungsi `generateSlug` |
| `src/lib/utils/format.ts` | Fungsi format tanggal, truncate text |
| Validasi | Import `cn()` di komponen, class tergabung dengan benar |

### Step 1.6 — Setup Folder Structure

| Task | Detail |
|------|--------|
| Action | Buat folder structure sesuai spec: `src/app/(public)/`, `src/components/ui/`, `src/components/layout/`, `src/components/shared/`, `src/components/forms/`, `src/lib/supabase/`, `src/lib/validations/`, `src/lib/types/`, `src/hooks/` |
| Deliverable | Seluruh folder siap diisi |

---

## Phase 2: Design System & shadcn/ui

**Estimasi: 1 hari**

### Step 2.1 — Init shadcn/ui

| Task | Detail |
|------|--------|
| Action | `npx shadcn@latest init` |
| Opsi | Style: New York, Base color: Zinc, CSS variables: ✅ |
| | Pastikan path komponen mengarah ke `src/components/ui` |
| Deliverable | `components.json`, `src/lib/utils.ts` (cn) terbuat |

### Step 2.2 — Add shadcn/ui Components

| Task | Detail |
|------|--------|
| Action | Tambah komponen satu per satu sesuai kebutuhan |
| Run | `npx shadcn@latest add button card input textarea select dialog command dropdown-menu table badge avatar toast skeleton breadcrumb sheet form` |
| Catatan | `command` → butuh `cmdk`, ikut terinstall otomatis |
| | `form` → butuh `react-hook-form` + `zod`, ikut terinstall otomatis |
| Deliverable | Semua komponen UI siap pakai di `src/components/ui/` |
| Validasi | Import `Button` di page → render tidak error |

### Step 2.3 — Buat Color Tokens di Tailwind

| Task | Detail |
|------|--------|
| File | `src/app/globals.css` |
| Isi | Tambahkan `@theme` block dengan color palette |
| | Override `--primary` CSS vars dengan warna hijau |
| Validasi | `bg-primary` menghasilkan warna hijau |

### Step 2.4 — Buat Layout Components: PublicNavbar

| Task | Detail |
|------|--------|
| File | `src/components/layout/public-navbar.tsx` |
| Isi | Navbar sticky dengan logo "E-Qosidah" + icon music |
| | NavLinks: Lagu (`/lagu`), Grup (`/grup`) |
| | Search trigger icon (event handler: buka command palette) |
| | Mobile: hamburger button → Sheet dari shadcn |
| | Backdrop blur saat sticky |
| Validasi | Navbar muncul di semua halaman public, mobile hamburger berfungsi |

### Step 2.5 — Buat Layout Components: PublicFooter

| Task | Detail |
|------|--------|
| File | `src/components/layout/public-footer.tsx` |
| Isi | Logo + nav links + copyright "E-Qosidah 2025" |
| | Warna muted, centered di mobile |
| Validasi | Footer muncul di semua halaman public |

### Step 2.6 — Buat Public Layout

| Task | Detail |
|------|--------|
| File | `src/app/(public)/layout.tsx` |
| Isi | PublicNavbar + `{children}` + PublicFooter |
| | Min height: `min-h-screen` dengan footer di bawah |
| Validasi | Buka `/` → navbar + footer muncul |

### Step 2.7 — Buat Admin Layout Components

| Task | Detail |
|------|--------|
| Files | `src/components/layout/admin-sidebar.tsx` |
| | `src/components/layout/admin-header.tsx` |
| Isi | Sidebar: icon nav (Dashboard, Lagu, Grup) + Logout |
| | Header: page title + email admin |
| Validasi | Sidebar collapse/expand berfungsi |

### Step 2.8 — Buat Admin Layout

| Task | Detail |
|------|--------|
| File | `src/app/admin/layout.tsx` |
| Isi | AdminSidebar + AdminHeader + `{children}` |
| | Protected: redirect ke `/admin/login` jika tidak ada session |
| Validasi | Akses `/admin` tanpa session → redirect |

---

## Phase 3: Shared Components

**Estimasi: 1.5 hari**

### Step 3.1 — Buat SongCard

| Task | Detail |
|------|--------|
| File | `src/components/shared/song-card.tsx` |
| Isi | Card dengan cover image (Next/Image, aspect 3:4) |
| | Default cover: gradient hijau-emas + music icon |
| | Title (`line-clamp-1`), GroupName, Excerpt (`line-clamp-2`) |
| | Hover: shadow-md transition |
| | Seluruh card clickable (Link ke `/lagu/[slug]`) |
| Validasi | Render card dengan data dummy |

### Step 3.2 — Buat GroupCard

| Task | Detail |
|------|--------|
| File | `src/components/shared/group-card.tsx` |
| Isi | Avatar/image rounded-full 80px |
| | Default image: avatar placeholder |
| | Name + SongCount |
| | Click → `/grup/[slug]` |
| Validasi | Render dengan data dummy |

### Step 3.3 — Buat LyricsDisplay

| Task | Detail |
|------|--------|
| File | `src/components/shared/lyrics-display.tsx` |
| Isi | Split lirik by `\n`, render tiap baris sebagai `<p>` |
| | Deteksi aksara Arab → `dir="rtl"`, font Arabic |
| | Line-height `leading-relaxed`, ukuran `text-base md:text-lg` |
| Validasi | Lirik dengan baris baru tampil rapi, arabic RTL berfungsi |

### Step 3.4 — Buat StatCard

| Task | Detail |
|------|--------|
| File | `src/components/shared/stat-card.tsx` |
| Props | `icon: LucideIcon`, `value: number`, `label: string` |
| Isi | Card center dengan icon + angka besar + label |
| Validasi | Tampil di homepage |

### Step 3.5 — Buat EmptyState

| Task | Detail |
|------|--------|
| File | `src/components/shared/empty-state.tsx` |
| Props | `icon`, `title`, `description`, `action?` |
| Isi | Centered, muted colors, icon 48px, optional CTA button |
| Validasi | Tampil saat search tidak ada hasil |

### Step 3.6 — Buat ErrorState

| Task | Detail |
|------|--------|
| File | `src/components/shared/error-state.tsx` |
| Props | `title?`, `description?`, `retry?` |
| Isi | Sama pattern EmptyState, beda icon (AlertCircle) |
| Validasi | Tampil saat error.tsx aktif |

### Step 3.7 — Buat LoadingSkeleton

| Task | Detail |
|------|--------|
| File | `src/components/shared/loading-skeleton.tsx` |
| Props | `type: 'card' | 'list' | 'detail' | 'table'`, `count?` |
| Isi | Skeleton dengan `animate-pulse` sesuai tipe |
| Validasi | Render skeleton untuk card grid (6 items) |

### Step 3.8 — Buat Pagination

| Task | Detail |
|------|--------|
| File | `src/components/shared/pagination.tsx` |
| Props | `currentPage`, `totalPages`, `basePath`, `searchParams?` |
| Isi | Navigasi halaman dengan Link, prev/next disabled di ujung |
| | Show: `[<] [1] [2] [3] ... [10] [>]` |
| Validasi | Klik halaman → navigasi URL berubah |

### Step 3.9 — Buat Supabase Client Files

| Task | Detail |
|------|--------|
| Files | `src/lib/supabase/server.ts` |
| | `src/lib/supabase/browser.ts` |
| | `src/lib/supabase/middleware.ts` |
| Isi | Sesuai spec backend (createServerClient, createBrowserClient, updateSession) |
| Validasi | Panggil `createClient()` dari server component → tidak error |

### Step 3.10 — Buat TypeScript Types

| Task | Detail |
|------|--------|
| File | `src/lib/types/database.ts` |
| Isi | Interface `Group`, `Song`, `SongWithGroup`, `DashboardStats` |
| Validasi | `npm run typecheck` tidak error |

### Step 3.11 — Buat Hooks

| Task | Detail |
|------|--------|
| Files | `src/hooks/use-debounce.ts` |
| | `src/hooks/use-media-query.ts` |
| Isi | `useDebounce(value, delay)` → return debounced value |
| | `useMediaQuery(query)` → return boolean match |
| Validasi | `useDebounce("test", 300)` → delay 300ms |

---

## Phase 4: Public Pages

**Estimasi: 4 hari**

### Step 4.1 — Homepage: Hero & Stats

| Task | Detail |
|------|--------|
| File | `src/app/(public)/page.tsx` |
| Data | Fetch `totalSongs`, `totalGroups` dari Supabase (server component) |
| UI | Hero section: heading + subheading + search bar (input + CTA) |
| UI | Stats section: StatCard x 2 (total lagu, total grup) |
| Rendering | ISR, revalidate 60s |
| Validasi | Angka statistik muncul sesuai data di database |

### Step 4.2 — Homepage: Lagu Terbaru Section

| Task | Detail |
|------|--------|
| Data | Fetch 6 lagu terbaru dengan join groups (`.order('created_at', { ascending: false }).limit(6)`) |
| UI | Section header "Lagu Terbaru" + link "Lihat Semua" → `/lagu` |
| UI | Grid SongCard: 1 kolom mobile, 2 tablet, 3 desktop |
| State | Loading: Skeleton 6 card, Error: ErrorState, Empty: EmptyState |
| Validasi | Lagu terbaru muncul, klik card navigasi ke detail |

### Step 4.3 — Homepage: Grup & Lagu Populer

| Task | Detail |
|------|--------|
| Data | Fetch groups + `SELECT count` songs per group |
| Data | Fetch 6 lagu populer (`.order('play_count', { ascending: false }).limit(6)`) |
| UI | Section Grup: GroupCard grid (2/3/4 kolom responsive) |
| UI | Section Populer: SongCard grid (sama seperti terbaru) |
| Validasi | Semua section terisi data |

### Step 4.4 — Song List Page

| Task | Detail |
|------|--------|
| File | `src/app/(public)/lagu/page.tsx` |
| Data | Fetch paginated songs + total count |
| | Parse `searchParams` untuk page, search query, group filter |
| UI | PageHeader "Semua Lagu" |
| UI | FilterBar: SearchInput (debounced) + GroupSelect (filter by group) |
| UI | SongCard grid + Pagination di bawah |
| State | Loading: Skeleton 9 card, Empty: "Belum ada lagu" |
| Rendering | ISR, revalidate 60s |
| Validasi | Filter & pagination berfungsi, URL query berubah |

### Step 4.5 — Song Detail Page

| Task | Detail |
|------|--------|
| File | `src/app/(public)/lagu/[slug]/page.tsx` |
| | `generateStaticParams`: fetch semua slug untuk ISR |
| Data | Fetch song by slug + join groups |
| UI | Breadcrumb: Beranda > Lagu > [Title] |
| UI | Cover image besar + decorative background |
| UI | Title (h1), Meta: Group (link), Album, Year, PlayCount |
| UI | LyricsDisplay (full lyrics) |
| UI | RelatedSongs: fetch songs with same group, exclude current |
| SEO | `generateMetadata`: title + description + OpenGraph dari data lagu |
| SEO | JSON-LD structured data (MusicRecording) |
| Action | Server action `incrementPlayCount` dipanggil saat page load |
| Rendering | ISR, revalidate 3600s, `generateStaticParams` |
| Validasi | Halaman detail tampil, metadata benar, play count bertambah |

### Step 4.6 — Group Detail Page

| Task | Detail |
|------|--------|
| File | `src/app/(public)/grup/[slug]/page.tsx` |
| Data | Fetch group by slug |
| Data | Fetch songs by group_id + total count |
| UI | Breadcrumb: Beranda > Grup > [Name] |
| UI | Group profile: image (rounded), name (h1), description, song count |
| UI | SongList: semua lagu dari grup ini (SongCard grid) |
| SEO | `generateMetadata` dengan nama grup |
| Rendering | ISR, revalidate 3600s |
| Validasi | Data grup + lagu-lagunya tampil |

### Step 4.7 — Search Command Palette

| Task | Detail |
|------|--------|
| File | `src/components/layout/search-command.tsx` |
| Trigger | `⌘K` / `Ctrl+K` + klik icon search di navbar |
| UI | Dialog overlay (shadcn Command component) |
| Behavior | Input → debounce 300ms → fetch results via Supabase `.textSearch()` |
| UI | Grouped results: "Lagu" + "Grup", masing-masing max 10 |
| UI | Empty state: "Tidak ditemukan" |
| UX | Keyboard navigation (arrow + enter), ESC close |
| Validasi | Ketik "deen" → muncul lagu "Deen Assalam" |

### Step 4.8 — Search Page

| Task | Detail |
|------|--------|
| File | `src/app/(public)/pencarian/page.tsx` |
| Data | Baca `searchParams.q`, fetch dari Supabase |
| UI | Header: "Hasil pencarian untuk: [query]" + count |
| UI | Tabs: "Lagu" | "Grup" (client component) |
| UI | Tab Lagu: SongCard list, Tab Grup: GroupCard list |
| UI | EmptyState jika tidak ada hasil |
| Rendering | SSR (dynamic — perlu query param) |
| Validasi | `/pencarian?q=nasida` → muncul grup Nasida Ria |

### Step 4.9 — Not Found Page

| Task | Detail |
|------|--------|
| File | `src/app/not-found.tsx` |
| UI | EmptyState dengan icon `FileQuestion`, "Halaman tidak ditemukan" |
| | CTA: "Kembali ke Beranda" button |
| Validasi | Buka `/halaman-tidak-ada` → 404 page muncul |

---

## Phase 5: Admin Pages

**Estimasi: 3 hari**

### Step 5.1 — Admin Login Page

| Task | Detail |
|------|--------|
| File | `src/app/admin/login/page.tsx` |
| Layout | Centered card, minimal (tanpa sidebar) |
| UI | Logo + "Login Admin" title |
| UI | Form: Email + Password input + Submit button |
| Action | `signInWithPassword` via Supabase auth |
| UX | Error message: "Email atau password salah" |
| UX | Redirect ke `/admin` setelah sukses |
| Validasi | Login dengan akun admin → redirect ke dashboard |

### Step 5.2 — Admin Dashboard

| Task | Detail |
|------|--------|
| File | `src/app/admin/page.tsx` |
| Data | Total lagu, total grup, lagu baru 7 hari terakhir |
| Data | 5 lagu terbaru (table) |
| UI | StatsGrid: 3 StatCard (total lagu, total grup, lagu baru) |
| UI | RecentSongsTable: Title, Group, CreatedAt |
| Validasi | Angka dashboard sesuai data di database |

### Step 5.3 — Admin Song List

| Task | Detail |
|------|--------|
| File | `src/app/admin/lagu/page.tsx` |
| Data | Fetch paginated songs + group name |
| UI | PageHeader "Kelola Lagu" + AddButton (Link `/admin/lagu/tambah`) |
| UI | DataTable: Title, Group, CreatedAt, Actions (Edit + Delete) |
| UI | Delete: Dialog konfirmasi → server action delete |
| State | Empty: "Belum ada lagu" + CTA "Tambah Lagu" |
| Validasi | CRUD dari table, delete dengan konfirmasi |

### Step 5.4 — Admin Song Form (Tambah & Edit)

| Task | Detail |
|------|--------|
| Files | `src/app/admin/lagu/tambah/page.tsx` |
| | `src/app/admin/lagu/[id]/page.tsx` |
| File Form | `src/components/forms/song-form.tsx` |
| Schema | Zod: `group_id` (required), `title` (required), `album`, `year`, `lyrics` (required), `cover` (file) |
| UI | GroupSelect (dropdown, fetch from groups table) |
| UI | TitleInput, AlbumInput, YearInput (number) |
| UI | CoverUpload: drag-and-drop zone (shadcn), preview image, remove button |
| UI | LyricsTextarea: large textarea with monospace font |
| UI | FormActions: Cancel (back) + Submit (disabled saat loading) |
| Behavior | Mode tambah: form kosong + submit → create + upload cover |
| | Mode edit: form pre-filled + submit → update + upload cover (upsert) |
| | Slug auto-generated dari title di server |
| | Redirect ke `/admin/lagu` setelah sukses + toast |
| Validasi | Submit form → data masuk ke database, cover terupload |

### Step 5.5 — Admin Group List & Form

| Task | Detail |
|------|--------|
| Files | `src/app/admin/grup/page.tsx` (list) |
| | `src/app/admin/grup/tambah/page.tsx` (add) |
| | `src/app/admin/grup/[id]/page.tsx` (edit) |
| File Form | `src/components/forms/group-form.tsx` |
| Schema | Zod: `name` (required), `description`, `image` (file) |
| UI | Sama pattern admin lagu: DataTable + Form |
| Validasi | CRUD grup berfungsi |

### Step 5.6 — Logout Flow

| Task | Detail |
|------|--------|
| Action | Logout button di sidebar → `signOut()` via Supabase |
| UX | Konfirmasi dialog sebelum logout (optional) |
| UX | Redirect ke `/admin/login` setelah logout |
| Validasi | Logout → session hilang → akses `/admin` redirect ke login |

---

## Phase 6: SEO & Performance

**Estimasi: 1.5 hari**

### Step 6.1 — Sitemap

| Task | Detail |
|------|--------|
| File | `src/app/sitemap.ts` |
| Isi | Fetch semua lagu + grup dari Supabase |
| | Generate URL entries dengan `lastModified`, `changeFrequency`, `priority` |
| | Static pages: `/`, `/lagu` (priority tinggi) |
| | Dynamic pages: `/lagu/[slug]` (priority 0.8), `/grup/[slug]` (0.6) |
| Validasi | Buka `/sitemap.xml` → XML valid, semua URL terdaftar |

### Step 6.2 — Robots

| Task | Detail |
|------|--------|
| File | `src/app/robots.ts` |
| Isi | Allow all crawlers, sitemap URL |
| Validasi | Buka `/robots.txt` → output sesuai |

### Step 6.3 — Per-Page Metadata (generateMetadata)

| Task | Detail |
|------|--------|
| Pages | `/lagu/[slug]`, `/grup/[slug]`, `/lagu`, `/pencarian` |
| Isi | Set title, description, OpenGraph, (opsional Twitter card) |
| Validasi | Cek `<head>` → title sesuai halaman, OG tags ada |

### Step 6.4 — JSON-LD Structured Data

| Task | Detail |
|------|--------|
| File | `src/components/shared/json-ld.tsx` |
| Isi | Komponen `SongJsonLd` dengan schema MusicRecording |
| | Include di halaman detail lagu |
| Validasi | Cek source page → ada `<script type="application/ld+json">` |

### Step 6.5 — ISR Configuration

| Task | Detail |
|------|--------|
| Pages | `/page.tsx`: `export const revalidate = 60` |
| | `/lagu/page.tsx`: `export const revalidate = 60` |
| | `/lagu/[slug]/page.tsx`: `export const revalidate = 3600` + `generateStaticParams` |
| | `/grup/[slug]/page.tsx`: `export const revalidate = 3600` + `generateStaticParams` |
| Validasi | Build → lihat ISR markers di log: `ƒ ISR` / `λ` |

### Step 6.6 — Image Optimization

| Task | Detail |
|------|--------|
| Config | `next.config.ts`: tambahkan `remotePatterns` untuk Supabase Storage |
| Config | `images.formats: ['image/webp']` |
| Implementation | Semua `<Image>` pakai `next/image` dengan `width`/`height` |
| | Default cover/grup image: local fallback (gambar di `/public/images/`) |
| Validasi | Image dari Supabase Storage termuat, fallback berfungsi |

### Step 6.7 — Performance Check

| Task | Detail |
|------|--------|
| Alat | Lighthouse (Chrome DevTools) |
| Target | Performance ≥ 90, LCP < 2.5s, CLS < 0.1 |
| Action | Perbaiki jika ada issue (lazy load, reduce JS, dll) |
| Deliverable | Laporan Lighthouse pass |

---

## Phase 7: Deployment & Final

**Estimasi: 1 hari**

### Step 7.1 — Setup Vercel Project

| Task | Detail |
|------|--------|
| Action | Push repo ke GitHub |
| Action | Import repo di Vercel Dashboard |
| Env | Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| Domain | (Opsional) Hubungkan domain `e-qosidah.com` |
| Validasi | `vercel --prod` → site live |

### Step 7.2 — Environment Variables Check

| Task | Detail |
|------|--------|
| Cek | Semua env terisi di Vercel Dashboard |
| Cek | Supabase anon key public (safe for client) |
| Validasi | Buka site → fetch data dari Supabase berhasil |

### Step 7.3 — Final Testing

| Task | Detail | Skenario |
|------|--------|----------|
| Public | Homepage | Semua section terisi, angka statistik benar |
| Public | Lagi list | Filter & pagination berfungsi |
| Public | Detail lagu | Metadata benar, lyrics tampil, play count bertambah |
| Public | Grup detail | Data grup + lagu tampil |
| Public | Search | Query menemukan hasil yang sesuai |
| Admin | Login | Login/logout berfungsi, session persist |
| Admin | CRUD lagu | Tambah/edit/hapus lagu + upload cover |
| Admin | CRUD grup | Tambah/edit/hapus grup + upload foto |
| SEO | Sitemap | `/sitemap.xml` valid |
| SEO | Metadata | Cek preview di WhatsApp/Telegram |
| Performa | Lighthouse | Score ≥ 90 |
| Mobile | Responsive | Semua halaman di viewport 375px |

### Step 7.4 — Deploy Production

| Task | Detail |
|------|--------|
| Action | Merge ke branch `main` → auto-deploy Vercel |
| Action | (Opsional) Setup domain |
| Action | Test production URL end-to-end |
| Deliverable | Site live di production |

---

## Ringkasan Timeline

| Phase | Components | Files | Estimasi |
|-------|-----------|-------|----------|
| 1 | Setup & Initialization | 8 | 1 hari |
| 2 | Design System & shadcn/ui | 15 | 1 hari |
| 3 | Shared Components | 16 | 1.5 hari |
| 4 | Public Pages | 9 | 4 hari |
| 5 | Admin Pages | 10 | 3 hari |
| 6 | SEO & Performance | 7 | 1.5 hari |
| 7 | Deployment & Final | — | 1 hari |
| **Total** | | **~65 files** | **13 hari** |

**Catatan:** Phase 1—3 dapat dikerjakan paralel dengan Backend Phase 1—4 (Setup & Database).  
Phase 4—5 membutuhkan Backend Phase 5—7 (Supabase Client Integration selesai).
