"use client";

import { useActionState } from "react";
import { createSong, updateSong } from "@/lib/mutations/songs";
import type { SongWithGroup } from "@/lib/types/database";

interface SongFormProps {
  groups: { id: string; name: string }[];
  song?: SongWithGroup | null;
}

export function SongForm({ groups, song }: SongFormProps) {
  const action = song ? updateSong.bind(null, song.id) : createSong;
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-6">
      {state && (
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {(state as { error?: string })?.error ?? "Gagal menyimpan lagu"}
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="title" className="text-sm font-medium">
          Judul Lagu
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          defaultValue={song?.title}
          className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="group_id" className="text-sm font-medium">
          Grup
        </label>
        <select
          id="group_id"
          name="group_id"
          required
          defaultValue={song?.group_id}
          className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Pilih grup...</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="album" className="text-sm font-medium">
            Album
          </label>
          <input
            id="album"
            name="album"
            type="text"
            defaultValue={song?.album ?? ""}
            className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="year" className="text-sm font-medium">
            Tahun
          </label>
          <input
            id="year"
            name="year"
            type="number"
            min={1900}
            max={new Date().getFullYear()}
            defaultValue={song?.year ?? ""}
            className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="lyrics" className="text-sm font-medium">
          Lirik
        </label>
        <textarea
          id="lyrics"
          name="lyrics"
          rows={12}
          required
          defaultValue={song?.lyrics ?? ""}
          className="block w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/80 disabled:opacity-50"
        >
          {pending ? "Menyimpan..." : song ? "Simpan Perubahan" : "Tambah Lagu"}
        </button>
        <a
          href="/admin/lagu"
          className="inline-flex h-9 items-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted"
        >
          Batal
        </a>
      </div>
    </form>
  );
}
