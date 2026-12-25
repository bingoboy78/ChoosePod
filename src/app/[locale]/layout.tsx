import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Rubik } from "next/font/google";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Header } from "@/components/Header";
import { MiniPlayer } from "@/components/MiniPlayer";
import { dirOf, routing } from "@/i18n/routing";
import { languageAlternates, siteUrl } from "@/lib/site";
import "../globals.css";

// One family covers Latin, Cyrillic and Hebrew, up to weight 900
const rubik = Rubik({
  subsets: ["latin", "cyrillic", "hebrew"],
  variable: "--font-rubik",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const OG_LOCALE = { en: "en_US", he: "he_IL", ru: "ru_RU" } as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("meta");
  const ogLocale = hasLocale(routing.locales, locale) ? OG_LOCALE[locale] : OG_LOCALE.en;
  return {
    metadataBase: new URL(siteUrl()),
    // Pages set their own short title; the template adds the brand
    title: { default: t("title"), template: "%s · PodcastPulse" },
    description: t("description"),
    alternates: { canonical: `/${locale}`, languages: languageAlternates() },
    openGraph: {
      type: "website",
      siteName: "PodcastPulse",
      locale: ogLocale,
      title: t("title"),
      description: t("description"),
    },
    twitter: { card: "summary_large_image" },
    // iPhone home screen: full screen, short name under the icon
    appleWebApp: { capable: true, title: "PodcastPulse", statusBarStyle: "default" },
  };
}

export const viewport: Viewport = { themeColor: "#f5f1e8" };

export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await rootLocale();
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations("common");

  return (
    <html lang={locale} dir={dirOf(locale)} className={`${rubik.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <NextIntlClientProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:border-[3px] focus:border-ink focus:bg-sun focus:px-4 focus:py-2 focus:font-black"
          >
            {t("skipToContent")}
          </a>
          <Header />
          <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
            {children}
          </main>
          <MiniPlayer />
        </NextIntlClientProvider>
        {/* Cookieless page views; reads the URL, so it streams in like the language switcher */}
        <Suspense fallback={null}>
          <Analytics />
        </Suspense>
      </body>
    </html>
  );
}
