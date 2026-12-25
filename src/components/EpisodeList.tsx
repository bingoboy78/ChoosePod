import { getFormatter, getTranslations } from "next-intl/server";
import type { CatalogPodcast } from "@/lib/catalog/types";
import { getEpisodePick } from "@/lib/episodes/get";
import type { EpisodePick } from "@/lib/episodes/pick";
import { EpisodePlayer } from "./EpisodePlayer";
import { RetryButton } from "./RetryButton";
import { Badge } from "./ui/Badge";

export async function EpisodeList({ podcast, topic }: { podcast: CatalogPodcast; topic: string }) {
  const t = await getTranslations("episodes");
  const format = await getFormatter();

  let pick: EpisodePick;
  try {
    pick = await getEpisodePick(podcast.feedUrl, podcast.serial);
  } catch {
    return (
      <section aria-labelledby="episodes-title" role="alert" className="shadow-brutal mt-12 border-4 border-ink bg-white p-6">
        <h2 id="episodes-title" className="text-2xl font-black">
          {t("errorTitle")}
        </h2>
        <p className="mt-2 font-medium">{t("errorText")}</p>
        <div className="mt-5">
          <RetryButton />
        </div>
      </section>
    );
  }

  const heading =
    pick.mode === "latest"
      ? t("latestTitle", { count: pick.episodes.length })
      : pick.season !== null
        ? t("seasonStartTitle", { season: pick.season })
        : t("serialStartTitle");

  return (
    <section aria-labelledby="episodes-title" className="animate-rise mt-12 pb-16">
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 id="episodes-title" className="text-3xl font-black uppercase tracking-tight sm:text-4xl">
          {heading}
        </h2>
        <Badge className={pick.mode === "latest" ? "bg-sky" : "bg-lilac"} tilt="right">
          {pick.mode === "latest" ? t("latestBadge") : t("serialBadge")}
        </Badge>
      </div>

      <ol className="flex flex-col gap-6">
        {pick.episodes.map((ep, i) => {
          const titleId = `episode-${i + 1}`;
          return (
            <li key={ep.id || i}>
              <article
                aria-labelledby={titleId}
                className="shadow-brutal flex flex-col gap-4 border-4 border-ink bg-white p-4 sm:flex-row sm:p-6"
              >
                <span
                  aria-hidden="true"
                  className="tilt-left grid size-14 shrink-0 place-items-center border-[3px] border-ink bg-sun text-3xl font-black"
                >
                  {i + 1}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <h3 id={titleId} className="text-xl font-black leading-tight sm:text-2xl" dir="auto">
                    <span className="sr-only">{i + 1}. </span>
                    {ep.title}
                  </h3>
                  <p className="flex flex-wrap gap-2 text-sm font-bold">
                    {ep.publishedAt && (
                      <time dateTime={ep.publishedAt} className="border-2 border-ink bg-cream px-2 py-0.5">
                        {format.dateTime(new Date(ep.publishedAt), { day: "numeric", month: "long", year: "numeric" })}
                      </time>
                    )}
                    {ep.durationMinutes !== null && (
                      <span className="border-2 border-ink bg-cream px-2 py-0.5">
                        {t("minutes", { count: ep.durationMinutes })}
                      </span>
                    )}
                    {ep.episode !== null && pick.mode === "seasonStart" && (
                      <span className="border-2 border-ink bg-lilac px-2 py-0.5">{t("episodeNo", { n: ep.episode })}</span>
                    )}
                  </p>
                  {ep.description && (
                    <p className="text-base leading-relaxed max-sm:line-clamp-6" dir="auto">
                      {ep.description}
                    </p>
                  )}
                  {ep.audioUrl && (
                    <EpisodePlayer
                      track={{
                        src: ep.audioUrl,
                        title: ep.title,
                        podcast: podcast.title,
                        artwork: podcast.artworkUrl,
                        href: `/${topic}/${podcast.id}`,
                      }}
                    />
                  )}
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
