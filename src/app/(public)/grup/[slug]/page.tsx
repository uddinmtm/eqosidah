import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { decodeSlug } from "@/lib/utils/slug";
import { SongList, SongListItem } from "@/components/shared/song-list-item";

export const revalidate = 3600;

export async function generateStaticParams() {
  const { createBrowserClient } = await import("@supabase/ssr");
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data } = await supabase.from("groups").select("slug");
  return (data ?? []).map((g) => ({ slug: g.slug }));
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}) {
  const slug = decodeSlug((await props.params).slug);
  const supabase = await createClient();
  const { data: group } = await supabase
    .from("groups")
    .select("name")
    .eq("slug", slug)
    .single();

  if (!group) return { title: "Grup tidak ditemukan" };

  return {
    title: group.name,
    description: `Koleksi lagu dari grup qosidah ${group.name}`,
  };
}

export default async function GroupDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const slug = decodeSlug((await props.params).slug);
  const supabase = await createClient();

  const { data: group } = await supabase
    .from("groups")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!group) notFound();

  const { data: songs } = await supabase
    .from("songs")
    .select("*, group:groups(id, name, slug)")
    .eq("group_id", group.id)
    .order("title")
    .throwOnError();

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-6 md:py-10">
      <nav className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
        <Link href="/" className="hover:text-foreground transition-colors">
          Beranda
        </Link>
        <span>/</span>
        <Link href="/grup" className="hover:text-foreground transition-colors">
          Grup
        </Link>
        <span>/</span>
        <bdi className="text-foreground font-medium">{group.name}</bdi>
      </nav>

      <div className="flex items-center gap-4">
        <div className="relative h-16 w-16 shrink-0 md:h-24 md:w-24 overflow-hidden rounded-full bg-muted">
          {group.image_url ? (
            <Image
              src={group.image_url}
              alt={group.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 64px, 96px"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
              <Users className="h-10 w-10 text-muted-foreground" />
            </div>
          )}
        </div>
        <div>
          <h1 dir="auto" className="text-start text-2xl font-bold md:text-3xl">{group.name}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {songs?.length ?? 0} lagu
          </p>
        </div>
      </div>
      {group.description && (
        <p dir="auto" className="text-start text-sm text-muted-foreground md:text-base">{group.description}</p>
      )}

      <section className="space-y-2">
        <h2 className="px-2 text-base font-semibold">Daftar Lagu</h2>
        {songs && songs.length > 0 ? (
          <SongList>
            {songs.map((song) => (
              <SongListItem
                key={song.id}
                href={`/lagu/${song.slug}`}
                title={song.title}
                subtitle={[song.album, song.year].filter(Boolean).join(" · ") || null}
                coverUrl={song.cover_url}
              />
            ))}
          </SongList>
        ) : (
          <p className="text-muted-foreground">Belum ada lagu dari grup ini.</p>
        )}
      </section>
    </div>
  );
}
