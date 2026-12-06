const ARABIC_MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;

/**
 * URL slug that keeps Arabic (and other non-Latin) letters, e.g.
 * "صَلَوَاتُ النَّبِيِّ" → "صلوات-النبي", "Deen Assalam" → "deen-assalam".
 * Harakat are dropped so slugs stay short and typeable.
 */
export function generateSlug(text: string): string {
  return text
    .normalize("NFKC")
    .replace(ARABIC_MARKS, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Route params for non-ASCII slugs arrive percent-encoded; decode them safely. */
export function decodeSlug(slug: string): string {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}
