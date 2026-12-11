import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { CatalogPodcast } from "@/lib/catalog/types";
import { PodcastArtwork } from "./PodcastArtwork";
import { buttonClasses } from "./ui/button";
import { Arrow } from "./ui/Arrow";

interface PodcastCardProps {
  podcast: CatalogPodcast;
  position: number; // 1–5 within its section
  topic: string;
  langsQuery: string; // carried to the podcast page so "Back to podcasts" restores the same view
  showLanguage: boolean; // only useful when several content languages are mixed
}

const LANG_SHORT = { en: "EN", he: "HE", ru: "RU" } as const;

export async function PodcastCard({ podcast: p, position, topic, langsQuery, showLanguage }: PodcastCardProps) {
  const t = await getTranslations("recs");
  const format = await getFormatter();
  const titleId = `podcast-${p.id}`;

  return (
    <article aria-labelledby={titleId} className="shadow-brutal flex h-full flex-col gap-4 border-4 border-ink bg-white p-4 sm:p-5">
      <div className="flex items-start gap-4">
        <div className="relative">
          <PodcastArtwork src={p.artworkUrl} size={88} />
          <span
            aria-hidden="true"
            className="tilt-left absolute -start-3 -top-3 grid size-9 place-items-center border-[3px] border-ink bg-sun text-base font-black"
          >
            {position}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 id={titleId} className="text-xl font-black leading-tight" dir="auto">
            <span className="sr-only">#{position}. </span>
            {p.title}
          </h3>
          <p className="mt-1 text-sm font-semibold" dir="auto">
            {p.host}
          </p>
        </div>
      </div>

      {p.description && (
        <p className="line-clamp-4 text-base leading-snug" dir="auto">
          {p.description}
        </p>
      )}

      <ul className="flex flex-wrap gap-2 text-xs font-bold">
        <li className="border-2 border-ink bg-cream px-2 py-0.5">
          {p.chartRank
            ? t("chartRank", { rank: p.chartRank, country: t(`country.${p.chartCountry}`) })
            : t("searchFind")}
        </li>
        <li className="border-2 border-ink bg-cream px-2 py-0.5">{t("episodes", { count: p.episodeCount })}</li>
        {p.lastEpisodeAt && (
          <li className="border-2 border-ink bg-cream px-2 py-0.5">
            {t("lastEpisode", {
              date: format.dateTime(new Date(p.lastEpisodeAt), { day: "numeric", month: "short" }),
            })}
          </li>
        )}
        {p.serial && <li className="border-2 border-ink bg-lilac px-2 py-0.5">{t("serial")}</li>}
        {p.explicit && <li className="border-2 border-ink bg-tomato px-2 py-0.5">{t("explicit")}</li>}
        {showLanguage && (
          <li className="border-2 border-ink bg-sky px-2 py-0.5" lang="en">
            {LANG_SHORT[p.language]}
          </li>
        )}
      </ul>

      <Link
        href={{ pathname: `/${topic}/${p.id}`, query: langsQuery ? { langs: langsQuery } : {} }}
        className={buttonClasses("primary", "mt-auto self-start")}
        aria-label={t("viewEpisodesOf", { title: p.title })}
      >
        {t("viewEpisodes")}
        <Arrow className="size-5" />
      </Link>
    </article>
  );
}
