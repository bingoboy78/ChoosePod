import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Rubik } from "next/font/google";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Header } from "@/components/Header";
import { dirOf, routing } from "@/i18n/routing";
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

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("title"), description: t("description") };
}

export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await rootLocale();
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations("common");

  return (
    <html lang={locale} dir={dirOf(locale)} className={`${rubik.variable} antialiased`}>
      <body className="min-h-dvh font-sans">
        <NextIntlClientProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:border-[3px] focus:border-ink focus:bg-sun focus:px-4 focus:py-2 focus:font-black"
          >
            {t("skipToContent")}
          </a>
          <Header />
          <main id="main" className="mx-auto max-w-6xl px-4 sm:px-6">
            {children}
          </main>
        </NextIntlClientProvider>
        {/* Cookieless page views; reads the URL, so it streams in like the language switcher */}
        <Suspense fallback={null}>
          <Analytics />
        </Suspense>
      </body>
    </html>
  );
}
