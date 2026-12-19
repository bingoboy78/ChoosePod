// Turns spike/catalog-wide.json into a markdown table: popular/emerging counts per topic × language,
// and which topics pass the "enough podcasts" rule in each language.
//   node spike/report-wide.ts > spike/results-wide.md

import { readFileSync } from "node:fs";
import { TOPICS } from "./topics-wide.ts";

type Group = { popular: { title: string; chartRank: number | null }[]; emerging: { title: string }[] };
const catalog = JSON.parse(readFileSync(new URL("./catalog-wide.json", import.meta.url), "utf8")) as {
  generatedAt: string;
  topics: Record<string, Record<"en" | "he" | "ru", Group>>;
};

const LANGS = ["en", "he", "ru"] as const;
// Rule: shown in a language when it has 5 popular shows there, at least 4 of them from the Apple chart
// (a set found only by keyword search is not a real topic: see space/he)
const POPULAR_MIN = 5;
const CHARTED_MIN = 4;
const ok = (g: Group | undefined) =>
  (g?.popular.length ?? 0) >= POPULAR_MIN && (g?.popular.filter((p) => p.chartRank !== null).length ?? 0) >= CHARTED_MIN;

const lines: string[] = [];
lines.push(`# Spike 2: wide topic list (${catalog.generatedAt.slice(0, 10)})`, "");
lines.push(`Rule: shown in a language if it has ${POPULAR_MIN} popular podcasts there, at least ${CHARTED_MIN} from the Apple chart. Cell = popular / emerging.`, "");
lines.push("| Group | Topic | EN | HE | RU | Languages |", "|---|---|---|---|---|---|");

const passCount = { en: 0, he: 0, ru: 0 };
for (const t of TOPICS) {
  const cells = LANGS.map((l) => {
    const g = catalog.topics[t.slug]?.[l];
    const cell = `${g?.popular.length ?? 0} / ${g?.emerging.length ?? 0}`;
    if (ok(g)) passCount[l]++;
    return ok(g) ? `**${cell}**` : cell;
  });
  const langs = LANGS.filter((l) => ok(catalog.topics[t.slug]?.[l])).join(" ") || "—";
  lines.push(`| ${t.group} | ${t.emoji} ${t.slug} | ${cells.join(" | ")} | ${langs} |`);
}
lines.push("", `Topics passing: EN ${passCount.en}, HE ${passCount.he}, RU ${passCount.ru} (of ${TOPICS.length}).`);
console.log(lines.join("\n"));
