// Shapes of the catalog snapshot (data/catalog.json).
// Erasable TS only: this file is also run directly by Node (scripts/build-catalog.ts).

export type ContentLang = "en" | "he" | "ru";
export const CONTENT_LANGS: readonly ContentLang[] = ["en", "he", "ru"];

export type PopularityStatus = "popular" | "emerging";

export interface CatalogPodcast {
  id: string; // Apple Podcasts collection id
  title: string;
  host: string;
  description: string; // plain text, ≤ 320 chars
  artworkUrl: string;
  appleUrl: string;
  feedUrl: string;
  language: ContentLang;
  status: PopularityStatus;
  chartRank: number | null; // position in the Apple chart of the topic's genre, null = found by search
  chartCountry: string; // Apple storefront the chart comes from: us / il / ru
  episodeCount: number;
  lastEpisodeAt: string; // ISO date
  explicit: boolean;
  serial: boolean; // itunes:type = serial → episodes are meant to be heard in order
}

export interface TopicCatalog {
  popular: CatalogPodcast[];
  emerging: CatalogPodcast[];
}

export interface Catalog {
  generatedAt: string;
  // topics[slug][lang]
  topics: Record<string, Record<ContentLang, TopicCatalog>>;
}
