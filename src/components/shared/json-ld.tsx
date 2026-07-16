interface SongJsonLdProps {
  title: string;
  artistName: string;
  url: string;
  image?: string | null;
  album?: string | null;
  year?: number | null;
}

export function SongJsonLd({
  title,
  artistName,
  url,
  image,
  album,
  year,
}: SongJsonLdProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "MusicRecording",
    name: title,
    url,
    byArtist: {
      "@type": "MusicGroup",
      name: artistName,
    },
    ...(album && { inAlbum: { "@type": "MusicAlbum", name: album } }),
    ...(image && { image }),
    ...(year && { datePublished: String(year) }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
