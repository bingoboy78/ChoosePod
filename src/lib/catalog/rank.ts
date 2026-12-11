// Ranking rules, kept pure so they can be tested without the network.
//
// Popular  = the highest Apple chart positions in the topic's genre (for that language's country).
// Emerging = shows that are still young (≤ 40 episodes) and alive, best chart position first,
//            then search finds. Not "below the median": a big old show is never "emerging".

import { feedLangMatches } from "./feed.ts";
import { scriptOf } from "./text.ts";
import type { ContentLang } from "./types.ts";

export const ALIVE_DAYS = 180;
export const YOUNG_MAX_EPISODES = 40;
export const GROUP_SIZE = 5;

export function isAlive(lastEpisodeAt: string | null, now: Date, days = ALIVE_DAYS): boolean {
  if (!lastEpisodeAt) return false;
  const t = Date.parse(lastEpisodeAt);
  return Number.isFinite(t) && now.getTime() - t <= days * 864e5;
}

export function isYoung(episodeCount: number): boolean {
  return episodeCount > 0 && episodeCount <= YOUNG_MAX_EPISODES;
}

/**
 * Is the show in the wanted language?
 * The alphabet of the title/host is strong evidence for Hebrew and Russian;
 * the feed's <language> settles Latin-titled shows (Israeli shows are often tagged "en" by mistake,
 * so for Hebrew the alphabet wins over the tag).
 */
export function matchesLanguage(
  text: string,
  feedLanguage: string | null,
  lang: ContentLang,
): boolean {
  const script = scriptOf(text);
  const feed = feedLangMatches(feedLanguage, lang); // true / false / null (unknown)

  switch (lang) {
    case "he":
      return script === "he" || feed === true;
    case "ru":
      // Cyrillic is shared with Ukrainian, Belarusian, Kazakh…: a known non-ru tag excludes
      if (feed === false) return false;
      return script === "ru" || feed === true;
    case "en":
      return script === "latin" && feed !== false;
  }
}

export interface Ranked<T> {
  item: T;
  chartRank: number | null;
  episodeCount: number;
}

/** Merge chart lists of several genres: each show keeps its best position. */
export function mergeCharts(lists: { id: string; rank: number }[][]): Map<string, number> {
  const best = new Map<string, number>();
  for (const list of lists) {
    for (const { id, rank } of list) {
      const prev = best.get(id);
      if (prev === undefined || rank < prev) best.set(id, rank);
    }
  }
  return best;
}

/** Chart entries first (by position), then search finds in their original order. */
export function orderCandidates<T>(list: Ranked<T>[]): Ranked<T>[] {
  return list
    .map((r, i) => ({ r, i }))
    .sort((a, b) => {
      const ra = a.r.chartRank ?? Infinity;
      const rb = b.r.chartRank ?? Infinity;
      return ra === rb ? a.i - b.i : ra - rb;
    })
    .map(({ r }) => r);
}

/**
 * Split already-qualified candidates (right language, alive), in ranking order,
 * into up to 5 popular and up to 5 emerging. A show is never in both groups.
 */
export function splitPopularEmerging<T>(
  ordered: Ranked<T>[],
  size = GROUP_SIZE,
): { popular: Ranked<T>[]; emerging: Ranked<T>[] } {
  const popular = ordered.slice(0, size);
  const emerging = ordered.slice(size).filter((r) => isYoung(r.episodeCount)).slice(0, size);
  return { popular, emerging };
}

export function isComplete(popular: number, emerging: number, size = GROUP_SIZE): boolean {
  return popular >= size && emerging >= size;
}
