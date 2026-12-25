import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanDescription, decodeEntities, scriptOf, stripHtml, truncate } from "./text.ts";
import { feedLangMatches, parseFeedHead } from "./feed.ts";

test("decodeEntities: named, decimal, hex", () => {
  assert.equal(decodeEntities("Tom &amp; Jerry &#8212; &#x05D0; &nbsp;x &bogus;"), "Tom & Jerry — א  x &bogus;");
});

test("stripHtml: tags, CDATA, scripts, whitespace", () => {
  assert.equal(
    stripHtml("<![CDATA[<p>Hello<br/>world</p><script>alert(1)</script>  <b>bye</b>]]>"),
    "Hello world bye",
  );
});

test("stripHtml: HTML that arrives escaped", () => {
  assert.equal(stripHtml("&lt;p&gt;Hello&lt;br /&gt;Tom &amp;amp; Jerry&lt;/p&gt;"), "Hello Tom & Jerry");
  assert.equal(stripHtml("I &lt;3 radio, 1 &lt; 2 &gt; 0"), "I <3 radio, 1 < 2 > 0");
});

test("truncate: word boundary + ellipsis", () => {
  assert.equal(truncate("short", 10), "short");
  const out = truncate("The quick brown fox jumps over the lazy dog", 20);
  assert.ok(out.length <= 20);
  assert.equal(out, "The quick brown fox…");
});

test("cleanDescription: empty input → empty string", () => {
  assert.equal(cleanDescription(undefined), "");
  assert.equal(cleanDescription("<p></p>"), "");
});

test("scriptOf", () => {
  assert.equal(scriptOf("פודקאסט רצח"), "he");
  assert.equal(scriptOf("Дилетант"), "ru");
  assert.equal(scriptOf("Radio-T"), "latin");
});

test("parseFeedHead reads channel fields and the first item date", () => {
  const xml = `<?xml version="1.0"?><rss><channel>
    <title>Show</title><language>he-IL</language>
    <itunes:type>serial</itunes:type>
    <description><![CDATA[<p>About &amp; more</p>]]></description>
    <item><title>Ep 2</title><pubDate>Tue, 01 Dec 2026 05:00:00 GMT</pubDate><description>item text</description></item>`;
  const head = parseFeedHead(xml);
  assert.equal(head.language, "he-il");
  assert.equal(head.serial, true);
  assert.equal(head.description, "About & more");
  assert.equal(head.newestEpisodeAt, "2026-12-01T05:00:00.000Z");
});

test("feedLangMatches", () => {
  assert.equal(feedLangMatches("he-il", "he"), true);
  assert.equal(feedLangMatches("iw", "he"), true);
  assert.equal(feedLangMatches("en-us", "he"), false);
  assert.equal(feedLangMatches(null, "ru"), null);
});
