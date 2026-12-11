import { test } from "node:test";
import assert from "node:assert/strict";
import { parseDuration, parseEpisodes, type FeedEpisode } from "./rss.ts";
import { pickEpisodes } from "./pick.ts";

test("parseDuration: hh:mm:ss, mm:ss, seconds, junk", () => {
  assert.equal(parseDuration("1:02:30"), 63);
  assert.equal(parseDuration("45:10"), 45);
  assert.equal(parseDuration("3600"), 60);
  assert.equal(parseDuration("20"), 1); // under a minute still shows as 1
  assert.equal(parseDuration("n/a"), null);
  assert.equal(parseDuration(null), null);
});

test("parseEpisodes reads the fields we show", () => {
  const xml = `<rss><channel><title>Show</title>
    <item>
      <title><![CDATA[Ep 2: The &amp; case]]></title>
      <guid isPermaLink="false">abc-2</guid>
      <pubDate>Tue, 01 Dec 2026 05:00:00 GMT</pubDate>
      <itunes:duration>00:41:20</itunes:duration>
      <itunes:season>3</itunes:season><itunes:episode>2</itunes:episode>
      <description><![CDATA[<p>Part <b>two</b></p>]]></description>
      <enclosure url="https://cdn.example.com/ep2.mp3?a=1&amp;b=2" type="audio/mpeg" length="1"/>
    </item>
    <item><title>Trailer</title><itunes:episodeType>trailer</itunes:episodeType>
      <enclosure url="https://cdn.example.com/t.mp3"/></item>
  </channel></rss>`;
  const [ep, trailer] = parseEpisodes(xml);
  assert.equal(ep.title, "Ep 2: The & case");
  assert.equal(ep.id, "abc-2");
  assert.equal(ep.publishedAt, "2026-12-01T05:00:00.000Z");
  assert.equal(ep.durationMinutes, 41);
  assert.equal(ep.season, 3);
  assert.equal(ep.episode, 2);
  assert.equal(ep.description, "Part two");
  assert.equal(ep.audioUrl, "https://cdn.example.com/ep2.mp3?a=1&b=2");
  assert.equal(ep.type, "full");
  assert.equal(trailer.type, "trailer");
});

const ep = (id: string, date: string, extra: Partial<FeedEpisode> = {}): FeedEpisode => ({
  id,
  title: id,
  publishedAt: date,
  durationMinutes: 30,
  description: "",
  audioUrl: `https://x/${id}.mp3`,
  season: null,
  episode: null,
  type: "full",
  ...extra,
});

test("pickEpisodes: episodic → 3 newest full episodes", () => {
  const list = [
    ep("old", "2026-01-01"),
    ep("new", "2026-12-01"),
    ep("trailer", "2026-12-05", { type: "trailer" }),
    ep("mid", "2026-06-01"),
    ep("newer", "2026-12-03"),
  ];
  const pick = pickEpisodes(list, false);
  assert.equal(pick.mode, "latest");
  assert.deepEqual(pick.episodes.map((e) => e.id), ["newer", "new", "mid"]);
});

test("pickEpisodes: serial → start of the latest season, in episode order", () => {
  const list = [
    ep("s2e3", "2026-11-15", { season: 2, episode: 3 }),
    ep("s2e1", "2026-11-01", { season: 2, episode: 1 }),
    ep("s1e1", "2025-01-01", { season: 1, episode: 1 }),
    ep("s2e2", "2026-11-08", { season: 2, episode: 2 }),
    ep("s2e4", "2026-11-22", { season: 2, episode: 4 }),
  ];
  const pick = pickEpisodes(list, true);
  assert.equal(pick.mode, "seasonStart");
  assert.equal(pick.season, 2);
  assert.deepEqual(pick.episodes.map((e) => e.id), ["s2e1", "s2e2", "s2e3"]);
});

test("pickEpisodes: serial without season tags → oldest first", () => {
  const pick = pickEpisodes([ep("c", "2026-03-01"), ep("a", "2026-01-01"), ep("b", "2026-02-01")], true);
  assert.equal(pick.season, null);
  assert.deepEqual(pick.episodes.map((e) => e.id), ["a", "b", "c"]);
});

test("pickEpisodes: episodes without audio are skipped", () => {
  const pick = pickEpisodes([ep("a", "2026-01-01", { audioUrl: null }), ep("b", "2026-01-02")], false);
  assert.deepEqual(pick.episodes.map((e) => e.id), ["b"]);
});
