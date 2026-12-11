import { routing, type Locale } from "@/i18n/routing";

/**
 * Absolute site URL for metadata, sitemap and preview images.
 * On Vercel the production domain comes from a system variable; NEXT_PUBLIC_SITE_URL overrides it
 * (e.g. after attaching a custom domain).
 */
export function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

/** hreflang alternates for one path, e.g. "/history" → { en: "/en/history", he: …, ru: … } */
export function languageAlternates(path = ""): Record<Locale | "x-default", string> {
  const entries = routing.locales.map((l) => [l, `/${l}${path}`] as const);
  return { ...Object.fromEntries(entries), "x-default": `/${routing.defaultLocale}${path}` } as Record<
    Locale | "x-default",
    string
  >;
}
