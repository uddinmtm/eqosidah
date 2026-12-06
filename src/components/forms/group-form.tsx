"use client";

import { useActionState } from "react";
import { createGroup, updateGroup } from "@/lib/mutations/groups";
import type { Group } from "@/lib/types/database";
import { Field, FormActions, FormError, inputClass } from "@/components/forms/form-fields";

interface GroupFormProps {
  group?: Group | null;
}

export function GroupForm({ group }: GroupFormProps) {
  const action = group ? updateGroup.bind(null, group.id) : createGroup;
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-5">
      <FormError message={state?.error} />

      <Field label="Nama Grup" htmlFor="name">
        <input
          id="name"
          name="name"
          type="text"
          required
          autoCapitalize="words"
          dir="auto"
          defaultValue={group?.name}
          className={inputClass}
        />
      </Field>

      <Field label="Deskripsi" htmlFor="description">
        <textarea
          id="description"
          name="description"
          rows={5}
          dir="auto"
          defaultValue={group?.description ?? ""}
          className={inputClass}
        />
      </Field>

      <FormActions
        pending={pending}
        submitLabel={group ? "Simpan Perubahan" : "Tambah Grup"}
        cancelHref="/admin/grup"
      />
    </form>
  );
}
