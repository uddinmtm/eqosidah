import Link from "next/link";
import { Music, TrendingUp, Users, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getLatestSongs, getPopularSongs } from "@/lib/queries/songs";
import { LiveSearch } from "@/components/search/live-search";
import { SongList, SongListItem } from "@/components/shared/song-list-item";
import type { SongWithGroup } from "@/lib/types/database";

export const revalidate = 60;

function SongSection({
  title,
  icon: Icon,
  songs,
  moreHref,
}: {
  title: string;
  icon: typeof Music;
  songs: SongWithGroup[];
  moreHref?: string;
}) {
  if (songs.length === 0) return null;
  return (
    <section className="space-y-1">
      <div className="flex items-center justify-between px-2">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <Icon className="h-4 w-4 text-primary" />
          {title}
        </h2>
        {moreHref && (
          <Link href={moreHref} className="py-2 text-sm text-primary">
            Lihat semua
          </Link>
        )}
      </div>
      <SongList>
        {songs.map((song) => (
          <SongListItem
            key={song.id}
            href={`/lagu/${song.slug}`}
            title={song.title}
            subtitle={song.group.name}
            coverUrl={song.cover_url}
          />
        ))}
      </SongList>
    </section>
  );
}

export default async function HomePage() {
  const supabase = await createClient();

  const [{ count: totalSongs }, { count: totalGroups }, popularSongs, latestSongs] =
    await Promise.all([
      supabase.from("songs").select("*", { count: "exact", head: true }),
      supabase.from("groups").select("*", { count: "exact", head: true }),
      getPopularSongs(5),
      getLatestSongs(5),
    ]);

  return (
    <div className="mx-auto max-w-2xl px-4 pb-8 pt-6 md:pt-12">
      <div className="mb-4 px-1 md:mb-6 md:text-center">
        <h1 className="text-2xl font-bold tracking-tight md:text-4xl">
          Cari lirik qosidah
        </h1>
        <p className="mt-1 text-sm text-muted-foreground md:text-base">
          Ketik judul lagu, nama grup, atau potongan lirik yang kamu ingat.
        </p>
      </div>

      <LiveSearch>
        <div className="space-y-6 pt-2">
          <div className="flex gap-2 px-1 text-sm">
            <Link
              href="/lagu"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-muted px-3 text-muted-foreground"
            >
              <Music className="h-4 w-4 text-primary" />
              <strong className="text-foreground">{(totalSongs ?? 0).toLocaleString("id-ID")}</strong> lagu
            </Link>
            <Link
              href="/grup"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-muted px-3 text-muted-foreground"
            >
              <Users className="h-4 w-4 text-primary" />
              <strong className="text-foreground">{(totalGroups ?? 0).toLocaleString("id-ID")}</strong> grup
            </Link>
          </div>

          <SongSection title="Lagu Populer" icon={TrendingUp} songs={popularSongs} />
          <SongSection title="Lagu Terbaru" icon={Clock} songs={latestSongs} moreHref="/lagu" />
        </div>
      </LiveSearch>
    </div>
  );
}
