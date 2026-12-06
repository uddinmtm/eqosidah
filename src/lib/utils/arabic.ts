/** Arabic text helpers shared by server and client components. */

const ARABIC_LETTER = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
// Harakat, Quranic annotation marks, superscript alef, tatweel.
// Must stay in sync with normalize_arabic() in supabase/migrations/005_arabic_search.sql.
const ARABIC_MARK = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/;
const LETTER_FOLD: Record<string, string> = {
  "أ": "ا",
  "إ": "ا",
  "آ": "ا",
  "ٱ": "ا",
  "ى": "ي",
  "ة": "ه",
};

export function hasArabic(text: string): boolean {
  return ARABIC_LETTER.test(text);
}

/** Lowercase, strip harakat/tatweel and fold letter variants (for matching). */
export function normalizeArabic(text: string): string {
  let out = "";
  for (const ch of text) {
    if (ARABIC_MARK.test(ch)) continue;
    out += LETTER_FOLD[ch] ?? ch.toLowerCase();
  }
  return out;
}

/**
 * Find `query` in `text` ignoring harakat and letter variants.
 * Returns [start, end) indexes into the original `text`, or null.
 */
export function findIgnoringHarakat(text: string, query: string): [number, number] | null {
  const needle = normalizeArabic(query.trim());
  if (!needle) return null;

  // Build normalised haystack with a map back to original UTF-16 indexes.
  let hay = "";
  const map: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ARABIC_MARK.test(ch)) continue;
    const folded = LETTER_FOLD[ch] ?? ch.toLowerCase();
    for (let k = 0; k < folded.length; k++) map.push(i);
    hay += folded;
  }

  const at = hay.indexOf(needle);
  if (at === -1) return null;

  const start = map[at];
  let end = map[at + needle.length - 1] + 1;
  // Keep trailing harakat attached to the last matched letter.
  while (end < text.length && ARABIC_MARK.test(text[end])) end++;
  return [start, end];
}
