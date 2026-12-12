import { test } from "node:test";
import assert from "node:assert/strict";
import { chooseEpisode, shuffle } from "./lucky.ts";
import type { EpisodePick } from "./pick.ts";
import type { FeedEpisode } from "./rss.ts";

const ep = (id: string, audio = true): FeedEpisode => ({
  id,
  title: id,
  publishedAt: null,
  durationMinutes: null,
  description: "",
  audioUrl: audio ? `https://x/${id}.mp3` : null,
  season: null,
  episode: null,
  type: "full",
});

/** Replays fixed numbers in [0, 1) */
const seq = (...values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length];
};

test("shuffle: same items, new order, input untouched", () => {
  const input = [1, 2, 3, 4];
  const out = shuffle(input, seq(0));
  assert.deepEqual([...out].sort(), [1, 2, 3, 4]);
  assert.notDeepEqual(out, input);
  assert.deepEqual(input, [1, 2, 3, 4]);
});

test("chooseEpisode: episodic gives any fresh episode", () => {
  const pick: EpisodePick = { mode: "latest", season: null, episodes: [ep("a"), ep("b"), ep("c")] };
  assert.equal(chooseEpisode(pick, () => 0)?.id, "a");
  assert.equal(chooseEpisode(pick, () => 0.99)?.id, "c");
});

test("chooseEpisode: serial always starts from the first episode", () => {
  const pick: EpisodePick = { mode: "seasonStart", season: 3, episodes: [ep("s3e1"), ep("s3e2")] };
  assert.equal(chooseEpisode(pick, () => 0.99)?.id, "s3e1");
});

test("chooseEpisode: skips items without audio, null when none", () => {
  const pick: EpisodePick = { mode: "latest", season: null, episodes: [ep("a", false), ep("b")] };
  assert.equal(chooseEpisode(pick, () => 0)?.id, "b");
  assert.equal(chooseEpisode({ ...pick, episodes: [ep("a", false)] }), null);
});
