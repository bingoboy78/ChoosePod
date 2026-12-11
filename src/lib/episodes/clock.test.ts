import { test } from "node:test";
import assert from "node:assert/strict";
import { formatClock, isResumable } from "./clock.ts";

test("formatClock: m:ss under an hour, h:mm:ss above", () => {
  assert.equal(formatClock(0), "0:00");
  assert.equal(formatClock(65.9), "1:05");
  assert.equal(formatClock(3729), "1:02:09");
  assert.equal(formatClock(-5), "0:00");
});

test("isResumable: not the first seconds, not the last 30 s", () => {
  assert.equal(isResumable(10), false);
  assert.equal(isResumable(120), true);
  assert.equal(isResumable(120, 3600), true);
  assert.equal(isResumable(3590, 3600), false);
  assert.equal(isResumable(NaN), false);
  assert.equal(isResumable(120, NaN), true); // unknown duration (live/streamed) still resumes
});
