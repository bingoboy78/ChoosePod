// Which 3 episodes to show.
//  - Episodic shows: the 3 newest full episodes (trailers and bonus clips skipped).
//  - Serial shows (itunes:type = serial): the start of the latest season, in order,
//    because episode 47 of a story is a bad first listen.
// Stage 6 adds Claude-picked "entry episodes" on top of this honest baseline.

import type { FeedEpisode } from "./rss.ts";

export type PickMode = "latest" | "seasonStart";

export interface EpisodePick {
  mode: PickMode;
  season: number | null;
  episodes: FeedEpisode[];
}

const byDateDesc = (a: FeedEpisode, b: FeedEpisode) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "");
const byDateAsc = (a: FeedEpisode, b: FeedEpisode) => -byDateDesc(a, b);

export function pickEpisodes(all: FeedEpisode[], serial: boolean, count = 3): EpisodePick {
  const full = all.filter((e) => e.type === "full" && e.audioUrl && e.title);

  if (serial && full.length > 0) {
    const seasons = full.map((e) => e.season).filter((s): s is number => s !== null);
    const season = seasons.length ? Math.max(...seasons) : null;
    const pool = season === null ? full : full.filter((e) => e.season === season);
    const ordered = [...pool].sort((a, b) =>
      a.episode !== null && b.episode !== null && a.episode !== b.episode ? a.episode - b.episode : byDateAsc(a, b),
    );
    return { mode: "seasonStart", season, episodes: ordered.slice(0, count) };
  }

  return { mode: "latest", season: null, episodes: [...full].sort(byDateDesc).slice(0, count) };
}
