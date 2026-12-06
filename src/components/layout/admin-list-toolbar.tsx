import Link from "next/link";
import { Plus, Search } from "lucide-react";

interface AdminListToolbarProps {
  q: string;
  placeholder: string;
  addHref: string;
  addLabel: string;
  summary: string;
}

/** Search filter (plain GET form) + floating "add" button on mobile. */
export function AdminListToolbar({ q, placeholder, addHref, addLabel, summary }: AdminListToolbarProps) {
  return (
    <>
      <form method="GET" role="search" className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          name="q"
          type="search"
          inputMode="search"
          enterKeyHint="search"
          defaultValue={q}
          dir="auto"
          placeholder={placeholder}
          className="h-11 w-full rounded-lg border bg-background pl-9 pr-3 text-start text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 md:max-w-sm md:text-sm"
        />
      </form>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{summary}</p>
        <Link
          href={addHref}
          className="hidden h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80 md:inline-flex"
        >
          <Plus className="h-4 w-4" />
          {addLabel}
        </Link>
      </div>
      <Link
        href={addHref}
        aria-label={addLabel}
        className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg active:scale-95 md:hidden"
      >
        <Plus className="h-6 w-6" />
      </Link>
    </>
  );
}
