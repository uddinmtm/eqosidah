import Link from "next/link";
import { Music, Users, TrendingUp } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { StatCard } from "@/components/shared/stat-card";
import { SongCard } from "@/components/shared/song-card";
import { GroupCard } from "@/components/shared/group-card";

export const revalidate = 60;

export default async function HomePage() {
  const supabase = await createClient();

  const [{ count: totalSongs }, { count: totalGroups }] = await Promise.all([
    supabase.from("songs").select("*", { count: "exact", head: true }),
    supabase.from("groups").select("*", { count: "exact", head: true }),
  ]);

  const { data: latestSongs } = await supabase
    .from("songs")
    .select("*, group:groups(id, name, slug)")
    .order("created_at", { ascending: false })
    .limit(6)
    .throwOnError();

  const { data: popularSongs } = await supabase
    .from("songs")
    .select("*, group:groups(id, name, slug)")
    .order("play_count", { ascending: false })
    .limit(6)
    .throwOnError();

  const { data: groups } = await supabase
    .from("groups")
    .select("*")
    .order("name")
    .throwOnError();

  return (
    <div className="space-y-16 py-12">
      <section className="mx-auto max-w-3xl space-y-6 px-4 text-center">
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
          Koleksi Lagu Qosidah
          <span className="block text-primary">Terlengkap</span>
        </h1>
        <p className="text-lg text-muted-foreground">
          Temukan dan nikmati lirik lagu qosidah religi dari berbagai grup
          qosidah Indonesia.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/lagu"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/80"
          >
            <Music className="h-4 w-4" />
            Jelajahi Lagu
          </Link>
          <Link
            href="/grup"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-6 text-sm font-medium hover:bg-muted"
          >
            <Users className="h-4 w-4" />
            Lihat Grup
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4">
        <div className="grid grid-cols-2 gap-4">
          <StatCard icon={Music} value={totalSongs ?? 0} label="Total Lagu" />
          <StatCard icon={Users} value={totalGroups ?? 0} label="Total Grup" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-6 px-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Lagu Terbaru</h2>
          <Link
            href="/lagu"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Lihat Semua &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {latestSongs?.map((song) => (
            <SongCard key={song.id} song={song} />
          ))}
        </div>
      </section>

      {groups && groups.length > 0 && (
        <section className="mx-auto max-w-7xl space-y-6 px-4">
          <h2 className="text-2xl font-bold">Grup Qosidah</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {groups.map((group) => (
              <GroupCard key={group.id} group={group} />
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl space-y-6 px-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">
            <TrendingUp className="mr-2 inline h-6 w-6 text-primary" />
            Lagu Populer
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {popularSongs?.map((song) => (
            <SongCard key={song.id} song={song} />
          ))}
        </div>
      </section>
    </div>
  );
}
