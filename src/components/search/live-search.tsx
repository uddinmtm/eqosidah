"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Search, Users, X } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import { SongList, SongListItem } from "@/components/shared/song-list-item";
import type { SearchResults } from "@/lib/types/database";
import { findIgnoringHarakat } from "@/lib/utils/arabic";

const MIN_QUERY_LENGTH = 2;
const EMPTY: SearchResults = { songs: [], groups: [] };

interface LiveSearchProps {
  initialQuery?: string;
  initialResults?: SearchResults;
  autoFocus?: boolean;
  /** Rendered while the query is empty (e.g. popular/latest songs). */
  children?: React.ReactNode;
}

/** Highlights `query` in `text`, ignoring harakat (lyrics are vocalised, queries usually aren't). */
function Highlight({ text, query }: { text: string; query: string }) {
  const range = findIgnoringHarakat(text, query);
  if (!range) return <>{text}</>;
  const [start, end] = range;
  return (
    <>
      {text.slice(0, start)}
      <mark className="rounded-sm bg-primary/15 text-foreground">{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
}

export function LiveSearch({
  initialQuery = "",
  initialResults,
  autoFocus,
  children,
}: LiveSearchProps) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResults>(initialResults ?? EMPTY);
  const [resultsFor, setResultsFor] = useState(initialResults ? initialQuery.trim() : "");
  const [failedQuery, setFailedQuery] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query.trim(), 250);

  useEffect(() => {
    if (
      debouncedQuery.length < MIN_QUERY_LENGTH ||
      debouncedQuery === resultsFor ||
      debouncedQuery === failedQuery
    )
      return;

    const controller = new AbortController();
    fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(res)))
      .then((data: SearchResults) => {
        setResults(data);
        setResultsFor(debouncedQuery);
      })
      .catch((err) => {
        if (err?.name !== "AbortError") setFailedQuery(debouncedQuery);
      });

    return () => controller.abort();
  }, [debouncedQuery, resultsFor, failedQuery]);

  const trimmed = query.trim();
  const active = trimmed.length >= MIN_QUERY_LENGTH;
  const error = active && failedQuery === trimmed;
  const loading = active && trimmed !== resultsFor && !error;
  const hasResults = results.songs.length > 0 || results.groups.length > 0;

  return (
    <div className="space-y-4">
      <form action="/pencarian" method="GET" role="search" className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <input
          ref={inputRef}
          name="q"
          type="search"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          dir="auto"
          autoFocus={autoFocus}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Judul, grup, atau potongan lirik…"
          aria-label="Cari lagu"
          className="h-14 w-full rounded-2xl border border-border bg-card pl-12 pr-12 text-start text-base shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Hapus pencarian"
            className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <X className="h-5 w-5" />}
          </button>
        )}
      </form>

      {!active && children}

      {active && error && (
        <p className="py-6 text-center text-sm text-muted-foreground">
          Pencarian gagal. Periksa koneksi lalu coba lagi.
        </p>
      )}

      {active && !error && !loading && !hasResults && (
        <div className="py-8 text-center">
          <p className="font-medium">Tidak ditemukan &ldquo;<bdi>{trimmed}</bdi>&rdquo;</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Coba kata lain, atau ketik potongan lirik yang kamu ingat.
          </p>
        </div>
      )}

      {active && hasResults && (
        <div className={loading ? "opacity-60 transition-opacity" : "transition-opacity"}>
          {results.songs.length > 0 && (
            <section>
              <h2 className="px-2 pb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Lagu
              </h2>
              <SongList>
                {results.songs.map((song) => (
                  <SongListItem
                    key={song.id}
                    href={`/lagu/${song.slug}`}
                    title={song.title}
                    subtitle={song.group_name}
                    coverUrl={song.cover_url}
                  >
                    {song.match_field === "lyrics" && song.snippet && (
                      <p dir="auto" className="mt-0.5 line-clamp-1 text-start text-sm text-muted-foreground">
                        <Highlight text={song.snippet} query={resultsFor} />
                      </p>
                    )}
                  </SongListItem>
                ))}
              </SongList>
            </section>
          )}

          {results.groups.length > 0 && (
            <section className="mt-4">
              <h2 className="px-2 pb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Grup
              </h2>
              <div className="flex flex-wrap gap-2 px-2">
                {results.groups.map((group) => (
                  <Link
                    key={group.id}
                    href={`/grup/${group.slug}`}
                    className="inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium hover:bg-muted"
                  >
                    <Users className="h-4 w-4 text-primary" />
                    <bdi>{group.name}</bdi>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
