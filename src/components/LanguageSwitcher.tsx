"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

const LABELS: Record<Locale, string> = { en: "EN", he: "עברית", ru: "РУС" };

export function LanguageSwitcher() {
  const t = useTranslations("header");
  const current = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div
      role="group"
      aria-label={t("language")}
      className="shadow-brutal-sm flex border-[3px] border-ink bg-white"
      aria-busy={pending}
    >
      {routing.locales.map((locale, i) => {
        const active = locale === current;
        return (
          <button
            key={locale}
            type="button"
            lang={locale}
            aria-pressed={active}
            disabled={pending}
            onClick={() => startTransition(() => router.replace(pathname, { locale }))}
            className={`min-h-10 min-w-11 cursor-pointer px-2.5 text-sm font-black ${
              i > 0 ? "border-s-[3px] border-ink" : ""
            } ${active ? "bg-ink text-white" : "hover:bg-sun"}`}
          >
            {LABELS[locale]}
          </button>
        );
      })}
    </div>
  );
}
