# E-Qosidah

## Dokumen Pengembangan Aplikasi Web Katalog Lirik Qosidah

---

# 1. Gambaran Proyek

## Nama Proyek

**E-Qosidah**

## Deskripsi

E-Qosidah adalah aplikasi web yang menyediakan katalog lirik lagu qosidah yang dapat dicari, dibaca, dan dikelompokkan berdasarkan grup, album, kategori, dan tema.

Tujuan utama aplikasi adalah menjadi pusat referensi lirik qosidah yang mudah diakses oleh masyarakat secara gratis.

---

# 2. Target Versi

## V1 (MVP)

Fokus utama:

- Menampilkan katalog lirik qosidah
- Pencarian lagu
- Detail lagu
- Detail grup qosidah
- Dashboard admin sederhana
- Manajemen data lagu
- Manajemen data grup

Belum termasuk:

- Login pengguna umum
- Komentar
- Favorit
- Rating
- API publik

---

# 3. Arsitektur Teknologi

## Frontend

### Framework

**Next.js**

Alasan:

- SEO sangat baik
- Cepat untuk website katalog
- Mendukung SSR dan SSG
- Deployment gratis dan mudah

### UI Framework

**Tailwind CSS**

### Component Library

**shadcn/ui**

Alasan:

- Cepat membuat UI modern
- Komponen siap pakai
- Banyak digunakan komunitas
- Mudah dikustomisasi

---

## Backend

### Backend as a Service (BaaS)

**Supabase**

Digunakan sebagai:

- PostgreSQL Database
- Authentication
- Storage
- API Otomatis
- Row Level Security (RLS)

Keuntungan:

- Tidak perlu membuat backend API sendiri pada V1
- Mengurangi biaya server
- Mempercepat pengembangan
- Mudah dikembangkan ke skala lebih besar

---

# 4. Infrastruktur

## Hosting Frontend

**Vercel**

Keuntungan:

- Deploy langsung dari GitHub
- SSL otomatis
- CDN global
- Integrasi sempurna dengan Next.js
- Paket gratis cukup untuk MVP

---

## Database

**Supabase**

Paket gratis menyediakan:

- PostgreSQL Database
- Authentication
- File Storage
- REST API
- Realtime API

---

## Version Control

**GitHub**

---

# 5. Fitur V1

## Pengunjung

### Homepage

Menampilkan:

- Lagu terbaru
- Lagu populer
- Grup qosidah
- Statistik jumlah lagu

### Pencarian

Cari berdasarkan:

- Judul lagu
- Nama grup
- Album
- Kata dalam lirik

### Daftar Lagu

Menampilkan:

- Judul lagu
- Nama grup
- Cuplikan lirik

### Detail Lagu

Menampilkan:

- Judul lagu
- Nama grup
- Album
- Tahun rilis
- Lirik lengkap
- Lagu terkait

### Detail Grup

Menampilkan:

- Profil grup
- Foto grup
- Daftar lagu grup

---

## Admin

### Dashboard

Menampilkan:

- Total lagu
- Total grup
- Lagu terbaru

### Kelola Lagu

- Tambah lagu
- Edit lagu
- Hapus lagu
- Upload cover lagu

### Kelola Grup

- Tambah grup
- Edit grup
- Hapus grup
- Upload foto grup

---

# 6. Database Design

## Table: groups

| Field | Type | Keterangan |
|---------|---------|---------|
| id | uuid | Primary Key |
| name | varchar(255) | Nama grup |
| slug | varchar(255) | URL slug |
| description | text | Deskripsi grup |
| image_url | text | Foto grup |
| created_at | timestamp | Waktu dibuat |
| updated_at | timestamp | Waktu diperbarui |

---

## Table: songs

| Field | Type | Keterangan |
|---------|---------|---------|
| id | uuid | Primary Key |
| group_id | uuid | Relasi grup |
| title | varchar(255) | Judul lagu |
| slug | varchar(255) | URL slug |
| lyrics | text | Isi lirik |
| album | varchar(255) | Nama album |
| year | integer | Tahun rilis |
| cover_url | text | Cover lagu |
| created_at | timestamp | Waktu dibuat |
| updated_at | timestamp | Waktu diperbarui |

---

## Table: admins

| Field | Type | Keterangan |
|---------|---------|---------|
| id | uuid | Primary Key |
| email | varchar(255) | Email admin |
| created_at | timestamp | Waktu dibuat |

---

# 7. Routing

## Frontend

### Homepage

```text
/
```

### Daftar Lagu

```text
/lagu
```

### Detail Lagu

```text
/lagu/[slug]
```

Contoh:

```text
/lagu/deen-assalam
```

### Detail Grup

```text
/grup/[slug]
```

Contoh:

```text
/grup/nasida-ria
```

### Pencarian

```text
/pencarian
```

---

## Admin

### Dashboard

```text
/admin
```

### Manajemen Lagu

```text
/admin/lagu
```

### Manajemen Grup

```text
/admin/grup
```

---

# 8. SEO

## URL SEO Friendly

Contoh:

```text
/lagu/deen-assalam
```

```text
/lagu/perdamaian
```

```text
/lagu/dunia-dalam-berita
```

---

## Sitemap

```text
/sitemap.xml
```

---

## Robots

```text
/robots.txt
```

---

## Open Graph

Digunakan untuk preview saat link dibagikan ke:

- WhatsApp
- Telegram
- Facebook
- X (Twitter)

---

# 9. Deployment Flow

## Frontend

```text
Developer
    │
    ▼
GitHub
    │
    ▼
Vercel
    │
    ▼
Production
```

## Database

```text
Application
    │
    ▼
Supabase PostgreSQL
```

---

# 10. Struktur Proyek

```text
e-qosidah/
├── app/
│   ├── (public)/
│   ├── admin/
│   ├── lagu/
│   ├── grup/
│   └── api/
│
├── components/
│   ├── ui/
│   ├── layout/
│   └── shared/
│
├── lib/
│   ├── supabase/
│   ├── utils/
│   └── constants/
│
├── public/
│   ├── images/
│   └── favicon/
│
├── docs/
│
├── middleware.ts
├── next.config.ts
├── package.json
└── README.md
```

---

# 11. Estimasi Biaya V1

| Layanan | Paket |
|----------|----------|
| GitHub | Gratis |
| Vercel | Gratis |
| Supabase | Gratis |
| Domain my.id | ± Rp15.000–25.000/tahun |

## Total Biaya Awal

**Rp0 – Rp25.000 per tahun**

---

# 12. Target Rilis

## Tahap 1

### Setup Infrastruktur

- Membuat repository GitHub
- Membuat project Supabase
- Membuat project Vercel
- Konfigurasi environment

Estimasi:

**1 hari**

---

## Tahap 2

### Database dan Admin

- Membuat tabel
- CRUD grup
- CRUD lagu
- Upload gambar

Estimasi:

**3–5 hari**

---

## Tahap 3

### Frontend Publik

- Homepage
- Daftar lagu
- Detail lagu
- Detail grup
- Pencarian

Estimasi:

**5–7 hari**

---

## Tahap 4

### SEO dan Deployment

- Sitemap
- Metadata
- Open Graph
- Domain
- Production deployment

Estimasi:

**1–2 hari**

---

# 13. Roadmap

## V1

- Katalog lirik
- Pencarian
- Dashboard admin
- SEO dasar
- Responsive design

---

## V1.5

- Album
- Kategori
- Tag
- Related songs
- Statistik lagu

---

## V2

- API publik
- Progressive Web App (PWA)
- Mobile App
- Favorit lagu
- Multi bahasa
- Statistik pengunjung

---

# 14. Prinsip Pengembangan

1. Mobile First
2. SEO First
3. Free Tier Friendly
4. Fast Deployment
5. Minimum Maintenance Cost
6. Mudah Dikembangkan ke Versi Berikutnya

---

# Kesimpulan

Arsitektur yang digunakan pada V1:

- Frontend: Next.js + Tailwind CSS + shadcn/ui
- Backend: Supabase
- Database: PostgreSQL (Supabase)
- Hosting: Vercel
- Repository: GitHub

Tujuan utama V1 adalah menghasilkan produk yang:

- Cepat dirilis
- Biaya operasional hampir nol
- SEO-friendly
- Mudah di-maintain
- Mudah dikembangkan menjadi platform katalog lirik qosidah skala besar