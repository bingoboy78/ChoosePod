import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher, LanguageSwitcherFallback } from "./LanguageSwitcher";

export function Header() {
  const t = useTranslations("common");
  return (
    <header className="border-b-4 border-ink bg-cream">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          aria-label={t("home")}
          className="flex items-center gap-2 text-xl font-black uppercase tracking-tighter sm:text-2xl"
        >
          <span aria-hidden="true" className="shadow-brutal-sm border-[3px] border-ink bg-tomato px-1.5 leading-tight">
            ▶
          </span>
          <span dir="ltr">PodcastPulse</span>
        </Link>
        {/* The switcher reads the current URL, which dynamic pages only know at request time */}
        <Suspense fallback={<LanguageSwitcherFallback />}>
          <LanguageSwitcher />
        </Suspense>
      </div>
    </header>
  );
}
