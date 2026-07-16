"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Music, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

interface SearchResult {
  songs: { id: string; title: string; slug: string; group: { name: string } | { name: string }[] }[];
  groups: { id: string; name: string; slug: string }[];
}

export function SearchCommand() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult>({ songs: [], groups: [] });
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults({ songs: [], groups: [] });
      return;
    }

    let cancelled = false;
    setLoading(true);

    const supabase = createClient();
    Promise.all([
      supabase
        .from("songs")
        .select("id, title, slug, group:groups!inner(name)")
        .textSearch("title", debouncedQuery, { type: "websearch" })
        .limit(10)
        .throwOnError(),
      supabase
        .from("groups")
        .select("id, name, slug")
        .textSearch("name", debouncedQuery, { type: "websearch" })
        .limit(10)
        .throwOnError(),
    ]).then(([songsRes, groupsRes]) => {
      if (!cancelled) {
        setResults({
          songs: (songsRes.data ?? []) as SearchResult["songs"],
          groups: (groupsRes.data ?? []) as SearchResult["groups"],
        });
        setLoading(false);
      }
    });

    return () => { cancelled = true; };
  }, [debouncedQuery]);

  const handleSelect = useCallback(
    (href: string) => {
      setOpen(false);
      setQuery("");
      router.push(href);
    },
    [router]
  );

  const isEmpty = !loading && results.songs.length === 0 && results.groups.length === 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="hidden md:inline-flex h-9 w-64 items-center justify-between rounded-lg border border-border bg-background px-3 text-sm text-muted-foreground hover:bg-muted">
        <span className="flex items-center gap-2">
          <Search className="h-4 w-4" />
          Cari lagu atau grup...
        </span>
        <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium">
          ⌘K
        </kbd>
      </DialogTrigger>
      <DialogContent className="top-[15%] max-w-lg -translate-y-0">
        <div className="space-y-4">
          <div className="flex items-center gap-3 border-b pb-4">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari lagu atau grup..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              autoFocus
            />
          </div>

          {loading && (
            <p className="py-4 text-center text-sm text-muted-foreground">
              Mencari...
            </p>
          )}

          {isEmpty && (
            <p className="py-4 text-center text-sm text-muted-foreground">
              Tidak ditemukan
            </p>
          )}

          {results.songs.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Lagu</p>
              {results.songs.map((song) => (
                <button
                  key={song.id}
                  onClick={() => handleSelect(`/lagu/${song.slug}`)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors",
                    "hover:bg-muted"
                  )}
                >
                  <Music className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{song.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {Array.isArray(song.group) ? song.group[0]?.name : song.group.name}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.groups.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Grup</p>
              {results.groups.map((group) => (
                <button
                  key={group.id}
                  onClick={() => handleSelect(`/grup/${group.slug}`)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors",
                    "hover:bg-muted"
                  )}
                >
                  <Users className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="font-medium">{group.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
