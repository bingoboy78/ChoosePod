import { connection } from "next/server";
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { CatalogPodcast } from "@/lib/catalog/types";
import { getEpisodePick } from "@/lib/episodes/get";
import { chooseEpisode, shuffle } from "@/lib/episodes/lucky";
import { softHyphens } from "@/lib/hyphens";
import { EpisodePlayer } from "./EpisodePlayer";
import { PodcastArtwork } from "./PodcastArtwork";
import { ShuffleButton } from "./ShuffleButton";

// A feed that doesn't answer is skipped; after this many tries the block just stays away
const MAX_TRIES = 3;

interface Props {
  /** The podcasts on screen, each with its topic (the home screen mixes the visitor's topics) */
  candidates: { podcast: CatalogPodcast; topic: string }[];
  langsQuery: string;
  /** Show the topic's name: useful when the candidates come from several topics */
  showTopic?: boolean;
}

/** "Listen right now": one random episode at the top of a topic, ready to play. */
export async function LuckyEpisode({ candidates, langsQuery, showTopic = false }: Props) {
  await connection(); // a new pick on every visit, never baked into the prerender
  const t = await getTranslations("lucky");
  const te = await getTranslations("episodes");
  const tt = await getTranslations("topics");
  const format = await getFormatter();

  for (const { podcast, topic } of shuffle(candidates).slice(0, MAX_TRIES)) {
    let episode;
    try {
      episode = chooseEpisode(await getEpisodePick(podcast.feedUrl, podcast.serial));
    } catch {
      continue; // feed down: try another show
    }
    if (!episode?.audioUrl) continue;

    const published = episode.publishedAt ? new Date(episode.publishedAt) : null;
    const facts = [
      showTopic && softHyphens(tt(`items.${topic}.name`)),
      episode.durationMinutes !== null && te("minutes", { count: episode.durationMinutes }),
      published &&
        format.dateTime(published, {
          day: "numeric",
          month: "short",
          // The year only matters for older episodes
          year: published.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
        }),
    ].filter(Boolean);

    return (
      <section aria-labelledby="lucky-title" className="animate-rise border-4 border-ink bg-sun p-3 sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-3 sm:mb-4">
          <div>
            <h2 id="lucky-title" className="text-lg font-black uppercase leading-tight tracking-tight sm:text-2xl">
              {t("title")}
            </h2>
            <p className="text-sm font-semibold">{podcast.serial ? t("serialBadge") : t("badge")}</p>
          </div>
          <ShuffleButton />
        </div>

        <div className="border-[3px] border-ink bg-white p-3 sm:p-4">
          <EpisodePlayer
            track={{
              src: episode.audioUrl,
              title: episode.title,
              podcast: podcast.title,
              artwork: podcast.artworkUrl,
              href: `/${topic}/${podcast.id}`,
            }}
            summary={
              <div className="flex items-center gap-3 sm:gap-4">
                <PodcastArtwork src={podcast.artworkUrl} size={80} />
                <div className="min-w-0">
                  <Link
                    href={{ pathname: `/${topic}/${podcast.id}`, query: { langs: langsQuery } }}
                    className="line-clamp-1 text-sm font-bold underline decoration-2 underline-offset-2"
                    dir="auto"
                  >
                    {podcast.title}
                  </Link>
                  <h3 className="mt-0.5 line-clamp-3 text-base font-black leading-tight sm:text-xl" dir="auto">
                    {episode.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold">{facts.join(" · ")}</p>
                </div>
              </div>
            }
            details={
              episode.description && (
                <p className="line-clamp-3 leading-snug" dir="auto">
                  {episode.description}
                </p>
              )
            }
          />
        </div>
      </section>
    );
  }

  return null;
}

/** Same footprint as the block, so the list below doesn't jump when it arrives */
export function LuckyEpisodeSkeleton() {
  return <div aria-hidden="true" className="h-48 animate-pulse border-4 border-ink bg-sun/60 sm:h-56" />;
}
