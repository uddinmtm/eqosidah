import { createClient } from "@/lib/supabase/server";
import { SongList, SongListItem } from "@/components/shared/song-list-item";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { Music } from "lucide-react";

export const revalidate = 60;

const PAGE_SIZE = 12;

export default async function SongListPage(props: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await props.searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const supabase = await createClient();

  const [{ count }, { data: songs }] = await Promise.all([
    supabase
      .from("songs")
      .select("*", { count: "exact", head: true }),
    supabase
      .from("songs")
      .select("*, group:groups(id, name, slug)")
      .order("created_at", { ascending: false })
      .range((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE - 1)
      .throwOnError(),
  ]);

  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE);

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-6 md:py-10">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Semua Lagu</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {count ?? 0} lagu tersedia
        </p>
      </div>

      {songs && songs.length > 0 ? (
        <>
          <SongList>
            {songs.map((song) => (
              <SongListItem
                key={song.id}
                href={`/lagu/${song.slug}`}
                title={song.title}
                subtitle={song.group.name}
                coverUrl={song.cover_url}
              />
            ))}
          </SongList>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            basePath="/lagu"
          />
        </>
      ) : (
        <EmptyState
          icon={Music}
          title="Belum ada lagu"
          description="Lagu akan muncul setelah ditambahkan oleh admin."
        />
      )}
    </div>
  );
}
