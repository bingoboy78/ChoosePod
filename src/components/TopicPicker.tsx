"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Link } from "@/i18n/navigation";
import { CONTENT_LANG_NATIVE } from "@/lib/catalog/select";
import { CONTENT_LANGS, type ContentLang } from "@/lib/catalog/types";
import { MAX_TOPICS, toggleTopic } from "@/lib/choice";
import { saveChoice } from "@/lib/save-choice";
import { TOPIC_BG, TOPIC_GROUPS, TOPICS } from "@/lib/topics";
import { buttonClasses } from "./ui/button";

interface Props {
  initialTopics: string[];
  initialLangs: ContentLang[];
  /** Changing an earlier choice (shows "Cancel"), rather than the very first visit */
  editing?: boolean;
}

/**
 * Pick podcast languages and up to 5 topics. The choice is plain form fields, so the server action
 * gets exactly what is on screen; the buttons just keep the state.
 */
export function TopicPicker({ initialTopics, initialLangs, editing = false }: Props) {
  const t = useTranslations("choose");
  const tt = useTranslations("topics");
  const locale = useLocale();
  const [topics, setTopics] = useState(initialTopics);
  const [langs, setLangs] = useState<ContentLang[]>(initialLangs.length ? initialLangs : ["en"]);
  const full = topics.length >= MAX_TOPICS;

  function toggleLang(lang: ContentLang) {
    if (langs.includes(lang)) {
      if (langs.length > 1) setLangs(langs.filter((l) => l !== lang)); // at least one stays on
    } else {
      setLangs(CONTENT_LANGS.filter((l) => l === lang || langs.includes(l)));
    }
  }

  return (
    <form action={saveChoice} className="flex flex-col gap-12 pb-8">
      <input type="hidden" name="locale" value={locale} />
      {topics.map((slug) => (
        <input key={slug} type="hidden" name="topic" value={slug} />
      ))}
      {langs.map((lang) => (
        <input key={lang} type="hidden" name="lang" value={lang} />
      ))}

      <fieldset>
        <legend className="mb-4 text-2xl font-black uppercase tracking-tight sm:text-3xl">{t("langsTitle")}</legend>
        <div className="flex flex-wrap gap-3">
          {CONTENT_LANGS.map((lang) => {
            const on = langs.includes(lang);
            return (
              <button
                key={lang}
                type="button"
                lang={lang}
                aria-pressed={on}
                onClick={() => toggleLang(lang)}
                className={`shadow-brutal-sm press inline-flex min-h-11 cursor-pointer items-center gap-2 border-[3px] border-ink px-4 text-lg font-black ${
                  on ? "bg-ink text-white" : "bg-white hover:bg-sun"
                }`}
              >
                <span aria-hidden="true">{on ? "✓" : "+"}</span>
                {CONTENT_LANG_NATIVE[lang]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-2xl font-black uppercase tracking-tight sm:text-3xl">{t("topicsTitle")}</legend>
        <p className="mt-2 font-medium">{t("topicsHint")}</p>

        <div className="mt-8 flex flex-col gap-8">
          {TOPIC_GROUPS.map((group) => (
            <div key={group} role="group" aria-labelledby={`group-${group}`}>
              <h3 id={`group-${group}`} className="mb-3 text-sm font-black uppercase tracking-wide">
                {tt(`groups.${group}`)}
              </h3>
              <ul className="flex flex-wrap gap-3">
                {TOPICS.filter((topic) => topic.group === group).map((topic) => {
                  const on = topics.includes(topic.slug);
                  const blocked = full && !on;
                  return (
                    <li key={topic.slug}>
                      <button
                        type="button"
                        aria-pressed={on}
                        aria-disabled={blocked}
                        onClick={() => setTopics(toggleTopic(topics, topic.slug))}
                        className={`inline-flex min-h-11 cursor-pointer items-center gap-2 border-[3px] border-ink px-3 py-1.5 font-black transition-transform ${
                          on
                            ? `shadow-brutal-sm -translate-y-0.5 ${TOPIC_BG[topic.color]}`
                            : blocked
                              ? "cursor-not-allowed bg-white opacity-40"
                              : "bg-white hover:bg-cream"
                        }`}
                      >
                        <span aria-hidden="true">{topic.emoji}</span>
                        {tt(`items.${topic.slug}.name`)}
                        {on && <span aria-hidden="true">✓</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </fieldset>

      {/* Always in reach on a phone: how many are picked, and Done */}
      <div className="sticky bottom-[var(--player-height)] z-10 -mx-4 border-t-4 border-ink bg-cream px-4 py-4 sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <p aria-live="polite" className="me-auto font-black">
            <span className="text-lg">{t("counter", { count: topics.length, max: MAX_TOPICS })}</span>
            {full && <span className="block text-sm font-bold">{t("limit")}</span>}
            {topics.length === 0 && <span className="block text-sm font-bold">{t("none")}</span>}
          </p>
          {editing && (
            <Link href="/" className={buttonClasses("secondary")}>
              {t("cancel")}
            </Link>
          )}
          <DoneButton disabled={topics.length === 0} />
        </div>
      </div>
    </form>
  );
}

function DoneButton({ disabled }: { disabled: boolean }) {
  const t = useTranslations("choose");
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={disabled || pending} className={buttonClasses("primary", "disabled:cursor-not-allowed disabled:opacity-50")}>
      {pending ? t("saving") : t("done")}
    </button>
  );
}
