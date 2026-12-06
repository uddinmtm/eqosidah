import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface AdminHeaderProps {
  title: string;
  /** Shows a back arrow linking here (used on form pages). */
  backHref?: string;
  /** Right-side slot, e.g. an "add" button on desktop. */
  action?: React.ReactNode;
}

export function AdminHeader({ title, backHref, action }: AdminHeaderProps) {
  return (
    <div className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur-sm md:px-6">
      {backHref && (
        <Link
          href={backHref}
          aria-label="Kembali"
          className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>
      )}
      <h1 className="flex-1 truncate text-lg font-semibold md:text-xl">{title}</h1>
      {action}
    </div>
  );
}
