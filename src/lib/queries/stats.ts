import { createClient } from "@/lib/supabase/server";
import type { DashboardStats } from "@/lib/types/database";

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();
  const sevenDaysAgo = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000
  ).toISOString();

  const [{ count: totalSongs }, { count: totalGroups }, { count: recentSongs }] =
    await Promise.all([
      supabase.from("songs").select("*", { count: "exact", head: true }),
      supabase.from("groups").select("*", { count: "exact", head: true }),
      supabase
        .from("songs")
        .select("*", { count: "exact", head: true })
        .gte("created_at", sevenDaysAgo),
    ]);

  return {
    totalSongs: totalSongs ?? 0,
    totalGroups: totalGroups ?? 0,
    recentSongs: recentSongs ?? 0,
  };
}
