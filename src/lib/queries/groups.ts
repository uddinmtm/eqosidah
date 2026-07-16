import { createClient } from "@/lib/supabase/server";
import type { Group } from "@/lib/types/database";

export async function getAllGroups(): Promise<Group[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("groups")
    .select("*")
    .order("name")
    .throwOnError();
  return data ?? [];
}

export async function getGroupBySlug(slug: string): Promise<Group | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("groups")
    .select("*")
    .eq("slug", slug)
    .single()
    .throwOnError();
  return data;
}
