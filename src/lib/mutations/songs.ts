"use server";

import { createClient } from "@/lib/supabase/server";
import { uniqueSlug } from "@/lib/utils/unique-slug";
import { canonicalFourSharedUrl } from "@/lib/utils/fourshared";
import { canonicalYouTubeUrl, parseYouTubeUrl } from "@/lib/utils/youtube";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

type SongFields = {
  title: string;
  group_id: string;
  lyrics: string | null;
  album: string | null;
  year: number | null;
  youtube_url: string | null;
  fourshared_url: string | null;
};

function readSongForm(formData: FormData): { fields: SongFields } | { error: string } {
  const youtubeRaw = ((formData.get("youtube_url") as string | null) ?? "").trim();
  let youtube_url: string | null = null;
  if (youtubeRaw) {
    const ref = parseYouTubeUrl(youtubeRaw);
    if (!ref) {
      return { error: "Link YouTube tidak valid. Salin link dari tombol Bagikan di YouTube." };
    }
    youtube_url = canonicalYouTubeUrl(ref);
  }

  const foursharedRaw = ((formData.get("fourshared_url") as string | null) ?? "").trim();
  const fourshared_url = foursharedRaw ? canonicalFourSharedUrl(foursharedRaw) : null;
  if (foursharedRaw && !fourshared_url) {
    return { error: "Link 4shared tidak valid. Salin link halaman file dari 4shared." };
  }

  return {
    fields: {
      title: formData.get("title") as string,
      group_id: formData.get("group_id") as string,
      lyrics: formData.get("lyrics") as string | null,
      album: (formData.get("album") as string | null) || null,
      year: formData.get("year") ? Number(formData.get("year")) : null,
      youtube_url,
      fourshared_url,
    },
  };
}

// Public song/group pages are ISR-cached; refresh everything so edits show up
// immediately (the catalogue is small, so this is cheap).
function revalidateCatalog() {
  revalidatePath("/", "layout");
}

export async function createSong(
  _prevState: unknown,
  formData: FormData
): Promise<{ error?: string }> {
  const parsed = readSongForm(formData);
  if ("error" in parsed) return parsed;

  const supabase = await createClient();
  const { error } = await supabase.from("songs").insert({
    ...parsed.fields,
    slug: await uniqueSlug(supabase, "songs", parsed.fields.title, "lagu"),
  });

  if (error) return { error: error.message };

  revalidateCatalog();
  redirect("/admin/lagu");
}

export async function updateSong(
  id: string,
  _prevState: unknown,
  formData: FormData
): Promise<{ error?: string }> {
  const parsed = readSongForm(formData);
  if ("error" in parsed) return parsed;

  const supabase = await createClient();
  const { error } = await supabase
    .from("songs")
    .update({
      ...parsed.fields,
      slug: await uniqueSlug(supabase, "songs", parsed.fields.title, "lagu", id),
    })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidateCatalog();
  redirect("/admin/lagu");
}

export async function deleteSong(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("songs").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidateCatalog();
}
