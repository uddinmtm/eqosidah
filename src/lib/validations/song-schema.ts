import { z } from "zod";

export const songSchema = z.object({
  group_id: z.string().uuid("Group harus dipilih"),
  title: z
    .string()
    .min(1, "Judul lagu harus diisi")
    .max(255, "Judul maksimal 255 karakter"),
  lyrics: z
    .string()
    .min(1, "Lirik lagu harus diisi"),
  album: z.string().max(255).nullable().optional(),
  year: z
    .number()
    .int()
    .min(1900, "Tahun tidak valid")
    .max(new Date().getFullYear(), "Tahun tidak valid")
    .nullable()
    .optional(),
  cover: z.instanceof(File).optional(),
});

export type SongInput = z.infer<typeof songSchema>;
