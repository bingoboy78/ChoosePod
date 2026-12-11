import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { catalogGeneratedAt } from "@/lib/catalog/read";
import { languageAlternates, siteUrl } from "@/lib/site";
import { TOPICS } from "@/lib/topics";

// Home and topic pages in every language. Podcast pages are left to links: they change nightly.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const lastModified = new Date(catalogGeneratedAt());
  const paths = ["", ...TOPICS.map((t) => `/${t.slug}`)];

  return paths.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: `${base}/${locale}${path}`,
      lastModified,
      alternates: {
        languages: Object.fromEntries(
          Object.entries(languageAlternates(path)).map(([lang, href]) => [lang, `${base}${href}`]),
        ),
      },
    })),
  );
}
