import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isAlive,
  isYoung,
  matchesLanguage,
  mergeCharts,
  orderCandidates,
  splitPopularEmerging,
  type Ranked,
} from "./rank.ts";

const now = new Date("2026-12-11T00:00:00Z");

test("isAlive: last episode within 180 days", () => {
  assert.equal(isAlive("2026-11-01T00:00:00Z", now), true);
  assert.equal(isAlive("2026-01-01T00:00:00Z", now), false);
  assert.equal(isAlive(null, now), false);
  assert.equal(isAlive("not a date", now), false);
});

test("isYoung: 1–40 episodes", () => {
  assert.equal(isYoung(12), true);
  assert.equal(isYoung(40), true);
  assert.equal(isYoung(41), false);
  assert.equal(isYoung(0), false);
});

test("matchesLanguage: Hebrew title wins over a wrong 'en' tag", () => {
  assert.equal(matchesLanguage("עושים היסטוריה", "en", "he"), true);
  assert.equal(matchesLanguage("Osim Historia", "he-IL", "he"), true);
  assert.equal(matchesLanguage("Osim Historia", "iw", "he"), true);
  assert.equal(matchesLanguage("Lex Fridman Podcast", "en", "he"), false);
  assert.equal(matchesLanguage("Lex Fridman Podcast", null, "he"), false);
});

test("matchesLanguage: Cyrillic is not always Russian", () => {
  assert.equal(matchesLanguage("Дилетант", "ru", "ru"), true);
  assert.equal(matchesLanguage("Дилетант", null, "ru"), true);
  assert.equal(matchesLanguage("Історія України", "uk", "ru"), false);
  assert.equal(matchesLanguage("Podlodka Podcast", "ru-RU", "ru"), true);
});

test("matchesLanguage: English needs Latin and no other tag", () => {
  assert.equal(matchesLanguage("The Daily", "en-us", "en"), true);
  assert.equal(matchesLanguage("The Daily", null, "en"), true);
  assert.equal(matchesLanguage("La Cotorrisa", "es", "en"), false);
  assert.equal(matchesLanguage("פשע בתשע", "en", "en"), false);
});

test("mergeCharts keeps the best position across genres", () => {
  const merged = mergeCharts([
    [{ id: "a", rank: 3 }, { id: "b", rank: 1 }],
    [{ id: "a", rank: 1 }, { id: "c", rank: 2 }],
  ]);
  assert.deepEqual(Object.fromEntries(merged), { a: 1, b: 1, c: 2 });
});

const r = (id: string, chartRank: number | null, episodeCount: number): Ranked<string> => ({
  item: id,
  chartRank,
  episodeCount,
});

test("orderCandidates: chart by position, then search in original order", () => {
  const ordered = orderCandidates([r("s1", null, 5), r("c3", 3, 5), r("s2", null, 5), r("c1", 1, 5)]);
  assert.deepEqual(ordered.map((x) => x.item), ["c1", "c3", "s1", "s2"]);
});

test("splitPopularEmerging: top 5 popular, next young shows emerging, no overlap", () => {
  const ordered = [
    r("p1", 1, 300),
    r("p2", 2, 12), // young but top of chart → popular
    r("p3", 3, 500),
    r("p4", 4, 90),
    r("p5", 5, 60),
    r("old", 6, 400), // not young → skipped
    r("e1", 7, 20),
    r("e2", 9, 8),
    r("e3", null, 33),
  ];
  const { popular, emerging } = splitPopularEmerging(ordered);
  assert.deepEqual(popular.map((x) => x.item), ["p1", "p2", "p3", "p4", "p5"]);
  assert.deepEqual(emerging.map((x) => x.item), ["e1", "e2", "e3"]);
});

test("splitPopularEmerging: fewer than 5 is shown as is, never padded", () => {
  const { popular, emerging } = splitPopularEmerging([r("a", 1, 10), r("b", 2, 10)]);
  assert.equal(popular.length, 2);
  assert.equal(emerging.length, 0);
});
