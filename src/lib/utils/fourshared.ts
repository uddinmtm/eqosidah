/** 4shared link helper for the optional per-song audio link. */

/** Accepted host → stored host. 4s.io is 4shared's short domain. */
const HOSTS = new Map([
  ["4shared.com", "www.4shared.com"],
  ["www.4shared.com", "www.4shared.com"],
  ["m.4shared.com", "www.4shared.com"],
  ["4s.io", "www.4s.io"],
  ["www.4s.io", "www.4s.io"],
]);

/**
 * Accepts 4shared share links (/mp3/<id>/<name>.html, /s/<id>, …) and returns
 * the form stored in songs.fourshared_url (matches the DB CHECK constraint):
 * https, www host, no query or hash. Returns null if it isn't a 4shared file link.
 */
export function canonicalFourSharedUrl(input: string): string | null {
  let url: URL;
  try {
    const raw = input.trim();
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  const host = HOSTS.get(url.hostname);
  if (!host) return null;
  if (!/^\/[^/]+\/[^/]/.test(url.pathname)) return null;
  return `https://${host}${url.pathname}`;
}
