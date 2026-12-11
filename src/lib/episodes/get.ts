import "server-only";
import { cacheLife } from "next/cache";
import { pickEpisodes, type EpisodePick } from "./pick";
import { fetchFeed, parseEpisodes } from "./rss";

/**
 * The 3 episodes to show for a podcast, cached for hours per feed.
 * A failure throws (and is not cached), so "Retry" really asks the feed again.
 */
export async function getEpisodePick(feedUrl: string, serial: boolean): Promise<EpisodePick> {
  "use cache";
  cacheLife("hours");

  const xml = await fetchFeed(feedUrl, { wholeFeed: serial });
  const pick = pickEpisodes(parseEpisodes(xml), serial);
  if (pick.episodes.length === 0) throw new Error(`No playable episodes in ${feedUrl}`);
  return pick;
}
