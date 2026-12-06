import { createClient } from "@/lib/supabase/server";
import type { SearchResults } from "@/lib/types/database";

export const MIN_QUERY_LENGTH = 2;

const EMPTY: SearchResults = { songs: [], groups: [] };

/**
 * Partial, harakat-insensitive match on song title, group name and lyrics
 * (search_songs / search_groups in migration 005).
 */
export async function searchAll(rawQuery: string, limit = 20): Promise<SearchResults> {
  const q = rawQuery.trim();
  if (q.length < MIN_QUERY_LENGTH) return EMPTY;

  const supabase = await createClient();
  const [songsRes, groupsRes] = await Promise.all([
    supabase.rpc("search_songs", { q, max_results: limit }).throwOnError(),
    supabase.rpc("search_groups", { q, max_results: 5 }).throwOnError(),
  ]);

  return {
    songs: (songsRes.data ?? []) as SearchResults["songs"],
    groups: (groupsRes.data ?? []) as SearchResults["groups"],
  };
}
