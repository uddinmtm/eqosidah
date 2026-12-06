"use client";

import { useState } from "react";
import Image from "next/image";
import { ExternalLink, Play } from "lucide-react";
import { youTubeEmbedUrl, youTubeThumbnail, type YouTubeRef } from "@/lib/utils/youtube";

interface YouTubeReferenceProps {
  video: YouTubeRef;
  url: string;
  title: string;
}

/**
 * Click-to-load YouTube player: shows only a thumbnail until tapped, so the
 * ~1 MB YouTube player never loads for readers who don't need it.
 */
export function YouTubeReference({ video, url, title }: YouTubeReferenceProps) {
  const [playing, setPlaying] = useState(false);

  return (
    <section aria-label="Referensi bacaan" className="space-y-2">
      <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
        {playing ? (
          <iframe
            src={youTubeEmbedUrl(video)}
            title={`Referensi bacaan: ${title}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 h-full w-full"
            aria-label={`Putar referensi bacaan ${title}`}
          >
            <Image
              src={youTubeThumbnail(video.id)}
              alt=""
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 672px"
              className="object-cover opacity-90 transition-opacity group-hover:opacity-100"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-transform group-active:scale-95">
              <Play className="ml-1 h-7 w-7 fill-current" />
            </span>
            <span className="absolute bottom-3 left-3 text-sm font-medium text-white">
              Putar referensi bacaan
            </span>
          </button>
        )}
      </div>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-10 items-center gap-1.5 px-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ExternalLink className="h-4 w-4" />
        Buka di aplikasi YouTube
      </a>
    </section>
  );
}
