"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

const LABELS: Record<Locale, string> = { en: "EN", he: "עברית", ru: "РУС" };

// Same look, no URL access: shown while the real switcher streams in on fully dynamic pages
export function LanguageSwitcherFallback() {
  return <SwitcherButtons pending={false} onPick={null} />;
}

export function LanguageSwitcher() {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <SwitcherButtons
      pending={pending}
      onPick={(locale) => startTransition(() => router.replace(pathname, { locale }))}
    />
  );
}

function SwitcherButtons({ pending, onPick }: { pending: boolean; onPick: ((l: Locale) => void) | null }) {
  const t = useTranslations("header");
  const current = useLocale();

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
            disabled={pending || !onPick}
            onClick={() => onPick?.(locale)}
            className={`min-h-10 min-w-10 cursor-pointer px-1.5 text-xs sm:min-w-11 sm:px-2.5 sm:text-sm font-black ${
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
