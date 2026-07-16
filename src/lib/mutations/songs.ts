"use server";

import { createClient } from "@/lib/supabase/server";
import { generateSlug } from "@/lib/utils/slug";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createSong(
  _prevState: unknown,
  formData: FormData
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const title = formData.get("title") as string;
  const group_id = formData.get("group_id") as string;
  const lyrics = formData.get("lyrics") as string | null;
  const album = formData.get("album") as string | null;
  const year = formData.get("year")
    ? Number(formData.get("year"))
    : null;

  const { error } = await supabase.from("songs").insert({
    title,
    slug: generateSlug(title),
    group_id,
    lyrics,
    album: album || null,
    year,
  });

  if (error) return { error: error.message };

  revalidatePath("/admin/lagu");
  redirect("/admin/lagu");
}

export async function updateSong(
  id: string,
  _prevState: unknown,
  formData: FormData
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const title = formData.get("title") as string;
  const group_id = formData.get("group_id") as string;
  const lyrics = formData.get("lyrics") as string | null;
  const album = formData.get("album") as string | null;
  const year = formData.get("year")
    ? Number(formData.get("year"))
    : null;

  const { error } = await supabase
    .from("songs")
    .update({
      title,
      slug: generateSlug(title),
      group_id,
      lyrics,
      album: album || null,
      year,
    })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/admin/lagu");
  redirect("/admin/lagu");
}

export async function deleteSong(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("songs").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/lagu");
}
