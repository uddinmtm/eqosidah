import { createClient } from "@/lib/supabase/server";
import { SongCard } from "@/components/shared/song-card";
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
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12">
      <div>
        <h1 className="text-3xl font-bold">Semua Lagu</h1>
        <p className="mt-1 text-muted-foreground">
          {count ?? 0} lagu tersedia
        </p>
      </div>

      {songs && songs.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {songs.map((song) => (
              <SongCard key={song.id} song={song} />
            ))}
          </div>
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
