import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Music, Play, Calendar, Album } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { LyricsDisplay } from "@/components/shared/lyrics-display";
import { SongCard } from "@/components/shared/song-card";
import { SongJsonLd } from "@/components/shared/json-ld";
import { formatDate, formatNumber } from "@/lib/utils/format";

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
  const { slug } = await props.params;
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
  const { slug } = await props.params;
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

  return (
    <>
      <SongJsonLd
        title={song.title}
        artistName={song.group.name}
        url={`https://e-qosidah.com/lagu/${song.slug}`}
        image={song.cover_url}
        album={song.album}
        year={song.year}
      />
      <div className="mx-auto max-w-4xl space-y-8 px-4 py-12">
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors">
          Beranda
        </Link>
        <span>/</span>
        <Link href="/lagu" className="hover:text-foreground transition-colors">
          Lagu
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">{song.title}</span>
      </nav>

      <div className="flex flex-col gap-8 md:flex-row">
        <div className="relative aspect-[3/4] w-full max-w-xs shrink-0 overflow-hidden rounded-lg bg-muted">
          {song.cover_url ? (
            <Image
              src={song.cover_url}
              alt={song.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 320px"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
              <Music className="h-16 w-16 text-muted-foreground" />
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl font-bold md:text-4xl">{song.title}</h1>
          <Link
            href={`/grup/${song.group.slug}`}
            className="inline-flex items-center gap-1.5 text-lg text-primary hover:underline"
          >
            <Music className="h-4 w-4" />
            {song.group.name}
          </Link>

          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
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
            <span className="flex items-center gap-1">
              <Play className="h-4 w-4" />
              {formatNumber(song.play_count)} diputar
            </span>
          </div>
        </div>
      </div>

      {song.lyrics && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Lirik</h2>
          <div className="rounded-lg border bg-card p-6">
            <LyricsDisplay lyrics={song.lyrics} />
          </div>
        </section>
      )}

      {relatedSongs && relatedSongs.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Lagu Lain dari {song.group.name}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {relatedSongs.map((s) => (
              <SongCard key={s.id} song={s} />
            ))}
          </div>
        </section>
      )}
    </div>
    </>
  );
}
