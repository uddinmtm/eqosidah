import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AdminHeader } from "@/components/layout/admin-header";
import { deleteSong } from "@/lib/mutations/songs";
import { formatDate } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function AdminSongsPage() {
  const supabase = await createClient();

  const { data: songs } = await supabase
    .from("songs")
    .select("id, title, slug, created_at, group:groups(name)")
    .order("created_at", { ascending: false })
    .throwOnError();

  return (
    <div>
      <AdminHeader title="Kelola Lagu" />
      <div className="space-y-4 p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Total {songs?.length ?? 0} lagu
          </p>
          <Link
            href="/admin/lagu/tambah"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80"
          >
            <Plus className="h-4 w-4" />
            Tambah Lagu
          </Link>
        </div>

        <div className="rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Judul</th>
                <th className="px-4 py-3 text-left font-medium">Grup</th>
                <th className="px-4 py-3 text-left font-medium">Dibuat</th>
                <th className="px-4 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {songs?.map((song) => (
                <tr key={song.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{song.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {Array.isArray(song.group) ? song.group[0]?.name : (song.group as { name: string })?.name}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(song.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/lagu/${song.id}`}
                        className="rounded-md px-2 py-1 text-xs font-medium text-primary hover:bg-primary/10"
                      >
                        Edit
                      </Link>
                      <form action={deleteSong.bind(null, song.id)}>
                        <button
                          type="submit"
                          className="rounded-md px-2 py-1 text-xs font-medium text-destructive hover:bg-destructive/10"
                          onClick={(e) => {
                            if (!confirm("Hapus lagu ini?")) e.preventDefault();
                          }}
                        >
                          Hapus
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {(!songs || songs.length === 0) && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    Belum ada lagu
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
