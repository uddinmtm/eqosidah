export type SupabaseResponse<T> =
  | { data: T; error: null }
  | { data: null; error: string };

export function handleSupabaseError(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "Terjadi kesalahan yang tidak diketahui";
}

export function successResponse<T>(data: T): SupabaseResponse<T> {
  return { data, error: null };
}

export function errorResponse(error: unknown): SupabaseResponse<never> {
  return { data: null, error: handleSupabaseError(error) };
}
