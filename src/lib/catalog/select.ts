// Which content languages to show, and how to mix several of them in one list.

import { CONTENT_LANGS, type CatalogPodcast, type ContentLang } from "./types.ts";

export const CONTENT_LANGS_COOKIE = "content-langs";

// Native names: a Hebrew speaker looks for "עברית", not for its translation
export const CONTENT_LANG_NATIVE: Record<ContentLang, string> = { en: "English", he: "עברית", ru: "Русский" };

/** "en,he" → ["en","he"]; unknown codes dropped, order kept as in CONTENT_LANGS. */
export function parseContentLangs(raw: string | string[] | undefined | null): ContentLang[] {
  const value = Array.isArray(raw) ? raw.join(",") : (raw ?? "");
  const wanted = new Set(value.split(",").map((s) => s.trim().toLowerCase()));
  return CONTENT_LANGS.filter((l) => wanted.has(l));
}

/**
 * Chart positions are per country, so lists in different languages can't be compared directly.
 * Take turns instead: #1 of each language, then #2 of each, … up to `size`.
 */
export function interleave(lists: CatalogPodcast[][], size = 5): CatalogPodcast[] {
  const out: CatalogPodcast[] = [];
  const seen = new Set<string>();
  const longest = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < longest && out.length < size; i++) {
    for (const list of lists) {
      const p = list[i];
      if (p && !seen.has(p.id) && out.length < size) {
        seen.add(p.id);
        out.push(p);
      }
    }
  }
  return out;
}
