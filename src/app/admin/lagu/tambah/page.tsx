import { createClient } from "@/lib/supabase/server";
import { AdminHeader } from "@/components/layout/admin-header";
import { SongForm } from "@/components/forms/song-form";

export const dynamic = "force-dynamic";

export default async function AdminSongCreatePage() {
  const supabase = await createClient();
  const { data: groups } = await supabase
    .from("groups")
    .select("id, name")
    .order("name")
    .throwOnError();

  return (
    <div>
      <AdminHeader title="Tambah Lagu" backHref="/admin/lagu" />
      <div className="max-w-xl p-4 md:p-6">
        <SongForm groups={groups ?? []} />
      </div>
    </div>
  );
}
