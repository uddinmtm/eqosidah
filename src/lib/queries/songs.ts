import { createClient } from "@/lib/supabase/server";
import type { Song, SongWithGroup } from "@/lib/types/database";

export async function getLatestSongs(limit = 6): Promise<SongWithGroup[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("songs")
    .select("*, group:groups(id, name, slug)")
    .order("created_at", { ascending: false })
    .limit(limit)
    .throwOnError();
  return data ?? [];
}

export async function getPopularSongs(limit = 6): Promise<SongWithGroup[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("songs")
    .select("*, group:groups(id, name, slug)")
    .order("play_count", { ascending: false })
    .limit(limit)
    .throwOnError();
  return data ?? [];
}

export async function getSongBySlug(slug: string): Promise<SongWithGroup | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("songs")
    .select("*, group:groups(id, name, slug)")
    .eq("slug", slug)
    .single()
    .throwOnError();
  return data;
}

export async function searchSongs(query: string): Promise<SongWithGroup[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("songs")
    .select("*, group:groups(id, name, slug)")
    .textSearch("title", query, { type: "websearch" })
    .limit(10)
    .throwOnError();
  return data ?? [];
}
