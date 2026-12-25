import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { catalogGeneratedAt } from "@/lib/catalog/read";
import type { CatalogPodcast } from "@/lib/catalog/types";
import { PodcastArtwork } from "./PodcastArtwork";
import { Arrow } from "./ui/Arrow";

interface PodcastCardProps {
  podcast: CatalogPodcast;
  position: number; // 1–5 within its section
  topic: string;
  langsQuery: string; // carried to the podcast page so "Back to podcasts" restores the same view
  showLanguage: boolean; // only useful when several content languages are mixed
}

const LANG_SHORT = { en: "EN", he: "HE", ru: "RU" } as const;

/** Cover first, facts second. The whole card is the link (the title's link is stretched over it). */
export async function PodcastCard({ podcast: p, position, topic, langsQuery, showLanguage }: PodcastCardProps) {
  const t = await getTranslations("recs");
  const format = await getFormatter();
  const titleId = `podcast-${p.id}`;

  const facts = [
    p.chartRank ? t("chartRank", { rank: p.chartRank, country: t(`country.${p.chartCountry}`) }) : t("searchFind"),
    t("episodes", { count: p.episodeCount }),
    // A date after the snapshot is an episode that isn't out yet: say nothing rather than "new"
    p.lastEpisodeAt &&
      Date.parse(p.lastEpisodeAt) <= Date.parse(catalogGeneratedAt()) &&
      t("lastEpisode", { date: format.dateTime(new Date(p.lastEpisodeAt), { day: "numeric", month: "short" }) }),
  ].filter(Boolean);

  return (
    <article aria-labelledby={titleId} className="press relative flex h-full flex-col gap-3 border-4 border-ink bg-white p-3 sm:p-4">
      <div className="flex items-start gap-3 sm:gap-4">
        <div className="relative">
          <PodcastArtwork src={p.artworkUrl} size={112} />
          <span
            aria-hidden="true"
            className="tilt-left absolute -start-2 -top-2 grid size-8 place-items-center border-[3px] border-ink bg-sun text-base font-black"
          >
            {position}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 id={titleId} className="text-lg font-black leading-tight sm:text-xl" dir="auto">
            <Link
              href={{ pathname: `/${topic}/${p.id}`, query: langsQuery ? { langs: langsQuery } : {} }}
              aria-label={t("viewEpisodesOf", { title: p.title })}
              className="line-clamp-3 after:absolute after:inset-0"
            >
              {p.title}
            </Link>
          </h3>
          <p className="mt-1 line-clamp-1 text-sm font-semibold" dir="auto">
            {p.host}
          </p>
          {(p.serial || p.explicit || showLanguage) && (
            <ul className="mt-2 flex flex-wrap gap-1.5 text-xs font-bold">
              {p.serial && <li className="border-2 border-ink bg-lilac px-1.5">{t("serial")}</li>}
              {p.explicit && <li className="border-2 border-ink bg-tangerine px-1.5">{t("explicit")}</li>}
              {showLanguage && (
                <li className="border-2 border-ink bg-sky px-1.5" lang="en">
                  {LANG_SHORT[p.language]}
                </li>
              )}
            </ul>
          )}
        </div>
      </div>

      {p.description && (
        <p className="line-clamp-2 text-base leading-snug" dir="auto">
          {p.description}
        </p>
      )}

      <div className="mt-auto flex items-end justify-between gap-3">
        <p className="text-xs font-semibold leading-relaxed">{facts.join(" · ")}</p>
        <Arrow className="size-5 shrink-0" />
      </div>
    </article>
  );
}
