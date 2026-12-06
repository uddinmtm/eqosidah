import Link from "next/link";
import { Pencil } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AdminHeader } from "@/components/layout/admin-header";
import { AdminListToolbar } from "@/components/layout/admin-list-toolbar";
import { deleteSong } from "@/lib/mutations/songs";
import { formatDate } from "@/lib/utils/format";
import { DeleteButton } from "@/components/shared/delete-button";

export const dynamic = "force-dynamic";

function groupName(group: unknown) {
  return Array.isArray(group) ? group[0]?.name : (group as { name: string } | null)?.name;
}

export default async function AdminSongsPage(props: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await props.searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("songs")
    .select("id, title, slug, created_at, group:groups(name)")
    .order("created_at", { ascending: false });
  if (q.trim()) {
    // Same harakat-insensitive matcher as public search (title, group, lyrics).
    const { data: hits } = await supabase
      .rpc("search_songs", { q: q.trim(), max_results: 50 })
      .throwOnError();
    query = query.in("id", ((hits ?? []) as { id: string }[]).map((h) => h.id));
  }
  const { data: songs } = await query.throwOnError();

  const empty = !songs || songs.length === 0;

  return (
    <div>
      <AdminHeader title="Kelola Lagu" />
      <div className="space-y-3 p-4 md:p-6">
        <AdminListToolbar
          q={q}
          placeholder="Cari judul, grup, atau lirik…"
          addHref="/admin/lagu/tambah"
          addLabel="Tambah Lagu"
          summary={q ? `${songs?.length ?? 0} hasil untuk "${q}"` : `Total ${songs?.length ?? 0} lagu`}
        />

        {/* Mobile: card list */}
        <ul className="divide-y rounded-lg border md:hidden">
          {songs?.map((song) => (
            <li key={song.id} className="flex items-center gap-1 pl-3">
              <Link href={`/admin/lagu/${song.id}`} className="min-w-0 flex-1 py-3">
                <p dir="auto" className="truncate text-start font-medium">{song.title}</p>
                <p className="truncate text-sm text-muted-foreground">
                  <bdi>{groupName(song.group)}</bdi> · {formatDate(song.created_at)}
                </p>
              </Link>
              <Link
                href={`/admin/lagu/${song.id}`}
                aria-label={`Edit ${song.title}`}
                className="flex h-10 w-10 items-center justify-center rounded-md text-primary active:bg-primary/10"
              >
                <Pencil className="h-5 w-5" />
              </Link>
              <DeleteButton action={deleteSong.bind(null, song.id)} label={`Hapus ${song.title}`} iconOnly />
            </li>
          ))}
          {empty && <li className="px-4 py-8 text-center text-muted-foreground">Belum ada lagu</li>}
        </ul>

        {/* Desktop: table */}
        <div className="hidden rounded-lg border md:block">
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
                  <td dir="auto" className="px-4 py-3 text-start font-medium">{song.title}</td>
                  <td dir="auto" className="px-4 py-3 text-start text-muted-foreground">{groupName(song.group)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(song.created_at)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/lagu/${song.id}`}
                        className="rounded-md px-2 py-1 text-xs font-medium text-primary hover:bg-primary/10"
                      >
                        Edit
                      </Link>
                      <DeleteButton action={deleteSong.bind(null, song.id)} />
                    </div>
                  </td>
                </tr>
              ))}
              {empty && (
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
