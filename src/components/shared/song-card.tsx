import Image from "next/image";
import Link from "next/link";
import { Music } from "lucide-react";
import type { SongWithGroup } from "@/lib/types/database";
import { cn } from "@/lib/utils";

interface SongCardProps {
  song: SongWithGroup;
  className?: string;
}

export function SongCard({ song, className }: SongCardProps) {
  return (
    <Link
      href={`/lagu/${song.slug}`}
      className={cn("group block space-y-3 rounded-lg border p-3 transition-shadow hover:shadow-md", className)}
    >
      <div className="relative aspect-square overflow-hidden rounded-md bg-muted">
        {song.cover_url ? (
          <Image
            src={song.cover_url}
            alt={song.title}
            fill
            className="object-cover transition-transform group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
            <Music className="h-10 w-10 text-muted-foreground" />
          </div>
        )}
      </div>
      <div className="space-y-1">
        <h3 className="line-clamp-1 font-semibold">{song.title}</h3>
        <p className="text-sm text-muted-foreground">{song.group.name}</p>
      </div>
    </Link>
  );
}
