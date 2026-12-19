import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_TOPICS, parseTopics, toggleTopic } from "./choice.ts";

test("parseTopics: known slugs in order, no repeats", () => {
  assert.deepEqual(parseTopics("history, money,history"), ["history", "money"]);
  assert.deepEqual(parseTopics(["judaism", "kids"]), ["judaism", "kids"]);
});

test("parseTopics: unknown or empty input gives nothing", () => {
  assert.deepEqual(parseTopics("space,<script>,"), []);
  assert.deepEqual(parseTopics(undefined), []);
  assert.deepEqual(parseTopics(""), []);
});

test("parseTopics: never more than 5", () => {
  const seven = "history,money,news,comedy,books,music,food";
  assert.equal(parseTopics(seven).length, MAX_TOPICS);
  assert.deepEqual(parseTopics(seven), ["history", "money", "news", "comedy", "books"]);
});

test("toggleTopic: adds, removes, refuses a 6th", () => {
  assert.deepEqual(toggleTopic([], "history"), ["history"]);
  assert.deepEqual(toggleTopic(["history", "money"], "history"), ["money"]);
  const five = ["history", "money", "news", "comedy", "books"];
  assert.deepEqual(toggleTopic(five, "music"), five);
  assert.deepEqual(toggleTopic(five, "news"), ["history", "money", "comedy", "books"]);
});
