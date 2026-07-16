import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AdminHeader } from "@/components/layout/admin-header";
import { deleteGroup } from "@/lib/mutations/groups";
import { formatDate } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function AdminGroupsPage() {
  const supabase = await createClient();

  const { data: groups } = await supabase
    .from("groups")
    .select("id, name, slug, created_at")
    .order("name")
    .throwOnError();

  return (
    <div>
      <AdminHeader title="Kelola Grup" />
      <div className="space-y-4 p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Total {groups?.length ?? 0} grup
          </p>
          <Link
            href="/admin/grup/tambah"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80"
          >
            <Plus className="h-4 w-4" />
            Tambah Grup
          </Link>
        </div>

        <div className="rounded-lg border">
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
                  <td className="px-4 py-3 font-medium">{group.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {group.slug}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(group.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/grup/${group.id}`}
                        className="rounded-md px-2 py-1 text-xs font-medium text-primary hover:bg-primary/10"
                      >
                        Edit
                      </Link>
                      <form action={deleteGroup.bind(null, group.id)}>
                        <button
                          type="submit"
                          className="rounded-md px-2 py-1 text-xs font-medium text-destructive hover:bg-destructive/10"
                          onClick={(e) => {
                            if (!confirm("Hapus grup ini?")) e.preventDefault();
                          }}
                        >
                          Hapus
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {(!groups || groups.length === 0) && (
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
