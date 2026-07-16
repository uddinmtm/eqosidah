import { createClient } from "@/lib/supabase/server";
import { SongCard } from "@/components/shared/song-card";
import { GroupCard } from "@/components/shared/group-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Search } from "lucide-react";

export const dynamic = "force-dynamic";

async function SearchResults({ q }: { q: string }) {
  const supabase = await createClient();

  const [songsRes, groupsRes] = await Promise.all([
    supabase
      .from("songs")
      .select("*, group:groups(id, name, slug)")
      .textSearch("title", q, { type: "websearch" })
      .limit(10)
      .throwOnError(),
    supabase
      .from("groups")
      .select("*")
      .textSearch("name", q, { type: "websearch" })
      .limit(10)
      .throwOnError(),
  ]);

  const songs = songsRes.data ?? [];
  const groups = groupsRes.data ?? [];
  const totalResults = songs.length + groups.length;

  if (totalResults === 0) {
    return (
      <EmptyState
        icon={Search}
        title="Tidak ditemukan"
        description={`Tidak ada hasil untuk "${q}". Coba kata kunci lain.`}
      />
    );
  }

  return (
    <div className="space-y-10">
      <p className="text-muted-foreground">
        Hasil untuk: &ldquo;<strong>{q}</strong>&rdquo; ({totalResults} hasil)
      </p>

      {songs.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Lagu</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {songs.map((song) => (
              <SongCard key={song.id} song={song} />
            ))}
          </div>
        </section>
      )}

      {groups.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Grup</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {groups.map((group) => (
              <GroupCard key={group.id} group={group} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default async function SearchPage(props: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await props.searchParams;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12">
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Pencarian</h1>
        <form action="/pencarian" method="GET" className="flex gap-3">
          <input
            name="q"
            type="text"
            defaultValue={q ?? ""}
            placeholder="Cari lagu atau grup..."
            autoFocus
            className="block flex-1 rounded-lg border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/80"
          >
            <Search className="h-4 w-4" />
            Cari
          </button>
        </form>
      </div>

      {q ? <SearchResults q={q} /> : (
        <EmptyState
          icon={Search}
          title="Cari lagu atau grup"
          description="Ketikkan kata kunci untuk mencari lagu atau grup qosidah."
        />
      )}
    </div>
  );
}
