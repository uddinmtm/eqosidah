import Link from "next/link";
import { Music, Users, TrendingUp } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { StatCard } from "@/components/shared/stat-card";
import { formatDate } from "@/lib/utils/format";
import { AdminHeader } from "@/components/layout/admin-header";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const sevenDaysAgo = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000
  ).toISOString();

  const [{ count: totalSongs }, { count: totalGroups }, { count: newSongs }, { data: recentSongs }] =
    await Promise.all([
      supabase.from("songs").select("*", { count: "exact", head: true }),
      supabase.from("groups").select("*", { count: "exact", head: true }),
      supabase
        .from("songs")
        .select("*", { count: "exact", head: true })
        .gte("created_at", sevenDaysAgo),
      supabase
        .from("songs")
        .select("id, title, created_at, group:groups(name)")
        .order("created_at", { ascending: false })
        .limit(5)
        .throwOnError(),
    ]);

  return (
    <div>
      <AdminHeader title="Dashboard" />
      <div className="space-y-6 p-4 md:p-6">
        <div className="grid grid-cols-3 gap-2 md:gap-4">
          <StatCard icon={Music} value={totalSongs ?? 0} label="Total Lagu" />
          <StatCard icon={Users} value={totalGroups ?? 0} label="Total Grup" />
          <StatCard
            icon={TrendingUp}
            value={newSongs ?? 0}
            label="Baru (7 hari)"
          />
        </div>

        <section className="space-y-4">
          <h2 className="text-base font-semibold md:text-lg">Lagu Terbaru</h2>
          <ul className="divide-y rounded-lg border">
            {recentSongs?.map((song) => (
              <li key={song.id}>
                <Link
                  href={`/admin/lagu/${song.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted active:bg-muted"
                >
                  <div className="min-w-0">
                    <p dir="auto" className="truncate text-start font-medium">{song.title}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {Array.isArray(song.group) ? song.group[0]?.name : (song.group as { name: string })?.name}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatDate(song.created_at)}</span>
                </Link>
              </li>
            ))}
            {(!recentSongs || recentSongs.length === 0) && (
              <li className="px-4 py-8 text-center text-muted-foreground">Belum ada lagu</li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
