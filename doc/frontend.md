# Frontend Specification — E-Qosidah

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v4 |
| Component Library | shadcn/ui (Radix UI primitives) |
| Backend Client | Supabase JS SDK (`@supabase/supabase-js`) |
| Auth Session | `@supabase/ssr` |
| Icons | `lucide-react` |
| Form Validation | `react-hook-form` + `zod` |
| Image | Next.js `<Image>` component |
| Font | Inter (variable) via `next/font/google` |

---

## 1. Design System

### 1.1 Color Palette

```css
/* Tailwind CSS v4 — CSS-first configuration */
@theme {
  /* Primary — Hijau Islami */
  --color-primary-50: #f0fdf4;
  --color-primary-100: #dcfce7;
  --color-primary-200: #bbf7d0;
  --color-primary-300: #86efac;
  --color-primary-400: #4ade80;
  --color-primary-500: #22c55e;
  --color-primary-600: #16a34a;
  --color-primary-700: #15803d;
  --color-primary-800: #166534;
  --color-primary-900: #14532d;

  /* Accent — Emas */
  --color-accent-50: #fffbeb;
  --color-accent-100: #fef3c7;
  --color-accent-200: #fde68a;
  --color-accent-300: #fcd34d;
  --color-accent-400: #fbbf24;
  --color-accent-500: #f59e0b;
  --color-accent-600: #d97706;

  /* Neutral */
  --color-surface: #ffffff;
  --color-background: #f8fafc;
  --color-muted: #f1f5f9;
  --color-border: #e2e8f0;
}
```

**Dark mode (V2):** Belum diimplementasikan di V1.

### 1.2 Typography

| Element | Class | Size | Weight |
|---------|-------|------|--------|
| H1 | `text-3xl md:text-4xl font-bold` | 30/36px | 700 |
| H2 | `text-2xl md:text-3xl font-semibold` | 24/30px | 600 |
| H3 | `text-xl md:text-2xl font-semibold` | 20/24px | 600 |
| Body | `text-base` | 16px | 400 |
| Body Small | `text-sm` | 14px | 400 |
| Caption | `text-xs` | 12px | 400 |
| Label | `text-sm font-medium` | 14px | 500 |

**Font:** Inter (variable weight, di-load via `next/font/google`).

### 1.3 Spacing Scale

Mengikuti Tailwind default: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96` (dalam px dikali 4).

### 1.4 Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `rounded-sm` | 4px | Badge, tag |
| `rounded-md` | 8px | Card, button, input |
| `rounded-lg` | 12px | Modal, dialog |
| `rounded-xl` | 16px | Large card |
| `rounded-full` | 9999px | Avatar, pill |

### 1.5 Shadows

| Token | Value | Usage |
|-------|-------|-------|
| `shadow-sm` | `0 1px 2px 0 rgb(0 0 0 / 0.05)` | Card default |
| `shadow-md` | `0 4px 6px -1px rgb(0 0 0 / 0.1)` | Card hover, dropdown |
| `shadow-lg` | `0 10px 15px -3px rgb(0 0 0 / 0.1)` | Modal, navbar sticky |

---

## 2. Project Structure

```
src/
├── app/
│   ├── (public)/                          # Layout publik (navbar + footer)
│   │   ├── layout.tsx
│   │   ├── page.tsx                       # / — Homepage
│   │   ├── lagu/
│   │   │   ├── page.tsx                   # /lagu — Daftar lagu
│   │   │   └── [slug]/
│   │   │       └── page.tsx               # /lagu/[slug] — Detail lagu
│   │   ├── grup/
│   │   │   └── [slug]/
│   │   │       └── page.tsx               # /grup/[slug] — Detail grup
│   │   └── pencarian/
│   │       └── page.tsx                   # /pencarian — Hasil pencarian
│   │
│   ├── admin/
│   │   ├── layout.tsx                     # Layout admin (sidebar + header)
│   │   ├── login/
│   │   │   └── page.tsx                   # /admin/login
│   │   ├── page.tsx                       # /admin — Dashboard
│   │   ├── lagu/
│   │   │   ├── page.tsx                   # /admin/lagu — Manajemen lagu
│   │   │   ├── tambah/
│   │   │   │   └── page.tsx               # /admin/lagu/tambah
│   │   │   └── [id]/
│   │   │       └── page.tsx               # /admin/lagu/[id] — Edit lagu
│   │   └── grup/
│   │       ├── page.tsx                   # /admin/grup — Manajemen grup
│   │       ├── tambah/
│   │       │   └── page.tsx               # /admin/grup/tambah
│   │       └── [id]/
│   │           └── page.tsx               # /admin/grup/[id] — Edit grup
│   │
│   ├── sitemap.ts                         # /sitemap.xml
│   ├── robots.ts                          # /robots.txt
│   ├── globals.css                        # Tailwind CSS v4 entry
│   ├── layout.tsx                         # Root layout (font, metadata)
│   └── not-found.tsx                      # 404 page
│
├── components/
│   ├── ui/                                # shadcn/ui components (button, card, etc.)
│   ├── layout/
│   │   ├── public-navbar.tsx
│   │   ├── public-footer.tsx
│   │   ├── admin-sidebar.tsx
│   │   ├── admin-header.tsx
│   │   └── search-command.tsx
│   ├── shared/
│   │   ├── song-card.tsx
│   │   ├── group-card.tsx
│   │   ├── song-list.tsx
│   │   ├── lyrics-display.tsx
│   │   ├── stat-card.tsx
│   │   ├── empty-state.tsx
│   │   ├── error-state.tsx
│   │   ├── loading-skeleton.tsx
│   │   └── pagination.tsx
│   └── forms/
│       ├── song-form.tsx
│       └── group-form.tsx
│
├── lib/
│   ├── supabase/
│   │   ├── server.ts                      # Supabase client for server components
│   │   ├── browser.ts                     # Supabase client for client components
│   │   └── middleware.ts                   # Supabase session refresh for middleware
│   ├── utils/
│   │   ├── cn.ts                          # clsx + tailwind-merge
│   │   ├── slug.ts                        # generateSlug()
│   │   └── format.ts                      # Date format, truncate text
│   ├── validations/
│   │   ├── song-schema.ts                 # Zod schema for song form
│   │   └── group-schema.ts                # Zod schema for group form
│   ├── constants/
│   │   └── index.ts
│   └── types/
│       └── database.ts                    # TypeScript types from Supabase tables
│
├── hooks/
│   ├── use-debounce.ts
│   └── use-media-query.ts
│
├── middleware.ts                          # Auth + session refresh
├── next.config.ts
└── package.json
```

---

## 3. Component Tree Per Page

### 3.1 Homepage `/`

```
PublicLayout
├── PublicNavbar
│   ├── Logo (Link ke /)
│   ├── NavLinks (Lagu, Grup)
│   └── SearchTrigger (Command palette)
│
├── HeroSection
│   ├── Heading "E-Qosidah"
│   ├── Subheading "Katalog Lirik Qosidah"
│   └── SearchBar (input + button)
│
├── StatsSection
│   └── StatCard[] (Total Lagu, Total Grup)
│       ├── Icon
│       ├── Value (server-side count)
│       └── Label
│
├── Section "Lagu Terbaru"
│   ├── SectionHeader (title + link "Lihat Semua")
│   └── SongCard[] (horizontal scroll di mobile, grid di desktop)
│       ├── CoverImage (Next/Image)
│       ├── Title (Link ke /lagu/[slug])
│       ├── GroupName (Link ke /grup/[slug])
│       └── Excerpt (2 baris lirik)
│
├── Section "Grup Qosidah"
│   ├── SectionHeader
│   └── GroupCard[]
│       ├── Avatar/Image
│       ├── Name
│       └── SongCount
│
├── Section "Lagu Populer"
│   └── SongCard[] (sama seperti terbaru, beda query)
│
└── PublicFooter
    ├── Logo
    ├── NavLinks
    └── Copyright
```

### 3.2 Song List `/lagu`

```
PublicLayout
├── PublicNavbar
├── PageHeader "Semua Lagu"
├── FilterBar
│   ├── SearchInput (debounced)
│   └── GroupFilter (dropdown select)
├── SongList
│   └── SongCard[] (grid, 1/2/3 kolom responsive)
│       ├── CoverImage
│       ├── Title
│       ├── GroupName
│       └── Excerpt
├── Pagination
│   ├── PrevButton
│   ├── PageNumbers
│   └── NextButton
└── PublicFooter
```

### 3.3 Song Detail `/lagu/[slug]`

```
PublicLayout
├── PublicNavbar
├── Breadcrumb (Beranda > Lagu > [Title])
├── SongDetail
│   ├── CoverImage (large, with decorative bg)
│   ├── Title (h1)
│   ├── MetaInfo
│   │   ├── GroupName (link)
│   │   ├── Album
│   │   ├── Year
│   │   └── PlayCount
│   ├── LyricsDisplay
│   │   └── <pre> (preserved whitespace, arabic-support)
│   └── RelatedSongs
│       └── SongCard[] (maks 4)
└── PublicFooter
```

### 3.4 Group Detail `/grup/[slug]`

```
PublicLayout
├── PublicNavbar
├── Breadcrumb
├── GroupProfile
│   ├── Image (rounded)
│   ├── Name (h1)
│   ├── Description
│   └── SongCount
├── SongList (filtered by group)
│   └── SongCard[]
└── PublicFooter
```

### 3.5 Search `/pencarian?q=...`

```
PublicLayout
├── PublicNavbar
├── SearchResultHeader
│   └── "Hasil pencarian untuk: [query]" + count
├── SearchTabs
│   ├── Tab "Lagu"
│   └── Tab "Grup"
├── SearchResults (berdasarkan tab aktif)
│   ├── SongCard[] (tab lagu)
│   └── GroupCard[] (tab grup)
├── EmptyState (jika tidak ada hasil)
└── PublicFooter
```

### 3.6 Admin Login `/admin/login`

```
AdminLoginLayout (centered, minimal)
├── Card
│   ├── Logo
│   ├── Title "Login Admin"
│   ├── Form
│   │   ├── EmailInput
│   │   ├── PasswordInput
│   │   └── SubmitButton
│   └── ErrorMessage
```

### 3.7 Admin Dashboard `/admin`

```
AdminLayout
├── AdminSidebar
│   ├── Logo
│   ├── NavLinks (Dashboard, Lagu, Grup)
│   └── LogoutButton
├── AdminHeader
│   ├── PageTitle "Dashboard"
│   └── AdminEmail
├── DashboardContent
│   ├── StatsGrid
│   │   ├── StatCard "Total Lagu"
│   │   ├── StatCard "Total Grup"
│   │   └── StatCard "Lagu Baru (7 Hari)"
│   └── RecentSongsTable
│       ├── TableHeader
│       └── TableRow[] (Title, Group, CreatedAt)
```

### 3.8 Admin Song List `/admin/lagu`

```
AdminLayout
├── AdminSidebar
├── AdminHeader
│   ├── PageTitle "Kelola Lagu"
│   └── AddButton (Link ke /admin/lagu/tambah)
├── DataTable
│   ├── TableHeader
│   │   ├── Title
│   │   ├── Group
│   │   ├── CreatedAt
│   │   └── Actions
│   └── TableRow[]
│       ├── Title
│       ├── GroupName
│       ├── Date
│       └── ActionButtons (Edit, Delete)
│           ├── EditButton (Link)
│           └── DeleteButton (confirm dialog)
├── Pagination
└── EmptyState (jika belum ada data)
```

### 3.9 Admin Song Form `/admin/lagu/tambah` & `/admin/lagu/[id]`

```
AdminLayout
├── AdminSidebar
├── AdminHeader
│   └── PageTitle "Tambah Lagu" / "Edit Lagu"
├── SongForm
│   ├── GroupSelect (dropdown, required)
│   ├── TitleInput (text, required)
│   ├── AlbumInput (text, optional)
│   ├── YearInput (number, optional)
│   ├── CoverUpload (drag-and-drop zone)
│   │   ├── DropZone
│   │   ├── Preview
│   │   └── RemoveButton
│   ├── LyricsTextarea (large textarea, monospace, required)
│   └── FormActions
│       ├── CancelButton
│       └── SubmitButton (disable when submitting)
```

### 3.10 Admin Group List & Form

Sama dengan pola admin lagu, dengan fields: `name`, `description`, `image`.

---

## 4. Data Fetching Strategy

### 4.1 Rendering Mode Per Page

| Page | Strategy | Revalidate | Alasan |
|------|----------|------------|--------|
| `/` | `ISR` | 60s | Konten jarang berubah, perlu fresh |
| `/lagu` | `ISR` | 60s | Perlu data terbaru saat admin update |
| `/lagu/[slug]` | `ISR` (generate static params) | 3600s | Halaman detail tinggi SEO |
| `/grup/[slug]` | `ISR` (generate static params) | 3600s | Sama |
| `/pencarian` | `SSR` (dynamic) | — | Query parameter dinamis |
| `/admin/*` | `SSR` (dynamic) | — | Data real-time, perlu auth |

### 4.2 Data Fetching Pattern

**Server Component — Fetch:**

```typescript
// app/(public)/page.tsx
import { createClient } from '@/lib/supabase/server'

export default async function HomePage() {
  const supabase = await createClient()

  const { data: latestSongs } = await supabase
    .from('songs')
    .select('id, title, slug, lyrics, cover_url, groups(name, slug)')
    .order('created_at', { ascending: false })
    .limit(6)

  const { data: popularSongs } = await supabase
    .from('songs')
    .select('id, title, slug, lyrics, cover_url, groups(name, slug)')
    .order('play_count', { ascending: false })
    .limit(6)

  const { data: groups } = await supabase
    .from('groups')
    .select('id, name, slug, image_url')
    .order('name')

  const { count: totalSongs } = await supabase
    .from('songs')
    .select('*', { count: 'exact', head: true })

  const { count: totalGroups } = await supabase
    .from('groups')
    .select('*', { count: 'exact', head: true })

  return (
    // pass data langsung ke client components
  )
}
```

**Client Component — Search (debounced):**

```typescript
'use client'
import { useCallback, useState } from 'react'
import { createClient } from '@/lib/supabase/browser'
import { useDebounce } from '@/hooks/use-debounce'

export function SearchBar() {
  const supabase = createClient()
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 300)
  // fetch results via useEffect or server action
}
```

### 4.3 Increment Play Count

```typescript
// Server action di detail lagu
'use server'
import { createClient } from '@/lib/supabase/server'

export async function incrementPlayCount(songId: string) {
  const supabase = await createClient()
  await supabase.rpc('increment_play_count', { song_id: songId })
}
```

---

## 5. UI Components Detail

### 5.1 `SongCard`

```typescript
interface SongCardProps {
  title: string
  slug: string
  coverUrl: string | null
  groupName: string
  groupSlug: string
  excerpt: string
}
```

- Aspect ratio cover: 3:4 (portrait)
- Default cover: gradien hijau-emas dengan icon music
- Excerpt: max 2 baris (`line-clamp-2`)
- Hover: shadow naik `transition-shadow`
- Click entire card → navigate to `/lagu/[slug]`

### 5.2 `GroupCard`

```typescript
interface GroupCardProps {
  name: string
  slug: string
  imageUrl: string | null
  songCount: number
}
```

- Image: `rounded-full`, 80×80px
- Default image: avatar placeholder
- Click → `/grup/[slug]`

### 5.3 `LyricsDisplay`

```typescript
interface LyricsDisplayProps {
  lyrics: string
}
```

- Render `<p>` per baris (split by `\n`)
- Arabic text: `dir="rtl"` jika mengandung karakter Arab
- Line spacing: `leading-relaxed` atau `leading-loose`
- Font size: `text-base md:text-lg`

### 5.4 `EmptyState`

```typescript
interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: { label: string; href: string }
}
```

- Centered, muted colors
- Icon besar (48px)
- Digunakan di: search no results, empty admin tables, 404

### 5.5 `LoadingSkeleton`

```typescript
interface LoadingSkeletonProps {
  type: 'card' | 'list' | 'detail' | 'table'
  count?: number
}
```

- Animasi `animate-pulse`
- Sesuai bentuk konten (persegi panjang untuk card, baris untuk table)

### 5.6 `Pagination`

```typescript
interface PaginationProps {
  currentPage: number
  totalPages: number
  basePath: string
  searchParams?: Record<string, string>
}
```

- Show: `[<] [1] [2] [3] ... [10] [>]`
- Previous/Next disabled di ujung
- Menggunakan `Link` dari next/navigation dengan `searchParams`

---

## 6. Form Specifications

### 6.1 Song Form

```typescript
// lib/validations/song-schema.ts
import { z } from 'zod'

export const songSchema = z.object({
  group_id: z.string().uuid('Pilih grup'),
  title: z.string().min(1, 'Judul wajib diisi').max(255),
  album: z.string().max(255).optional().or(z.literal('')),
  year: z.coerce.number().int().min(1900).max(2030).optional().or(z.literal('')),
  lyrics: z.string().min(1, 'Lirik wajib diisi'),
  cover: z.instanceof(File).optional(),
})

export type SongFormValues = z.infer<typeof songSchema>
```

**Form behavior:**
- Submit via **Server Action**
- Slug generated otomatis dari title di server
- Cover upload ke Supabase Storage, lalu simpan URL
- Redirect ke `/admin/lagu` setelah sukses
- Toast notifikasi sukses/gagal

### 6.2 Group Form

```typescript
export const groupSchema = z.object({
  name: z.string().min(1, 'Nama grup wajib diisi').max(255),
  description: z.string().max(5000).optional().or(z.literal('')),
  image: z.instanceof(File).optional(),
})
```

### 6.3 Upload Handling

```typescript
async function uploadImage(
  bucket: 'group-images' | 'song-covers',
  file: File,
  id: string
): Promise<string | null> {
  const ext = file.name.split('.').pop()
  const path = `${id}/cover.${ext}`

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { upsert: true })

  if (error) return null

  const { data: urlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(path)

  return urlData.publicUrl
}
```

---

## 7. Navbar Specifications

### 7.1 Public Navbar

```
┌──────────────────────────────────────────────┐
│  [Logo] E-Qosidah    Lagu    Grup    [🔍]    │  ← desktop
└──────────────────────────────────────────────┘

┌──────────────────────┐
│ [Logo] E-Qosidah [☰] │  ← mobile (<768px)
├──────────────────────┤
│ Lagu                 │
│ Grup                 │
│ 🔍 Cari...          │
└──────────────────────┘
```

- Sticky di atas (`sticky top-0 z-50`, backdrop blur)
- Logo: text "E-Qosidah" dengan icon music
- Search: command palette (`⌘K`) atau klik icon → focus input
- Mobile: hamburger menu dengan sheet/drawer

### 7.2 Admin Sidebar

```
┌──────┬────────────────────┐
│      │                    │
│  📊  │ Dashboard          │
│  🎵  │ Kelola Lagu        │
│  👥  │ Kelola Grup        │
│      │                    │
│  🚪  │ Logout             │
│      │                    │
└──────┴────────────────────┘
```

- Width: 64px (icon only) / 256px (expanded)
- Active page: bg-primary/10 + text-primary
- Logout: red accent, confirm dialog
- Collapsed default di mobile, expand di desktop (`md:w-64`)

---

## 8. Search Implementation

### 8.1 Command Palette (Public)

Menggunakan `cmdk` (dari shadcn/ui Command component):

```typescript
interface SearchResult {
  type: 'song' | 'group'
  id: string
  title: string
  subtitle: string
  slug: string
}
```

- Trigger: `⌘K` / `Ctrl+K` atau klik icon search
- Dialog overlay (modal)
- Real-time search setelah 300ms debounce
- Hasil: grouped by type (Lagu, Grup)
- Navigasi keyboard (arrow keys + enter)
- Empty state jika tidak ada hasil
- Maks 10 results per kategori

### 8.2 Search Page `/pencarian`

- SSR dengan query param `?q=`
- Gunakan Supabase `.textSearch()` pada kolom `title` dan `lyrics`
- Fallback ke `.ilike()` jika textSearch tidak optimal
- Pagination untuk hasil > 20

---

## 9. SEO & Metadata

### 9.1 Root Layout

```typescript
// app/layout.tsx
export const metadata: Metadata = {
  metadataBase: new URL('https://e-qosidah.com'),
  title: {
    template: '%s | E-Qosidah',
    default: 'E-Qosidah — Katalog Lirik Qosidah',
  },
  description: 'Katalog lirik qosidah terlengkap. Cari dan baca lirik qosidah dari berbagai grup qosidah Indonesia.',
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'E-Qosidah',
  },
  robots: {
    index: true,
    follow: true,
  },
}
```

### 9.2 Per-Page Metadata (generateMetadata)

```typescript
// app/(public)/lagu/[slug]/page.tsx
export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data: song } = await supabase
    .from('songs')
    .select('title, groups(name), cover_url, lyrics')
    .eq('slug', slug)
    .single()

  if (!song) return {}

  return {
    title: `${song.title} — ${song.groups?.name}`,
    description: `Lirik qosidah ${song.title} oleh ${song.groups?.name}. ${song.lyrics.slice(0, 160)}`,
    openGraph: {
      title: `${song.title} — ${song.groups?.name}`,
      description: `Lirik qosidah ${song.title} oleh ${song.groups?.name}`,
      images: song.cover_url ? [{ url: song.cover_url }] : [],
    },
  }
}
```

### 9.3 Sitemap

```typescript
// app/sitemap.ts
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient()

  const { data: songs } = await supabase.from('songs').select('slug, updated_at')
  const { data: groups } = await supabase.from('groups').select('slug, updated_at')

  const songEntries = songs.map(song => ({
    url: `https://e-qosidah.com/lagu/${song.slug}`,
    lastModified: song.updated_at,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  const groupEntries = groups.map(group => ({
    url: `https://e-qosidah.com/grup/${group.slug}`,
    lastModified: group.updated_at,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))

  return [
    { url: 'https://e-qosidah.com', lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: 'https://e-qosidah.com/lagu', lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    ...songEntries,
    ...groupEntries,
  ]
}
```

### 9.4 JSON-LD (Structured Data)

```typescript
// components/shared/json-ld.tsx
export function SongJsonLd({ song }: { song: SongDetail }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MusicRecording',
    name: song.title,
    byArtist: {
      '@type': 'MusicGroup',
      name: song.groups.name,
    },
    album: song.album ? { '@type': 'MusicAlbum', name: song.album } : undefined,
    datePublished: song.year?.toString(),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}
```

---

## 10. Responsive Breakpoints

| Breakpoint | Min Width | Target |
|-----------|-----------|--------|
| `sm` | 640px | Large phone landscape |
| `md` | 768px | Tablet |
| `lg` | 1024px | Desktop |
| `xl` | 1280px | Wide desktop |

**Grid behavior:**

| Component | Mobile (< md) | Tablet (md) | Desktop (lg+) |
|-----------|--------------|-------------|---------------|
| SongCard Grid | 1 kolom | 2 kolom | 3 kolom |
| GroupCard Grid | 2 kolom | 3 kolom | 4 kolom |
| Admin sidebar | Icon only | Icon only | Expanded |
| Navbar | Hamburger | Full nav | Full nav |

---

## 11. Loading, Error & Empty States

### 11.1 Loading States (Skeleton)

| Page | Skeleton Type |
|------|--------------|
| Homepage | Card skeletons (6 items) |
| `/lagu` | Card skeletons (9 items) + filter bar skeleton |
| `/lagu/[slug]` | Detail skeleton (image placeholder + text lines) |
| `/grup/[slug]` | Profile skeleton + card skeletons |
| Admin pages | Table skeleton (5 rows) |

### 11.2 Error States

```typescript
// components/shared/error-state.tsx
interface ErrorStateProps {
  title?: string       // default: "Terjadi Kesalahan"
  description?: string // default: "Gagal memuat data. Silakan coba lagi."
  retry?: () => void   // tombol "Coba Lagi"
}
```

- `error.tsx` files di setiap segment untuk menangkap error
- `not-found.tsx` untuk 404 global

### 11.3 Empty States

| Context | Icon | Title | Description |
|---------|------|-------|-------------|
| Search no results | `SearchX` | Tidak ditemukan | "Tidak ada hasil untuk [query]" |
| Admin — no songs | `Music` | Belum ada lagu | "Tambahkan lagu pertama" + CTA button |
| Admin — no groups | `Users` | Belum ada grup | "Tambahkan grup pertama" + CTA button |
| 404 page | `FileQuestion` | Halaman tidak ditemukan | + "Kembali ke Beranda" button |

---

## 12. TypeScript Types

```typescript
// lib/types/database.ts

export interface Group {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  created_at: string
  updated_at: string
}

export interface Song {
  id: string
  group_id: string
  title: string
  slug: string
  lyrics: string
  album: string | null
  year: number | null
  cover_url: string | null
  play_count: number
  created_at: string
  updated_at: string
}

export interface SongWithGroup extends Song {
  groups: Pick<Group, 'name' | 'slug'> | null
}

export interface Admin {
  id: string
  email: string
  created_at: string
}

export interface DashboardStats {
  totalSongs: number
  totalGroups: number
  recentSongsCount: number
}
```

---

## 13. shadcn/ui Components Used

| Component | Package | Usage |
|-----------|---------|-------|
| `Button` | `@radix-ui/react-slot` | All buttons |
| `Card` | — | Song/Group cards, stat cards |
| `Input` | — | Forms, search |
| `Textarea` | — | Lyrics input |
| `Select` | `@radix-ui/react-select` | Group filter, form select |
| `Dialog` | `@radix-ui/react-dialog` | Confirm delete, command palette |
| `Command` | `cmdk` | Search command palette |
| `DropdownMenu` | `@radix-ui/react-dropdown-menu` | Admin user menu |
| `Table` | — | Admin data tables |
| `Badge` | — | Labels, tags |
| `Avatar` | `@radix-ui/react-avatar` | Group photos |
| `Toast` | `@radix-ui/react-toast` | Notifications |
| `Skeleton` | — | Loading states |
| `Breadcrumb` | — | Page breadcrumbs |
| `Sheet` | `@radix-ui/react-dialog` | Mobile navbar menu |
| `Form` | `react-hook-form` | All forms |

---

## 14. Performance Budget

| Metric | Target |
|--------|--------|
| Lighthouse Performance | ≥ 90 |
| First Contentful Paint (FCP) | < 1.5s |
| Largest Contentful Paint (LCP) | < 2.5s |
| Time to Interactive (TTI) | < 3.0s |
| Cumulative Layout Shift (CLS) | < 0.1 |
| Bundle size (first load JS) | < 150 KB |

**Strategi:**
- ISR untuk halaman publik
- Dynamic import untuk admin components
- Image optimization via Next/Image + WebP
- Preload font dan critical CSS
- Defer non-critical JS
