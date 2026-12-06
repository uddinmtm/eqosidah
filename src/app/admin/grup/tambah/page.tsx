import { AdminHeader } from "@/components/layout/admin-header";
import { GroupForm } from "@/components/forms/group-form";

export default function AdminGroupCreatePage() {
  return (
    <div>
      <AdminHeader title="Tambah Grup" backHref="/admin/grup" />
      <div className="max-w-xl p-4 md:p-6">
        <GroupForm />
      </div>
    </div>
  );
}
