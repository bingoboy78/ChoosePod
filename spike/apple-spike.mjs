// Data spike: how many live podcasts per topic × language can we actually find?
// Sources (no API key): Apple legacy genre charts + iTunes Search + iTunes Lookup.
// Run: node spike/apple-spike.mjs   → writes spike/results.md and spike/results.json

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const CACHE = path.join(DIR, ".cache");
const ALIVE_DAYS = 180;
const DELAY_MS = 1500; // iTunes Search is limited to ~20 req/min

const LANGS = {
  en: { store: "us", script: /^[^֐-׿Ѐ-ӿ]*$/ },
  he: { store: "il", script: /[֐-׿]/ },
  ru: { store: "ru", script: /[Ѐ-ӿ]/ },
};

// Apple genre ids (null = no Apple genre, search only)
const TOPICS = [
  { id: "true-crime", genre: 1488, terms: { en: "true crime", he: "פשע אמיתי", ru: "тру крайм" } },
  { id: "self-growth", genre: 1500, terms: { en: "self improvement", he: "התפתחות אישית", ru: "саморазвитие" } },
  { id: "tech-future", genre: 1318, terms: { en: "technology future", he: "טכנולוגיה", ru: "технологии" } },
  { id: "personal-finance", genre: null, terms: { en: "personal finance", he: "כלכלה אישית", ru: "личные финансы" } },
  { id: "ai", genre: null, terms: { en: "artificial intelligence", he: "בינה מלאכותית", ru: "искусственный интеллект" } },
  { id: "investing", genre: 1412, terms: { en: "investing", he: "השקעות", ru: "инвестиции" } },
  { id: "wellness", genre: 1512, terms: { en: "wellness", he: "בריאות", ru: "здоровье" } },
  { id: "history", genre: 1487, terms: { en: "history", he: "היסטוריה", ru: "история" } },
  { id: "science", genre: 1533, terms: { en: "science", he: "מדע", ru: "наука" } },
];

// Candidate replacement topics: charts only
const ALT_TOPICS = [
  { id: "alt:comedy", genre: 1303 },
  { id: "alt:news", genre: 1489 },
  { id: "alt:society-culture", genre: 1324 },
  { id: "alt:business", genre: 1321 },
  { id: "alt:mental-health", genre: 1517 },
  { id: "alt:kids-family", genre: 1305 },
  { id: "alt:education", genre: 1304 },
  { id: "alt:sports", genre: 1545 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  const key = createHash("sha1").update(url).digest("hex");
  const file = path.join(CACHE, key + ".json");
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {}
  for (let attempt = 1; attempt <= 4; attempt++) {
    await sleep(DELAY_MS * attempt);
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      await writeFile(file, JSON.stringify(data));
      return data;
    }
    console.warn(`  ${res.status} on ${url} (attempt ${attempt})`);
  }
  throw new Error("Failed: " + url);
}

async function chart(store, genre) {
  const data = await getJson(`https://itunes.apple.com/${store}/rss/toppodcasts/limit=100/genre=${genre}/json`);
  const entries = data?.feed?.entry ?? [];
  return (Array.isArray(entries) ? entries : [entries]).map((e, i) => ({
    appleId: Number(e.id?.attributes?.["im:id"]),
    chartRank: i + 1,
  }));
}

async function lookup(ids, store) {
  const out = new Map();
  for (let i = 0; i < ids.length; i += 150) {
    const batch = ids.slice(i, i + 150);
    const data = await getJson(`https://itunes.apple.com/lookup?id=${batch.join(",")}&country=${store}&entity=podcast`);
    for (const r of data.results ?? []) out.set(r.collectionId, r);
  }
  return out;
}

async function search(term, store) {
  const q = encodeURIComponent(term);
  const data = await getJson(`https://itunes.apple.com/search?term=${q}&media=podcast&entity=podcast&country=${store}&limit=100`);
  return data.results ?? [];
}

function toPodcast(r, source, chartRank = null) {
  return {
    appleId: r.collectionId,
    title: r.collectionName,
    host: r.artistName,
    genre: r.primaryGenreName,
    episodes: r.trackCount,
    lastEpisode: r.releaseDate,
    feedUrl: r.feedUrl,
    source,
    chartRank,
  };
}

function classify(p, lang) {
  const text = `${p.title ?? ""} ${p.host ?? ""}`;
  const inLang = LANGS[lang].script.test(text);
  const ageDays = p.lastEpisode ? (Date.now() - Date.parse(p.lastEpisode)) / 864e5 : Infinity;
  return { inLang, alive: ageDays <= ALIVE_DAYS, young: (p.episodes ?? 0) > 0 && p.episodes <= 40 };
}

async function collect(topic, lang) {
  const { store } = LANGS[lang];
  const byId = new Map();

  if (topic.genre) {
    const ranks = await chart(store, topic.genre);
    const details = await lookup(ranks.map((r) => r.appleId), store);
    for (const r of ranks) {
      const d = details.get(r.appleId);
      if (d) byId.set(r.appleId, toPodcast(d, "chart", r.chartRank));
    }
  }
  if (topic.terms) {
    for (const r of await search(topic.terms[lang], store)) {
      if (!byId.has(r.collectionId)) byId.set(r.collectionId, toPodcast(r, "search"));
    }
  }

  const all = [...byId.values()].map((p) => ({ ...p, ...classify(p, lang) }));
  const good = all.filter((p) => p.inLang && p.alive);
  return {
    topic: topic.id,
    lang,
    found: all.length,
    inLang: all.filter((p) => p.inLang).length,
    good: good.length,
    goodFromChart: good.filter((p) => p.source === "chart").length,
    young: good.filter((p) => p.young).length,
    sample: good
      .sort((a, b) => (a.chartRank ?? 999) - (b.chartRank ?? 999))
      .slice(0, 5)
      .map((p) => p.title),
    ids: good.map((p) => p.appleId),
    podcasts: good,
  };
}

function overlap(rows, lang) {
  const owner = new Map();
  let dup = 0, total = 0;
  for (const r of rows.filter((x) => x.lang === lang && !x.topic.startsWith("alt:"))) {
    for (const id of r.ids) {
      total++;
      if (owner.has(id)) dup++;
      else owner.set(id, r.topic);
    }
  }
  return { dup, total };
}

function mark(n) {
  return n >= 10 ? `✅ ${n}` : n >= 5 ? `🟡 ${n}` : `🔴 ${n}`;
}

async function main() {
  await mkdir(CACHE, { recursive: true });
  const rows = [];
  for (const topic of [...TOPICS, ...ALT_TOPICS]) {
    for (const lang of Object.keys(LANGS)) {
      process.stdout.write(`${topic.id} / ${lang} … `);
      const row = await collect(topic, lang);
      rows.push(row);
      console.log(`${row.good} live in-language (of ${row.found})`);
    }
  }

  const head = "| Тема | EN | HE | RU |\n|---|---|---|---|";
  const table = (filter) =>
    [head, ...[...new Set(rows.filter(filter).map((r) => r.topic))].map((t) => {
      const cell = (l) => {
        const r = rows.find((x) => x.topic === t && x.lang === l);
        return `${mark(r.good)} (молодых ${r.young})`;
      };
      return `| ${t} | ${cell("en")} | ${cell("he")} | ${cell("ru")} |`;
    })].join("\n");

  const samples = rows
    .filter((r) => r.lang !== "en")
    .map((r) => `- **${r.topic} / ${r.lang}**: ${r.sample.join(" · ") || "—"}`)
    .join("\n");

  const ov = ["en", "he", "ru"].map((l) => {
    const { dup, total } = overlap(rows, l);
    return `- ${l}: ${dup} из ${total} попаданий — повторы между темами`;
  }).join("\n");

  const md = `# Спайк по данным Apple — ${new Date().toISOString().slice(0, 10)}

Живой подкаст = последний эпизод не старше ${ALIVE_DAYS} дней. Язык определяется по алфавиту в названии и авторе
(эвристика: ивритский подкаст с латинским названием не засчитается). Молодой = не больше 40 эпизодов.
Для MVP на тему нужно ≥ 10 (5 популярных + 5 развивающихся). ✅ ≥ 10 · 🟡 5–9 · 🔴 < 5.

## 9 тем из промпта (чарт жанра + поиск)

${table((r) => !r.topic.startsWith("alt:"))}

## Кандидаты на замену (только чарт жанра)

${table((r) => r.topic.startsWith("alt:"))}

## Пересечение тем

${ov}

## Примеры (топ-5 по чарту) для HE и RU

${samples}
`;
  await writeFile(path.join(DIR, "results.md"), md);
  await writeFile(path.join(DIR, "results.json"), JSON.stringify(rows, (key, value) => (key === "ids" ? undefined : value), 2));
  console.log("\nWrote spike/results.md");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
