// App-side access to the catalog snapshot. Server-only: the JSON never ships to the browser,
// pages pass on just the podcasts they render.

import "server-only";
import data from "../../../data/catalog.json";
import type { Catalog, CatalogPodcast, ContentLang, TopicCatalog } from "./types";

const catalog = data as unknown as Catalog;

const EMPTY: TopicCatalog = { popular: [], emerging: [] };

export function getTopicCatalog(slug: string, lang: ContentLang): TopicCatalog {
  return catalog.topics[slug]?.[lang] ?? EMPTY;
}

export function findPodcast(id: string): CatalogPodcast | undefined {
  for (const langs of Object.values(catalog.topics)) {
    for (const group of Object.values(langs)) {
      const hit = group.popular.find((p) => p.id === id) ?? group.emerging.find((p) => p.id === id);
      if (hit) return hit;
    }
  }
  return undefined;
}

export function catalogGeneratedAt(): string {
  return catalog.generatedAt;
}
