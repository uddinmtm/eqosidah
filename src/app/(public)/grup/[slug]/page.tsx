import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Music, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SongCard } from "@/components/shared/song-card";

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
  const { slug } = await props.params;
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
  const { slug } = await props.params;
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
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12">
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors">
          Beranda
        </Link>
        <span>/</span>
        <Link href="/grup" className="hover:text-foreground transition-colors">
          Grup
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">{group.name}</span>
      </nav>

      <div className="flex flex-col items-center gap-6 text-center md:flex-row md:text-left">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full bg-muted">
          {group.image_url ? (
            <Image
              src={group.image_url}
              alt={group.name}
              fill
              className="object-cover"
              sizes="96px"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
              <Users className="h-10 w-10 text-muted-foreground" />
            </div>
          )}
        </div>
        <div>
          <h1 className="text-3xl font-bold">{group.name}</h1>
          <p className="mt-1 text-muted-foreground">
            {songs?.length ?? 0} lagu
          </p>
          {group.description && (
            <p className="mt-2 max-w-xl text-muted-foreground">
              {group.description}
            </p>
          )}
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Daftar Lagu</h2>
        {songs && songs.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {songs.map((song) => (
              <SongCard key={song.id} song={song} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">Belum ada lagu dari grup ini.</p>
        )}
      </section>
    </div>
  );
}
