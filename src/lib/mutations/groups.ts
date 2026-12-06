"use server";

import { createClient } from "@/lib/supabase/server";
import { uniqueSlug } from "@/lib/utils/unique-slug";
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
    slug: await uniqueSlug(supabase, "groups", name, "grup"),
    description: description || null,
  });

  if (error) return { error: error.message };

  revalidatePath("/", "layout"); // refresh public ISR pages too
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
    .update({ name, slug: await uniqueSlug(supabase, "groups", name, "grup", id), description: description || null })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/", "layout"); // refresh public ISR pages too
  redirect("/admin/grup");
}

export async function deleteGroup(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("groups").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout"); // refresh public ISR pages too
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
