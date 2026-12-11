"use client";

import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { CONTENT_LANGS_COOKIE } from "@/lib/catalog/select";
import { CONTENT_LANGS, type ContentLang } from "@/lib/catalog/types";

// Native names: a Hebrew speaker looks for "עברית", not for its translation
const NATIVE: Record<ContentLang, string> = { en: "English", he: "עברית", ru: "Русский" };

// Remembered for a year so the next visit opens with the same languages
function rememberContentLangs(value: string) {
  document.cookie = `${CONTENT_LANGS_COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`;
}

export function ContentLangPicker({ selected }: { selected: ContentLang[] }) {
  const t = useTranslations("recs");
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function toggle(lang: ContentLang) {
    const next = selected.includes(lang) ? selected.filter((l) => l !== lang) : [...selected, lang];
    if (next.length === 0) return; // at least one language stays on
    const value = CONTENT_LANGS.filter((l) => next.includes(l)).join(",");
    rememberContentLangs(value);
    startTransition(() => router.replace({ pathname, query: { langs: value } }, { scroll: false }));
  }

  return (
    <fieldset className="flex flex-wrap items-center gap-3" aria-busy={pending}>
      <legend className="mb-2 w-full text-sm font-black uppercase tracking-tight">{t("contentLangs")}</legend>
      {CONTENT_LANGS.map((lang) => {
        const on = selected.includes(lang);
        return (
          <button
            key={lang}
            type="button"
            lang={lang}
            aria-pressed={on}
            disabled={pending || (on && selected.length === 1)}
            onClick={() => toggle(lang)}
            className={`shadow-brutal-sm inline-flex min-h-10 cursor-pointer items-center gap-2 border-[3px] border-ink px-3 font-black disabled:cursor-default ${
              on ? "bg-ink text-white" : "bg-white hover:bg-sun"
            }`}
          >
            <span aria-hidden="true">{on ? "✓" : "+"}</span>
            {NATIVE[lang]}
          </button>
        );
      })}
    </fieldset>
  );
}
