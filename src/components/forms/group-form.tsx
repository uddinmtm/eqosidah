"use client";

import { useActionState } from "react";
import { createGroup, updateGroup } from "@/lib/mutations/groups";
import type { Group } from "@/lib/types/database";

interface GroupFormProps {
  group?: Group | null;
}

export function GroupForm({ group }: GroupFormProps) {
  const action = group ? updateGroup.bind(null, group.id) : createGroup;
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-6">
      {state && (
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {(state as { error?: string })?.error ?? "Gagal menyimpan grup"}
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="name" className="text-sm font-medium">
          Nama Grup
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          defaultValue={group?.name}
          className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium">
          Deskripsi
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={group?.description ?? ""}
          className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/80 disabled:opacity-50"
        >
          {pending ? "Menyimpan..." : group ? "Simpan Perubahan" : "Tambah Grup"}
        </button>
        <a
          href="/admin/grup"
          className="inline-flex h-9 items-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted"
        >
          Batal
        </a>
      </div>
    </form>
  );
}
