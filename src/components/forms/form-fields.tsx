import Link from "next/link";
import { cn } from "@/lib/utils";

/** 16px text keeps iOS from zooming on focus; 44px+ height for touch. */
export const inputClass =
  "block w-full min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-start text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 md:text-sm";

/**
 * For multi-line text that mixes Arabic and Latin (lyrics): each line picks
 * its own direction, so Arabic lines align right and Latin lines left.
 */
export const mixedDirectionClass = "[unicode-bidi:plaintext]";

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  /** Short helper text under the input. */
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div role="alert" className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
      {message}
    </div>
  );
}

/** Save/cancel bar: sticks above the bottom nav on phones, inline on desktop. */
export function FormActions({
  pending,
  submitLabel,
  cancelHref,
}: {
  pending: boolean;
  submitLabel: string;
  cancelHref: string;
}) {
  return (
    <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] -mx-4 flex gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur-sm md:static md:mx-0 md:border-0 md:bg-transparent md:px-0 md:py-0">
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 flex-1 items-center justify-center rounded-lg bg-primary px-4 text-base font-medium text-primary-foreground hover:bg-primary/80 disabled:opacity-50 md:h-9 md:flex-none md:text-sm"
      >
        {pending ? "Menyimpan..." : submitLabel}
      </button>
      <Link
        href={cancelHref}
        className="inline-flex h-11 items-center justify-center rounded-lg border border-border px-4 text-base font-medium hover:bg-muted md:h-9 md:text-sm"
      >
        Batal
      </Link>
    </div>
  );
}
