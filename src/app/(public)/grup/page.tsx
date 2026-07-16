import { createClient } from "@/lib/supabase/server";
import { GroupCard } from "@/components/shared/group-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Users } from "lucide-react";

export const revalidate = 60;

export default async function GroupListPage() {
  const supabase = await createClient();

  const { data: groups } = await supabase
    .from("groups")
    .select("*")
    .order("name")
    .throwOnError();

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12">
      <div>
        <h1 className="text-3xl font-bold">Grup Qosidah</h1>
        <p className="mt-1 text-muted-foreground">
          {groups?.length ?? 0} grup tersedia
        </p>
      </div>

      {groups && groups.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {groups.map((group) => (
            <GroupCard key={group.id} group={group} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title="Belum ada grup"
          description="Grup akan muncul setelah ditambahkan oleh admin."
        />
      )}
    </div>
  );
}
