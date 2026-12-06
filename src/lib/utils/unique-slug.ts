import type { SupabaseClient } from "@supabase/supabase-js";
import { generateSlug } from "@/lib/utils/slug";
import { escapeLike } from "@/lib/utils/like";

/**
 * Slug for `text` that is free in `table`, appending -2, -3, … when taken
 * (the same title is often sung by several groups).
 * Pass `excludeId` when updating so a row doesn't collide with itself.
 */
export async function uniqueSlug(
  supabase: SupabaseClient,
  table: "songs" | "groups",
  text: string,
  fallback: string,
  excludeId?: string
): Promise<string> {
  const base = generateSlug(text) || fallback;

  let query = supabase.from(table).select("slug").like("slug", `${escapeLike(base)}%`);
  if (excludeId) query = query.neq("id", excludeId);
  const { data } = await query;

  const taken = new Set((data ?? []).map((row: { slug: string }) => row.slug));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}
