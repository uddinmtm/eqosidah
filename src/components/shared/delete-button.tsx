"use client";

import { useFormStatus } from "react-dom";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-md px-2 py-1 text-xs font-medium text-destructive hover:bg-destructive/10 disabled:opacity-50"
      onClick={(e) => {
        if (!confirm("Hapus item ini?")) e.preventDefault();
      }}
    >
      {pending ? "Menghapus..." : label}
    </button>
  );
}

interface DeleteButtonProps {
  action: (formData: FormData) => void;
  label?: string;
}

export function DeleteButton({ action, label = "Hapus" }: DeleteButtonProps) {
  return (
    <form action={action}>
      <SubmitButton label={label} />
    </form>
  );
}
