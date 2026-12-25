// Builds data/catalog.json: for every topic x content language, up to 5 popular and 5 emerging podcasts.
//
//   npm run catalog              fresh data (about 18-20 minutes for 39 topics: Apple allows ~20 calls a minute)
//   npm run catalog -- --cache   reuse Apple responses from .cache/apple while developing
//   ... --topics spike/x.ts --out spike/x.json   another topic list, for data spikes
//
// Sources: Apple genre charts per country (us / il / ru), Apple Lookup and Search, and the head of
// each show's RSS feed (language tag, serial flag, description). No API keys.

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { AppleClient, type AppleShow } from "../src/lib/catalog/apple.ts";
import { fetchFeedHead, type FeedHead } from "../src/lib/catalog/feed.ts";
import {
  GROUP_SIZE,
  isAlive,
  isComplete,
  isYoung,
  matchesLanguage,
  mergeCharts,
  orderCandidates,
  splitPopularEmerging,
  type Ranked,
} from "../src/lib/catalog/rank.ts";
import { cleanDescription } from "../src/lib/catalog/text.ts";
import {
  CONTENT_LANGS,
  type Catalog,
  type CatalogPodcast,
  type ContentLang,
  type PopularityStatus,
  type TopicCatalog,
} from "../src/lib/catalog/types.ts";
import { TOPICS, type Topic } from "../src/lib/topics.ts";

const COUNTRY: Record<ContentLang, string> = { en: "us", he: "il", ru: "ru" };
const MAX_CHECKED = 120; // feeds per topic we are willing to read
const FEED_BATCH = 8;

const root = path.resolve(import.meta.dirname, "..");
const useCache = process.argv.includes("--cache");

// Optional, for data spikes: --topics <module exporting TOPICS> --out <file>
function argValue(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
}
const topicsArg = argValue("--topics");
const TOPICS_IN_USE: Topic[] = topicsArg
  ? (await import(pathToFileURL(path.resolve(topicsArg)).href)).TOPICS
  : TOPICS;
const outFile = path.resolve(argValue("--out") ?? path.join(root, "data", "catalog.json"));
const apple = new AppleClient({ cacheDir: useCache ? path.join(root, ".cache", "apple") : undefined });
const now = new Date();

const feedHeads = new Map<string, Promise<FeedHead | null>>();
function feedHead(url: string) {
  if (!feedHeads.has(url)) feedHeads.set(url, fetchFeedHead(url));
  return feedHeads.get(url)!;
}

interface Candidate {
  show: AppleShow;
  summary: string; // chart blurb, when the show came from a chart
}

interface Checked extends Candidate {
  head: FeedHead | null;
}

async function main() {
  const catalog: Catalog = { generatedAt: now.toISOString(), topics: {} };
  for (const t of TOPICS_IN_USE) catalog.topics[t.slug] = {} as Record<ContentLang, TopicCatalog>;

  for (const lang of CONTENT_LANGS) {
    const country = COUNTRY[lang];
    console.log(`\n=== ${lang.toUpperCase()} (Apple ${country}) ===`);

    // 1. Charts of every genre the topics use
    const charts = new Map<string, { ranks: Map<string, number>; summaries: Map<string, string> }>();
    for (const topic of TOPICS_IN_USE) {
      const lists = [];
      const summaries = new Map<string, string>();
      for (const genre of topic.appleGenres) {
        const entries = await apple.chart(country, genre);
        lists.push(entries);
        for (const e of entries) if (!summaries.has(e.id)) summaries.set(e.id, e.summary);
      }
      charts.set(topic.slug, { ranks: mergeCharts(lists), summaries });
    }

    // 2. Details of every charted show, in a few batched calls
    const allIds = [...charts.values()].flatMap((c) => [...c.ranks.keys()]);
    const shows = await apple.lookup(allIds, country);

    // 3. Per topic: search top-up, then language and liveness checks
    for (const topic of TOPICS_IN_USE) {
      const chart = charts.get(topic.slug)!;
      const searchFinds = topic.searchTerms ? await apple.search(topic.searchTerms[lang], country) : [];
      const result = await selectForTopic(topic, lang, chart, shows, searchFinds);
      catalog.topics[topic.slug][lang] = result;
      console.log(
        `${topic.slug.padEnd(12)} popular ${result.popular.length}/5 | emerging ${result.emerging.length}/5`,
      );
    }
  }

  const out = outFile;
  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, JSON.stringify(catalog, null, 2) + "\n");
  console.log(`\nWrote ${path.relative(root, out)}`);
}

async function selectForTopic(
  topic: Topic,
  lang: ContentLang,
  chart: { ranks: Map<string, number>; summaries: Map<string, string> },
  shows: Map<string, AppleShow>,
  searchFinds: AppleShow[],
): Promise<TopicCatalog> {
  const candidates: Ranked<Candidate>[] = [];
  for (const [id, rank] of chart.ranks) {
    const show = shows.get(id);
    if (show) candidates.push({ item: { show, summary: chart.summaries.get(id) ?? "" }, chartRank: rank, episodeCount: show.episodeCount });
  }
  for (const show of searchFinds) {
    if (!chart.ranks.has(show.id)) candidates.push({ item: { show, summary: "" }, chartRank: null, episodeCount: show.episodeCount });
  }

  const queue = orderCandidates(candidates).filter((c) => isAlive(c.item.show.lastEpisodeAt, now));
  const qualified: Ranked<Checked>[] = [];
  let checked = 0;

  while (queue.length > 0 && checked < MAX_CHECKED) {
    // Once the popular group is full, only young shows can still make it in: skip the rest unread
    const popularFull = splitPopularEmerging(qualified).popular.length >= GROUP_SIZE;
    const batch: Ranked<Candidate>[] = [];
    while (queue.length > 0 && batch.length < FEED_BATCH) {
      const next = queue.shift()!;
      if (!popularFull || isYoung(next.episodeCount)) batch.push(next);
    }
    checked += batch.length;

    const heads = await Promise.all(batch.map((c) => feedHead(c.item.show.feedUrl)));
    batch.forEach((c, j) => {
      const { show } = c.item;
      if (matchesLanguage(`${show.title} ${show.host}`, heads[j]?.language ?? null, lang)) {
        qualified.push({ ...c, item: { ...c.item, head: heads[j] } });
      }
    });
    const split = splitPopularEmerging(qualified);
    if (isComplete(split.popular.length, split.emerging.length)) break;
  }

  const { popular, emerging } = splitPopularEmerging(qualified);
  const country = COUNTRY[lang];
  return {
    popular: popular.map((r) => toPodcast(r, lang, "popular", country)),
    emerging: emerging.map((r) => toPodcast(r, lang, "emerging", country)),
  };
}

function toPodcast(r: Ranked<Checked>, lang: ContentLang, status: PopularityStatus, country: string): CatalogPodcast {
  const { show, summary, head } = r.item;
  // Apple also reports episodes that are not out yet (early access for subscribers): skip those
  const dates = [show.lastEpisodeAt, head?.newestEpisodeAt]
    .filter((d): d is string => !!d && Date.parse(d) <= Date.now())
    .sort();
  return {
    id: show.id,
    title: show.title,
    host: show.host,
    // The feed's own description first: Apple's chart blurb is sometimes just "Podcast by <host>"
    description: head?.description || cleanDescription(summary),
    artworkUrl: show.artworkUrl,
    appleUrl: show.appleUrl,
    feedUrl: show.feedUrl,
    language: lang,
    status,
    chartRank: r.chartRank,
    chartCountry: country,
    episodeCount: show.episodeCount,
    lastEpisodeAt: dates.at(-1) ?? "",
    explicit: show.explicit,
    serial: head?.serial ?? false,
  };
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
