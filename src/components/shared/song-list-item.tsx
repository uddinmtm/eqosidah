import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Music } from "lucide-react";
import { cn } from "@/lib/utils";

interface SongListItemProps {
  href: string;
  title: string;
  subtitle?: string | null;
  coverUrl?: string | null;
  /** Optional extra line, e.g. the lyric line that matched a search. */
  children?: React.ReactNode;
  className?: string;
}

/** Compact, thumb-friendly song row used in all song lists. */
export function SongListItem({
  href,
  title,
  subtitle,
  coverUrl,
  children,
  className,
}: SongListItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex min-h-14 items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted active:bg-muted",
        className
      )}
    >
      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-primary/10">
        {coverUrl ? (
          <Image src={coverUrl} alt="" fill sizes="48px" className="object-cover" />
        ) : (
          <Music className="h-5 w-5 text-primary" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p dir="auto" className="truncate text-start font-medium">{title}</p>
        {subtitle && (
          <p dir="auto" className="truncate text-start text-sm text-muted-foreground">{subtitle}</p>
        )}
        {children}
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}

/** Vertical list wrapper with dividers. */
export function SongList({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("divide-y divide-border/60", className)}>{children}</div>;
}
