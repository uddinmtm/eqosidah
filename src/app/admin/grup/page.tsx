import Link from "next/link";
import { Pencil } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AdminHeader } from "@/components/layout/admin-header";
import { AdminListToolbar } from "@/components/layout/admin-list-toolbar";
import { deleteGroup } from "@/lib/mutations/groups";
import { formatDate } from "@/lib/utils/format";
import { DeleteButton } from "@/components/shared/delete-button";
import type { Group } from "@/lib/types/database";

export const dynamic = "force-dynamic";

export default async function AdminGroupsPage(props: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await props.searchParams;
  const supabase = await createClient();

  const { data } = q.trim()
    ? await supabase.rpc("search_groups", { q: q.trim(), max_results: 20 }).throwOnError()
    : await supabase.from("groups").select("id, name, slug, created_at").order("name").throwOnError();
  const groups = data as Pick<Group, "id" | "name" | "slug" | "created_at">[] | null;

  const empty = !groups || groups.length === 0;

  return (
    <div>
      <AdminHeader title="Kelola Grup" />
      <div className="space-y-3 p-4 md:p-6">
        <AdminListToolbar
          q={q}
          placeholder="Cari nama grup…"
          addHref="/admin/grup/tambah"
          addLabel="Tambah Grup"
          summary={q ? `${groups?.length ?? 0} hasil untuk "${q}"` : `Total ${groups?.length ?? 0} grup`}
        />

        {/* Mobile: card list */}
        <ul className="divide-y rounded-lg border md:hidden">
          {groups?.map((group) => (
            <li key={group.id} className="flex items-center gap-1 pl-3">
              <Link href={`/admin/grup/${group.id}`} className="min-w-0 flex-1 py-3">
                <p dir="auto" className="truncate text-start font-medium">{group.name}</p>
                <p className="truncate text-sm text-muted-foreground">{formatDate(group.created_at)}</p>
              </Link>
              <Link
                href={`/admin/grup/${group.id}`}
                aria-label={`Edit ${group.name}`}
                className="flex h-10 w-10 items-center justify-center rounded-md text-primary active:bg-primary/10"
              >
                <Pencil className="h-5 w-5" />
              </Link>
              <DeleteButton action={deleteGroup.bind(null, group.id)} label={`Hapus ${group.name}`} iconOnly />
            </li>
          ))}
          {empty && <li className="px-4 py-8 text-center text-muted-foreground">Belum ada grup</li>}
        </ul>

        {/* Desktop: table */}
        <div className="hidden rounded-lg border md:block">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Nama</th>
                <th className="px-4 py-3 text-left font-medium">Slug</th>
                <th className="px-4 py-3 text-left font-medium">Dibuat</th>
                <th className="px-4 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {groups?.map((group) => (
                <tr key={group.id} className="border-b last:border-0">
                  <td dir="auto" className="px-4 py-3 text-start font-medium">{group.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{group.slug}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(group.created_at)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/grup/${group.id}`}
                        className="rounded-md px-2 py-1 text-xs font-medium text-primary hover:bg-primary/10"
                      >
                        Edit
                      </Link>
                      <DeleteButton action={deleteGroup.bind(null, group.id)} />
                    </div>
                  </td>
                </tr>
              ))}
              {empty && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    Belum ada grup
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
