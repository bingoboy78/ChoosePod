import { test } from "node:test";
import assert from "node:assert/strict";
import { nextRate, parseLastPlayed, parseRate } from "./track.ts";

const track = { src: "https://cdn.example/a.mp3", title: "Ep", podcast: "Show", artwork: null, href: "/history/1" };

test("nextRate: goes round and recovers from unknown values", () => {
  assert.deepEqual([1, 1.25, 1.5, 2, 7].map(nextRate), [1.25, 1.5, 2, 1, 1]);
});

test("parseRate: only the offered speeds", () => {
  assert.deepEqual(["1.5", "3", "x", null].map(parseRate), [1.5, 1, 1, 1]);
});

test("parseLastPlayed: reads back what was saved", () => {
  assert.deepEqual(parseLastPlayed(JSON.stringify({ track, duration: 90 })), { track, duration: 90 });
  assert.equal(parseLastPlayed(JSON.stringify({ track, duration: null }))?.duration, null);
});

test("parseLastPlayed: broken or foreign data is ignored", () => {
  assert.equal(parseLastPlayed(null), null);
  assert.equal(parseLastPlayed("{oops"), null);
  assert.equal(parseLastPlayed("null"), null);
  assert.equal(parseLastPlayed(JSON.stringify({ track: { ...track, src: "javascript:alert(1)" } })), null);
  assert.equal(parseLastPlayed(JSON.stringify({ track: { ...track, href: "//evil.example" } })), null);
});
