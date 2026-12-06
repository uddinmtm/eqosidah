import type { MetadataRoute } from "next";

const BASE_URL = "https://e-qosidah.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { createBrowserClient } = await import("@supabase/ssr");
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [{ data: songs }, { data: groups }] = await Promise.all([
    supabase.from("songs").select("slug, updated_at"),
    supabase.from("groups").select("slug, updated_at"),
  ]);

  const songEntries = (songs ?? []).map((s) => ({
    url: `${BASE_URL}/lagu/${encodeURIComponent(s.slug)}`,
    lastModified: s.updated_at,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const groupEntries = (groups ?? []).map((g) => ({
    url: `${BASE_URL}/grup/${encodeURIComponent(g.slug)}`,
    lastModified: g.updated_at,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${BASE_URL}/lagu`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/grup`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.7,
    },
    ...songEntries,
    ...groupEntries,
  ];
}
