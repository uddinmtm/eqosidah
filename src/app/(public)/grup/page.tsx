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
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-6 md:py-10">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Grup Qosidah</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {groups?.length ?? 0} grup tersedia
        </p>
      </div>

      {groups && groups.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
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
