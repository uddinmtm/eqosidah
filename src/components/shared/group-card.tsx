import Image from "next/image";
import Link from "next/link";
import { Users } from "lucide-react";
import type { Group } from "@/lib/types/database";
import { cn } from "@/lib/utils";

interface GroupCardProps {
  group: Group;
  songCount?: number;
  className?: string;
}

export function GroupCard({ group, songCount, className }: GroupCardProps) {
  return (
    <Link
      href={`/grup/${group.slug}`}
      className={cn(
        "group flex flex-col items-center gap-2 rounded-lg border p-4 text-center transition-colors hover:bg-muted active:bg-muted md:p-6",
        className
      )}
    >
      <div className="relative h-16 w-16 overflow-hidden rounded-full bg-muted md:h-20 md:w-20">
        {group.image_url ? (
          <Image
            src={group.image_url}
            alt={group.name}
            fill
            className="object-cover"
            sizes="80px"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
            <Users className="h-8 w-8 text-muted-foreground" />
          </div>
        )}
      </div>
      <div>
        <h3 dir="auto" className="line-clamp-2 text-sm font-semibold transition-colors group-hover:text-primary md:text-base">
          {group.name}
        </h3>
        {songCount !== undefined && (
          <p className="text-sm text-muted-foreground">
            {songCount} lagu
          </p>
        )}
      </div>
    </Link>
  );
}
