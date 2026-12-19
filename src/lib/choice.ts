// A visitor's own topics (1 to 5), remembered on their device only: no login.

import { TOPICS } from "./topics.ts";

export const MY_TOPICS_COOKIE = "my-topics";
export const MAX_TOPICS = 5;
export const ONE_YEAR = 60 * 60 * 24 * 365;

const KNOWN = new Set(TOPICS.map((t) => t.slug));

/**
 * "history,money" → ["history","money"]. Unknown slugs and repeats are dropped, the order is kept,
 * and anything past the 5th topic is cut, so a hand-edited cookie or URL can't break the page.
 */
export function parseTopics(raw: string | string[] | undefined | null): string[] {
  const value = Array.isArray(raw) ? raw.join(",") : (raw ?? "");
  const out: string[] = [];
  for (const part of value.split(",")) {
    const slug = part.trim().toLowerCase();
    if (KNOWN.has(slug) && !out.includes(slug)) out.push(slug);
    if (out.length === MAX_TOPICS) break;
  }
  return out;
}

/** Toggle a topic in the picker; adding a 6th is refused (the list comes back unchanged). */
export function toggleTopic(selected: readonly string[], slug: string): string[] {
  if (selected.includes(slug)) return selected.filter((s) => s !== slug);
  if (selected.length >= MAX_TOPICS) return [...selected];
  return [...selected, slug];
}
