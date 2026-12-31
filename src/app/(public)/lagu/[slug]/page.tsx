import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Music, Users, Calendar, Album, ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { decodeSlug } from "@/lib/utils/slug";
import { parseYouTubeUrl } from "@/lib/utils/youtube";
import { YouTubeReference } from "@/components/shared/youtube-reference";
import { LyricsDisplay } from "@/components/shared/lyrics-display";
import { SongList, SongListItem } from "@/components/shared/song-list-item";
import { SongJsonLd } from "@/components/shared/json-ld";

export const revalidate = 3600;

export async function generateStaticParams() {
  const { createBrowserClient } = await import("@supabase/ssr");
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data } = await supabase.from("songs").select("slug");
  return (data ?? []).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}) {
  const slug = decodeSlug((await props.params).slug);
  const supabase = await createClient();
  const { data: song } = await supabase
    .from("songs")
    .select("*, group:groups(name)")
    .eq("slug", slug)
    .single();

  if (!song) return { title: "Lagu tidak ditemukan" };

  return {
    title: song.title,
    description: `Lirik lagu ${song.title} oleh ${song.group.name}`,
    openGraph: {
      title: song.title,
      description: `Lirik lagu ${song.title} oleh ${song.group.name}`,
    },
  };
}

export default async function SongDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const slug = decodeSlug((await props.params).slug);
  const supabase = await createClient();

  const { data: song } = await supabase
    .from("songs")
    .select("*, group:groups(id, name, slug)")
    .eq("slug", slug)
    .single();

  if (!song) notFound();

  const { data: relatedSongs } = await supabase
    .from("songs")
    .select("*, group:groups(id, name, slug)")
    .eq("group_id", song.group_id)
    .neq("id", song.id)
    .limit(3)
    .throwOnError();

  const video = song.youtube_url ? parseYouTubeUrl(song.youtube_url) : null;

  return (
    <>
      <SongJsonLd
        title={song.title}
        artistName={song.group.name}
        url={`https://e-qosidah.com/lagu/${encodeURIComponent(song.slug)}`}
        image={song.cover_url}
        album={song.album}
        year={song.year}
      />
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-6 md:py-10">
      <nav className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
        <Link href="/" className="hover:text-foreground transition-colors">
          Beranda
        </Link>
        <span>/</span>
        <Link href="/lagu" className="hover:text-foreground transition-colors">
          Lagu
        </Link>
        <span>/</span>
        <bdi className="truncate text-foreground font-medium">{song.title}</bdi>
      </nav>

      <div className="flex items-start gap-4">
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary/10 md:h-32 md:w-32">
          {song.cover_url ? (
            <Image
              src={song.cover_url}
              alt={song.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 80px, 128px"
              priority
            />
          ) : (
            <Music className="h-8 w-8 text-primary md:h-10 md:w-10" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <h1 dir="auto" className="text-start text-2xl font-bold leading-snug md:text-3xl">{song.title}</h1>
          <Link
            href={`/grup/${song.group.slug}`}
            className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
          >
            <Users className="h-4 w-4" />
            <bdi>{song.group.name}</bdi>
          </Link>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {song.album && (
              <span className="flex items-center gap-1">
                <Album className="h-4 w-4" />
                {song.album}
              </span>
            )}
            {song.year && (
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {song.year}
              </span>
            )}
          </div>
        </div>
      </div>

      {video && song.youtube_url && (
        <YouTubeReference video={video} url={song.youtube_url} title={song.title} />
      )}

      {song.fourshared_url && (
        <a
          href={song.fourshared_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl border bg-card px-4 font-medium transition-colors hover:bg-muted"
        >
          <ExternalLink className="h-4 w-4" />
          Dengarkan di 4shared
        </a>
      )}

      {song.lyrics && (
        <section className="space-y-3">
          <h2 className="sr-only">Lirik</h2>
          <div className="rounded-xl border bg-card px-4 py-5 md:p-6">
            <LyricsDisplay lyrics={song.lyrics} />
          </div>
        </section>
      )}

      {relatedSongs && relatedSongs.length > 0 && (
        <section className="space-y-1">
          <h2 className="px-2 text-base font-semibold">Lagu Lain dari <bdi>{song.group.name}</bdi></h2>
          <SongList>
            {relatedSongs.map((s) => (
              <SongListItem
                key={s.id}
                href={`/lagu/${s.slug}`}
                title={s.title}
                subtitle={s.group.name}
                coverUrl={s.cover_url}
              />
            ))}
          </SongList>
        </section>
      )}
    </div>
    </>
  );
}
