import { test } from "node:test";
import assert from "node:assert/strict";
import { interleave, parseContentLangs } from "./select.ts";
import type { CatalogPodcast } from "./types.ts";

test("parseContentLangs: keeps known codes in canonical order", () => {
  assert.deepEqual(parseContentLangs("ru,EN, xx"), ["en", "ru"]);
  assert.deepEqual(parseContentLangs(["he", "en"]), ["en", "he"]);
  assert.deepEqual(parseContentLangs(undefined), []);
  assert.deepEqual(parseContentLangs(""), []);
});

const p = (id: string) => ({ id }) as CatalogPodcast;

test("interleave: takes turns across languages and stops at size", () => {
  const out = interleave([[p("e1"), p("e2"), p("e3")], [p("h1")], [p("r1"), p("r2")]], 5);
  assert.deepEqual(out.map((x) => x.id), ["e1", "h1", "r1", "e2", "r2"]);
});

test("interleave: one language is passed through, duplicates dropped", () => {
  assert.deepEqual(interleave([[p("a"), p("b")]]).map((x) => x.id), ["a", "b"]);
  assert.deepEqual(interleave([[p("a")], [p("a"), p("b")]]).map((x) => x.id), ["a", "b"]);
});
