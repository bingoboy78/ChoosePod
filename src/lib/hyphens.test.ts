import { test } from "node:test";
import assert from "node:assert/strict";
import { softHyphens } from "./hyphens.ts";

const show = (s: string) => softHyphens(s).replaceAll("\u00AD", "-");

test("softHyphens: long words get break points between syllables", () => {
  assert.equal(show("Предпринимательство"), "Предпри-ни-ма-тельство");
  assert.equal(show("Entrepreneurship"), "Entrepre-neurship");
});

test("softHyphens: short words and Hebrew stay as they are", () => {
  assert.equal(show("Наука и техника"), "Наука и техника");
  assert.equal(show("קולנוע וטלוויזיה"), "קולנוע וטלוויזיה");
});
