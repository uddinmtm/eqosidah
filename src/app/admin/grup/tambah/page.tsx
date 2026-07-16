import { AdminHeader } from "@/components/layout/admin-header";
import { GroupForm } from "@/components/forms/group-form";

export default function AdminGroupCreatePage() {
  return (
    <div>
      <AdminHeader title="Tambah Grup" />
      <div className="max-w-xl p-6">
        <GroupForm />
      </div>
    </div>
  );
}
