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
      <div className="space-y-6 p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard icon={Music} value={totalSongs ?? 0} label="Total Lagu" />
          <StatCard icon={Users} value={totalGroups ?? 0} label="Total Grup" />
          <StatCard
            icon={TrendingUp}
            value={newSongs ?? 0}
            label="Lagu Baru (7 hari)"
          />
        </div>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Lagu Terbaru</h2>
          <div className="rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium">Judul</th>
                  <th className="px-4 py-3 text-left font-medium">Grup</th>
                  <th className="px-4 py-3 text-left font-medium">Dibuat</th>
                </tr>
              </thead>
              <tbody>
                {recentSongs?.map((song) => (
                  <tr key={song.id} className="border-b last:border-0">
                    <td className="px-4 py-3">{song.title}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {Array.isArray(song.group) ? song.group[0]?.name : (song.group as { name: string })?.name}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(song.created_at)}
                    </td>
                  </tr>
                ))}
                {(!recentSongs || recentSongs.length === 0) && (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                      Belum ada lagu
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
