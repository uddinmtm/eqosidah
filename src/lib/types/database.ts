export interface Group {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Song {
  id: string;
  group_id: string;
  title: string;
  slug: string;
  lyrics: string | null;
  album: string | null;
  year: number | null;
  play_count: number;
  cover_url: string | null;
  /** Canonical YouTube link used as a reading reference (migration 006). */
  youtube_url: string | null;
  /** Canonical 4shared audio link (migration 007). */
  fourshared_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface SongWithGroup extends Song {
  group: Pick<Group, "id" | "name" | "slug">;
}

export interface Admin {
  id: string;
  email: string;
  created_at: string;
}

export interface DashboardStats {
  totalSongs: number;
  totalGroups: number;
  recentSongs: number;
}

export interface SongSearchResult {
  id: string;
  title: string;
  slug: string;
  cover_url: string | null;
  album: string | null;
  year: number | null;
  group_name: string;
  group_slug: string;
  match_field: "title" | "group" | "lyrics";
  snippet: string | null;
}

export interface SearchResults {
  songs: SongSearchResult[];
  groups: Pick<Group, "id" | "name" | "slug" | "image_url">[];
}
