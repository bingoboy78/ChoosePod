// Episode list from a podcast RSS feed. Regex-based on purpose: feeds are simple, often slightly
// broken XML, and we only need a handful of fields.

import { cleanDescription, decodeEntities } from "../catalog/text.ts";

export type EpisodeType = "full" | "trailer" | "bonus";

export interface FeedEpisode {
  id: string; // guid, or the audio URL
  title: string;
  publishedAt: string | null; // ISO
  durationMinutes: number | null;
  description: string; // plain text, ≤ 700 chars
  audioUrl: string | null;
  season: number | null;
  episode: number | null;
  type: EpisodeType;
}

function tag(xml: string, name: string): string | null {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1].trim() : null;
}

function text(xml: string, name: string): string | null {
  const raw = tag(xml, name);
  return raw === null ? null : decodeEntities(raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")).trim();
}

function int(value: string | null): number | null {
  if (!value) return null;
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? n : null;
}

/** itunes:duration comes as "HH:MM:SS", "MM:SS" or plain seconds. */
export function parseDuration(value: string | null): number | null {
  if (!value) return null;
  const parts = value.trim().split(":").map(Number);
  if (parts.length === 0 || parts.some((n) => !Number.isFinite(n))) return null;
  const seconds = parts.reduce((acc, n) => acc * 60 + n, 0);
  return seconds > 0 ? Math.max(1, Math.round(seconds / 60)) : null;
}

function enclosureUrl(item: string): string | null {
  const m = item.match(/<enclosure\b[^>]*\burl=["']([^"']+)["']/i);
  return m ? decodeEntities(m[1]) : null;
}

export function parseEpisodes(xml: string): FeedEpisode[] {
  const items = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? [];
  return items.map((item) => {
    const date = text(item, "pubDate");
    const parsed = date ? Date.parse(date) : NaN;
    const type = (text(item, "itunes:episodeType") ?? "full").toLowerCase();
    const audioUrl = enclosureUrl(item);
    const description =
      tag(item, "description") ?? tag(item, "itunes:summary") ?? tag(item, "content:encoded") ?? "";
    return {
      id: text(item, "guid") || audioUrl || text(item, "title") || "",
      title: text(item, "title") ?? "",
      publishedAt: Number.isFinite(parsed) ? new Date(parsed).toISOString() : null,
      durationMinutes: parseDuration(text(item, "itunes:duration")),
      description: cleanDescription(description, 700),
      audioUrl,
      season: int(text(item, "itunes:season")),
      episode: int(text(item, "itunes:episode")),
      type: type === "trailer" || type === "bonus" ? type : "full",
    };
  });
}

const MAX_BYTES = 25 * 1024 * 1024;
const TIMEOUT_MS = 15_000;

/**
 * Downloads a feed. For episodic shows we can stop early once we hold enough of the newest
 * episodes; serial shows need the start of the season, so the whole feed (up to 25 MB).
 */
export async function fetchFeed(url: string, { wholeFeed }: { wholeFeed: boolean }): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "PodcastPulse/0.1 (+episode preview)" },
    });
    if (!res.ok || !res.body) throw new Error(`Feed answered ${res.status}`);

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let xml = "";
    let bytes = 0;
    while (bytes < MAX_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      xml += decoder.decode(value, { stream: true });
      if (!wholeFeed && hasEnoughNewest(xml)) break;
    }
    await reader.cancel().catch(() => {});
    return xml;
  } finally {
    clearTimeout(timer);
  }
}

// 20 items in newest-first order are plenty to find 3 full episodes. Oldest-first feeds read on.
function hasEnoughNewest(xml: string): boolean {
  const closed = xml.match(/<\/item>/gi)?.length ?? 0;
  if (closed < 20) return false;
  const dates = parseEpisodes(xml)
    .map((e) => e.publishedAt)
    .filter((d): d is string => !!d);
  return dates.length >= 2 && dates[0] >= dates[dates.length - 1];
}
