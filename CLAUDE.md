# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

E-Qosidah: a public catalog of qosidah song lyrics (songs grouped by qosidah group) with an admin dashboard for CRUD. UI text, routes, and docs are in Indonesian (`lagu` = song, `grup` = group, `pencarian` = search, `tambah` = add). Specs and roadmaps live in `doc/` (`init.md`, `backend.md`, `frontend.md`, `roadmap-*.md`); read them before adding features.

## Commands

- `npm run dev`: dev server on http://localhost:3000
- `npm run build`: production build (also the main type check; there is no separate `tsc` script)
- `npm run lint`: ESLint (flat config, `eslint-config-next`)

There is no test suite.

**Local dev stack (Docker):**
1. `npx supabase start`: local Supabase (CLI is a devDependency; config in `supabase/config.jsonc`). It applies `supabase/migrations/*` then `supabase/seed.sql`. API on :54321, Studio http://127.0.0.1:54323, DB on :54322 (`postgres`/`postgres`).
2. `docker compose up -d --build`: runs `next dev` with hot reload on :3000 (`Dockerfile.dev` + `compose.yaml`). It uses `network_mode: host` (Linux) so the server and the browser both reach Supabase at `127.0.0.1:54321`. Env comes from `.env.docker` (local demo keys; gitignored, recreate from `npx supabase status`), which overrides `.env.local` (cloud).
- Local admin login: `admin@eqosidah.com` / `admin12345` (created by `seed.sql`).
- `npx supabase db reset` reapplies migrations and seed after you change SQL. `npx supabase stop` stops the stack.
- Source is bind-mounted; `node_modules` and `.next` live in named volumes, so after changing dependencies run `docker compose exec web npm install`. Logs: `docker compose logs -f web`.

**Production image:** `Dockerfile` (multi-stage, `output: "standalone"`, runs `node server.js` as `node` on :3000). `NEXT_PUBLIC_SUPABASE_*` are inlined at build time, so pass them as `--build-arg`; changing Supabase project means rebuilding the image. `.github/workflows/docker-publish.yml` builds it on PRs and pushes to `ghcr.io/<owner>/<repo>` on `main` (`latest`, `sha-*`) and `v*` tags (semver), reading the build args from repository **variables**.

Running outside Docker requires `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. `next.config.ts` derives the allowed `next/image` remote host from the Supabase URL.

## Architecture

**Stack:** Next.js 16 (App Router, `src/` dir, `@/*` → `src/*`), React 19, Supabase (Postgres + Auth + Storage; no separate backend), Tailwind v4, shadcn/ui on **Base UI** (`@base-ui/react`, style `base-nova`, not Radix), react-hook-form + zod, sonner toasts.

**Next 16 specifics:** middleware is `src/proxy.ts` (exported `proxy` function, not `middleware.ts`). `params`/`searchParams` are Promises and must be awaited.

**Routing:**
- `src/app/(public)/`: public catalog (home, `lagu`, `grup`, `pencarian`) sharing the public navbar/footer layout. Detail pages use ISR (`revalidate`) plus `generateStaticParams`, which builds a cookie-less Supabase client because `cookies()` is unavailable at build time.
- `src/app/admin/`: dashboard. `src/proxy.ts` refreshes the Supabase session and redirects unauthenticated users to `/admin/login` (and logged-in users away from it). Its matcher is `/admin/:path*` only, so public pages and `/api/search` skip the auth round trip; widen it only if a public page starts reading the session.
- `robots.ts`, `sitemap.ts`, and `components/shared/json-ld.tsx` handle SEO.

**Data layer (`src/lib/`):**
- `supabase/server.ts` (`createClient()`, async, cookie-based; use in Server Components, Server Actions, and route handlers) and `supabase/browser.ts` (client components).
- `queries/*`: server-side reads, using `.throwOnError()`.
- **Search:** `search_songs(q, max_results)` and `search_groups(q, max_results)` are Postgres functions (migrations 004/005). They do partial ILIKE matching on title, group name, and lyrics after `normalize_arabic()`, which strips harakat and tatweel and folds أ/إ/آ/ٱ→ا, ى→ي, ة→ه, so unvocalised queries match vocalised lyrics. `search_songs` ranks the results and returns the matching lyric line as `snippet`. `queries/search.ts` `searchAll()` wraps both functions. `/api/search?q=` exposes them as JSON for the client `components/search/live-search.tsx`, which shows live results on `/` and `/pencarian` (a plain GET form underneath, so it also works without JS). The admin list filters use the same RPCs. `lib/utils/arabic.ts` mirrors the normalisation in JS (used for snippet highlighting), so keep the two in sync. Use `utils/like.ts` `escapeLike()` for any user-supplied LIKE pattern.
- **YouTube reference:** `songs.youtube_url` (migration 006) holds an optional recording to read along with. It is stored only in canonical form `https://www.youtube.com/watch?v=<id>[&t=<sec>]`, which a DB CHECK enforces. `utils/youtube.ts` `parseYouTubeUrl()` accepts the common share formats and normalises them in `mutations/songs.ts`. The song page renders `components/shared/youtube-reference.tsx`, a thumbnail facade that loads the youtube-nocookie iframe only when tapped, to keep pages light.
- **4shared link:** `songs.fourshared_url` (migration 007) holds an optional audio link, normalised by `utils/fourshared.ts` to `https://www.4shared.com/<path>` or `https://www.4s.io/<path>` (DB CHECK). The song page shows it as a plain external link.
- **Slugs:** `utils/slug.ts` keeps Arabic letters (harakat stripped), e.g. `صلوات-النبي`. Mutations call `utils/unique-slug.ts`, which appends `-2`, `-3`… because the same title is often sung by several groups. Dynamic route params arrive percent-encoded, so `[slug]` pages must call `decodeSlug()`. Build external URLs (sitemap, JSON-LD) with `encodeURIComponent(slug)`.
- `mutations/*`: `"use server"` Server Actions for admin create/update/delete. They read `FormData`, generate slugs with `utils/unique-slug.ts`, call `revalidatePath("/", "layout")` so ISR-cached public pages update immediately, then `redirect`. Forms in `components/forms/` bind them via `useActionState` (`updateX.bind(null, id)`). Errors come back as `{ error }`.
- `app/actions/auth.ts`: login/logout Server Actions. `app/api/logout/route.ts` is the route-handler equivalent.
- `types/database.ts`: hand-written table types (`Group`, `Song`, `SongWithGroup`, `Admin`). Keep them in sync with the migrations, since they are not generated.
- `validations/*`: zod schemas (currently not wired into the mutations).
- `cn()` exists in both `lib/utils.ts` (the shadcn alias target) and `lib/utils/cn.ts`.

**Database (`supabase/migrations/`):** tables `groups`, `songs` (FK `group_id` with cascade delete, `slug` unique, `play_count`), and `admins`. `pg_trgm` indexes support search. RLS gives anon users read access. Writes require `check_admin()`, which checks `auth.email()` against the `admins` table, so a Supabase Auth user must also have a row in `admins` before they can mutate data. Apply schema changes as new numbered migration files.

**UI:** the app is mobile-first, since most users (admins included) are on phones.
- Phones get a fixed bottom tab bar (`components/layout/bottom-nav.tsx`, wrapped by `public-bottom-nav` and `admin-bottom-nav`). Layouts pad the bottom by `4rem + safe-area`, and anything sticky or floating sits above it.
- The admin sidebar and tables are `md+` only. Below that, admin lists render as cards with an `AdminListToolbar` (`?q=` filter plus a floating add button).
- Song lists use the compact `SongListItem` row.
- Inputs use 16px text (`text-base`) so iOS doesn't zoom on focus. Admin forms share `components/forms/form-fields.tsx`.
- **Arabic/RTL:** lyrics are mostly Arabic, often mixed with Latin transliteration or translation, while the UI chrome stays Indonesian LTR.
  - Any user-entered text (titles, group names, snippets, inputs) gets `dir="auto"` + `text-start`, or `<bdi>` when inline.
  - `LyricsDisplay` sets direction per line: Arabic lines are RTL with `font-arabic` at a larger size.
  - The lyrics textarea uses `mixedDirectionClass` (`unicode-bidi: plaintext`) so each line aligns by its own script.
  - Noto Naskh Arabic is loaded in `app/layout.tsx` (Arabic subset only). `globals.css` references it by family name, not via `var(--font-naskh)`; the var also carries a Times New Roman fallback face that would take over Latin text.
- Add shadcn components with `npx shadcn add <name>` (configured in `components.json`).
