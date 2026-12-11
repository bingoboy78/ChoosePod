// Apple Podcasts sources, no API key needed:
//  - legacy genre charts  itunes.apple.com/{country}/rss/toppodcasts/limit=100/genre={id}/json
//  - Lookup               itunes.apple.com/lookup?id=1,2,3  (≤ 150 ids per call)
//  - Search               itunes.apple.com/search?term=…&media=podcast
// Lookup and Search allow roughly 20 calls a minute, so calls go through one throttled queue.

import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export interface ChartEntry {
  id: string;
  rank: number;
  summary: string;
}

export interface AppleShow {
  id: string;
  title: string;
  host: string;
  artworkUrl: string;
  appleUrl: string;
  feedUrl: string;
  episodeCount: number;
  lastEpisodeAt: string | null;
  explicit: boolean;
}

interface AppleFetchOptions {
  cacheDir?: string; // reuse responses between runs while developing
  minGapMs?: number;
}

export class AppleClient {
  private last = 0;
  private queue: Promise<unknown> = Promise.resolve();
  private readonly cacheDir?: string;
  private readonly minGapMs: number;

  constructor({ cacheDir, minGapMs = 3200 }: AppleFetchOptions = {}) {
    this.cacheDir = cacheDir;
    this.minGapMs = minGapMs;
  }

  private async getJson<T>(url: string): Promise<T> {
    const cacheFile = this.cacheDir
      ? path.join(this.cacheDir, createHash("sha1").update(url).digest("hex") + ".json")
      : null;
    if (cacheFile) {
      try {
        return JSON.parse(await readFile(cacheFile, "utf8")) as T;
      } catch {}
    }

    // Serialise calls and keep a gap between them
    const run = this.queue.then(async () => {
      for (let attempt = 1; attempt <= 5; attempt++) {
        const wait = this.last + this.minGapMs * attempt - Date.now();
        if (wait > 0) await new Promise((r) => setTimeout(r, wait));
        this.last = Date.now();
        const res = await fetch(url);
        if (res.ok) return (await res.json()) as T;
        if (res.status !== 403 && res.status !== 429 && res.status < 500) {
          throw new Error(`Apple ${res.status} for ${url}`);
        }
      }
      throw new Error(`Apple kept refusing ${url}`);
    });
    this.queue = run.catch(() => {});
    const data = await run;

    if (cacheFile) {
      await mkdir(path.dirname(cacheFile), { recursive: true });
      await writeFile(cacheFile, JSON.stringify(data));
    }
    return data;
  }

  async chart(country: string, genre: number): Promise<ChartEntry[]> {
    type Raw = { feed?: { entry?: RawEntry | RawEntry[] } };
    type RawEntry = { id?: { attributes?: { "im:id"?: string } }; summary?: { label?: string } };
    const data = await this.getJson<Raw>(
      `https://itunes.apple.com/${country}/rss/toppodcasts/limit=100/genre=${genre}/json`,
    );
    const raw = data.feed?.entry ?? [];
    const entries = Array.isArray(raw) ? raw : [raw];
    return entries
      .map((e, i) => ({ id: e.id?.attributes?.["im:id"] ?? "", rank: i + 1, summary: e.summary?.label ?? "" }))
      .filter((e) => e.id);
  }

  async lookup(ids: string[], country: string): Promise<Map<string, AppleShow>> {
    const out = new Map<string, AppleShow>();
    const unique = [...new Set(ids)];
    for (let i = 0; i < unique.length; i += 150) {
      const batch = unique.slice(i, i + 150);
      const data = await this.getJson<{ results?: RawShow[] }>(
        `https://itunes.apple.com/lookup?id=${batch.join(",")}&country=${country}&entity=podcast`,
      );
      for (const r of data.results ?? []) {
        const show = toShow(r);
        if (show) out.set(show.id, show);
      }
    }
    return out;
  }

  async search(term: string, country: string): Promise<AppleShow[]> {
    const q = encodeURIComponent(term);
    const data = await this.getJson<{ results?: RawShow[] }>(
      `https://itunes.apple.com/search?term=${q}&media=podcast&entity=podcast&country=${country}&limit=50`,
    );
    return (data.results ?? []).map(toShow).filter((s): s is AppleShow => s !== null);
  }
}

interface RawShow {
  collectionId?: number;
  collectionName?: string;
  artistName?: string;
  artworkUrl600?: string;
  artworkUrl100?: string;
  collectionViewUrl?: string;
  feedUrl?: string;
  trackCount?: number;
  releaseDate?: string;
  trackExplicitness?: string;
  contentAdvisoryRating?: string;
}

function toShow(r: RawShow): AppleShow | null {
  if (!r.collectionId || !r.collectionName || !r.feedUrl) return null;
  return {
    id: String(r.collectionId),
    title: r.collectionName,
    host: r.artistName ?? "",
    artworkUrl: r.artworkUrl600 ?? r.artworkUrl100 ?? "",
    appleUrl: (r.collectionViewUrl ?? "").replace(/\?.*$/, ""),
    feedUrl: r.feedUrl,
    episodeCount: r.trackCount ?? 0,
    lastEpisodeAt: r.releaseDate ?? null,
    // collectionExplicitness is always "notExplicit" for podcasts; these two carry the real flag
    explicit: r.trackExplicitness === "explicit" || r.contentAdvisoryRating === "Explicit",
  };
}
