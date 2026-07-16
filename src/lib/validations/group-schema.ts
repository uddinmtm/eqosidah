import { z } from "zod";

export const groupSchema = z.object({
  name: z
    .string()
    .min(1, "Nama grup harus diisi")
    .max(255, "Nama grup maksimal 255 karakter"),
  description: z.string().nullable().optional(),
  image: z.instanceof(File).optional(),
});

export type GroupInput = z.infer<typeof groupSchema>;
