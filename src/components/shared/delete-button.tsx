"use client";

import { useFormStatus } from "react-dom";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

function SubmitButton({ label, iconOnly }: { label: string; iconOnly?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={label}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-md font-medium text-destructive hover:bg-destructive/10 active:bg-destructive/10 disabled:opacity-50",
        iconOnly ? "h-10 w-10" : "h-8 px-2 text-xs"
      )}
      onClick={(e) => {
        if (!confirm("Hapus item ini?")) e.preventDefault();
      }}
    >
      {iconOnly ? <Trash2 className="h-5 w-5" /> : pending ? "Menghapus..." : label}
    </button>
  );
}

interface DeleteButtonProps {
  action: (formData: FormData) => void;
  label?: string;
  /** Large icon-only variant for touch screens. */
  iconOnly?: boolean;
}

export function DeleteButton({ action, label = "Hapus", iconOnly }: DeleteButtonProps) {
  return (
    <form action={action}>
      <SubmitButton label={label} iconOnly={iconOnly} />
    </form>
  );
}
