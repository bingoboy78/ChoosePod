// "Listen right now": one random episode from the podcasts a topic page shows.
// Pure functions; the random source is passed in so tests are deterministic.

import type { EpisodePick } from "./pick.ts";
import type { FeedEpisode } from "./rss.ts";

export type Random = () => number;

/** Fisher–Yates: a fresh random order, the input untouched. */
export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Which episode to offer from a podcast's pick:
 * a serial show always starts from its first episode (nobody wants chapter 5 of a story),
 * an episodic one gives any of its fresh episodes.
 */
export function chooseEpisode(pick: EpisodePick, random: Random = Math.random): FeedEpisode | null {
  const playable = pick.episodes.filter((e) => e.audioUrl);
  if (playable.length === 0) return null;
  if (pick.mode !== "latest") return playable[0];
  return playable[Math.floor(random() * playable.length)];
}
