"use client";

import { useActionState } from "react";
import { createSong, updateSong } from "@/lib/mutations/songs";
import type { SongWithGroup } from "@/lib/types/database";
import { Field, FormActions, FormError, inputClass, mixedDirectionClass } from "@/components/forms/form-fields";

interface SongFormProps {
  groups: { id: string; name: string }[];
  song?: SongWithGroup | null;
}

export function SongForm({ groups, song }: SongFormProps) {
  const action = song ? updateSong.bind(null, song.id) : createSong;
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-5">
      <FormError message={state?.error} />

      <Field label="Judul Lagu" htmlFor="title">
        <input
          id="title"
          name="title"
          type="text"
          required
          autoCapitalize="words"
          dir="auto"
          defaultValue={song?.title}
          className={inputClass}
        />
      </Field>

      <Field label="Grup" htmlFor="group_id">
        <select
          id="group_id"
          name="group_id"
          required
          defaultValue={song?.group_id}
          className={inputClass}
        >
          <option value="">Pilih grup...</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-[1fr_7rem] gap-3">
        <Field label="Album" htmlFor="album">
          <input
            id="album"
            name="album"
            type="text"
            dir="auto"
            defaultValue={song?.album ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="Tahun" htmlFor="year">
          <input
            id="year"
            name="year"
            type="number"
            inputMode="numeric"
            min={1900}
            max={new Date().getFullYear()}
            defaultValue={song?.year ?? ""}
            className={inputClass}
          />
        </Field>
      </div>

      <Field
        label="Link YouTube (opsional)"
        htmlFor="youtube_url"
        hint="Rekaman referensi bacaan lirik. Tempel link dari tombol Bagikan di YouTube; waktu mulai (t=) ikut disimpan."
      >
        <input
          id="youtube_url"
          name="youtube_url"
          type="text"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="https://youtu.be/…"
          defaultValue={song?.youtube_url ?? ""}
          className={inputClass}
        />
      </Field>

      <Field
        label="Link 4shared (opsional)"
        htmlFor="fourshared_url"
        hint="File audio lagu. Tempel link halaman file dari 4shared."
      >
        <input
          id="fourshared_url"
          name="fourshared_url"
          type="text"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="https://www.4s.io/mp3/…"
          defaultValue={song?.fourshared_url ?? ""}
          className={inputClass}
        />
      </Field>

      <Field label="Lirik" htmlFor="lyrics">
        <textarea
          id="lyrics"
          name="lyrics"
          required
          dir="auto"
          spellCheck={false}
          defaultValue={song?.lyrics ?? ""}
          className={`${inputClass} ${mixedDirectionClass} min-h-[50vh] !text-lg leading-loose`}
        />
      </Field>

      <FormActions
        pending={pending}
        submitLabel={song ? "Simpan Perubahan" : "Tambah Lagu"}
        cancelHref="/admin/lagu"
      />
    </form>
  );
}
