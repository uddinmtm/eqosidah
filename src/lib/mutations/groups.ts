"use server";

import { createClient } from "@/lib/supabase/server";
import { generateSlug } from "@/lib/utils/slug";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createGroup(
  _prevState: unknown,
  formData: FormData
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const name = formData.get("name") as string;
  const description = formData.get("description") as string | null;

  const { error } = await supabase.from("groups").insert({
    name,
    slug: generateSlug(name),
    description: description || null,
  });

  if (error) return { error: error.message };

  revalidatePath("/admin/grup");
  redirect("/admin/grup");
}

export async function updateGroup(
  id: string,
  _prevState: unknown,
  formData: FormData
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const name = formData.get("name") as string;
  const description = formData.get("description") as string | null;

  const { error } = await supabase
    .from("groups")
    .update({ name, slug: generateSlug(name), description: description || null })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/admin/grup");
  redirect("/admin/grup");
}

export async function deleteGroup(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("groups").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/grup");
}

export async function uploadImage(
  bucket: "group-images" | "song-covers",
  path: string,
  file: File
) {
  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { upsert: true });

  if (error) throw new Error(error.message);

  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(data.path);

  return publicUrl;
}
