import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminHeader } from "@/components/layout/admin-header";
import { GroupForm } from "@/components/forms/group-form";

export const dynamic = "force-dynamic";

export default async function AdminGroupEditPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const supabase = await createClient();

  const { data: group } = await supabase
    .from("groups")
    .select("*")
    .eq("id", id)
    .single()
    .throwOnError();

  if (!group) notFound();

  return (
    <div>
      <AdminHeader title="Edit Grup" backHref="/admin/grup" />
      <div className="max-w-xl p-4 md:p-6">
        <GroupForm group={group} />
      </div>
    </div>
  );
}
