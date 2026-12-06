import type { Metadata } from "next";
import { searchAll } from "@/lib/queries/search";
import { LiveSearch } from "@/components/search/live-search";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Pencarian" };

export default async function SearchPage(props: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await props.searchParams;
  const results = await searchAll(q);

  return (
    <div className="mx-auto max-w-2xl px-4 pb-8 pt-4 md:pt-10">
      <h1 className="sr-only">Pencarian</h1>
      <LiveSearch initialQuery={q} initialResults={results} autoFocus={!q}>
        <p className="px-2 py-6 text-center text-sm text-muted-foreground">
          Cari berdasarkan judul lagu, nama grup, atau potongan lirik.
        </p>
      </LiveSearch>
    </div>
  );
}
