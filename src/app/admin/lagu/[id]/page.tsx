import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminHeader } from "@/components/layout/admin-header";
import { SongForm } from "@/components/forms/song-form";

export const dynamic = "force-dynamic";

export default async function AdminSongEditPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const supabase = await createClient();

  const [{ data: song }, { data: groups }] = await Promise.all([
    supabase
      .from("songs")
      .select("*, group:groups(id, name, slug)")
      .eq("id", id)
      .single()
      .throwOnError(),
    supabase.from("groups").select("id, name").order("name").throwOnError(),
  ]);

  if (!song) notFound();

  return (
    <div>
      <AdminHeader title="Edit Lagu" backHref="/admin/lagu" />
      <div className="max-w-xl p-4 md:p-6">
        <SongForm groups={groups ?? []} song={song} />
      </div>
    </div>
  );
}
