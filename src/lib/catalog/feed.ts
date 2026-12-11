// Reads only the head of an RSS feed (channel fields + the first item), never the whole file:
// some feeds are tens of megabytes.

import { cleanDescription } from "./text.ts";

export interface FeedHead {
  language: string | null; // as written in <language>, lower-cased: "he-il", "ru", "en-us"…
  serial: boolean;
  description: string;
  newestEpisodeAt: string | null;
}

const MAX_BYTES = 64 * 1024;
const TIMEOUT_MS = 10_000;
const USER_AGENT = "PodcastPulse/0.1 (catalog builder)";

function tag(xml: string, name: string): string | null {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1].trim() : null;
}

export function parseFeedHead(xml: string): FeedHead {
  const itemStart = xml.search(/<item[\s>]/i);
  const channel = itemStart === -1 ? xml : xml.slice(0, itemStart);
  const firstItem = itemStart === -1 ? "" : xml.slice(itemStart);

  const language = tag(channel, "language")?.toLowerCase().replace(/<!\[cdata\[|\]\]>/g, "").trim() || null;
  const type = tag(channel, "itunes:type")?.toLowerCase();
  const description = tag(channel, "description") ?? tag(channel, "itunes:summary") ?? "";
  const pubDate = tag(firstItem, "pubDate");
  const parsed = pubDate ? Date.parse(pubDate) : NaN;

  return {
    language,
    serial: type === "serial",
    description: cleanDescription(description),
    newestEpisodeAt: Number.isFinite(parsed) ? new Date(parsed).toISOString() : null,
  };
}

export async function fetchFeedHead(url: string): Promise<FeedHead | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { "User-Agent": USER_AGENT } });
    if (!res.ok || !res.body) return null;

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let xml = "";
    while (xml.length < MAX_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      xml += decoder.decode(value, { stream: true });
      if (/<\/item>/i.test(xml)) break; // channel + first item is all we need
    }
    await reader.cancel().catch(() => {});
    return parseFeedHead(xml);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function feedLangMatches(feedLanguage: string | null, lang: "en" | "he" | "ru"): boolean | null {
  if (!feedLanguage) return null; // unknown
  const code = feedLanguage.split(/[-_]/)[0];
  if (lang === "he") return code === "he" || code === "iw";
  return code === lang;
}
