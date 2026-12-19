import { connection } from "next/server";
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { CatalogPodcast } from "@/lib/catalog/types";
import { getEpisodePick } from "@/lib/episodes/get";
import { chooseEpisode, shuffle } from "@/lib/episodes/lucky";
import { EpisodePlayer } from "./EpisodePlayer";
import { PodcastArtwork } from "./PodcastArtwork";
import { ShuffleButton } from "./ShuffleButton";
import { Badge } from "./ui/Badge";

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

    return (
      <section aria-labelledby="lucky-title" className="shadow-brutal-lg animate-rise border-4 border-ink bg-sun p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h2 id="lucky-title" className="text-2xl font-black uppercase tracking-tight sm:text-3xl">
            {t("title")}
          </h2>
          <Badge className="bg-white" tilt="right">
            {podcast.serial ? t("serialBadge") : t("badge")}
          </Badge>
        </div>

        <div className="mt-5 flex flex-col gap-4 border-4 border-ink bg-white p-4 sm:p-6">
          <div className="flex items-start gap-4">
            <PodcastArtwork src={podcast.artworkUrl} size={72} />
            <div className="min-w-0">
              <p className="text-sm font-black uppercase tracking-tight" dir="auto">
                {podcast.title}
                {showTopic && <span className="font-bold normal-case"> · {tt(`items.${topic}.name`)}</span>}
              </p>
              <h3 className="mt-1 text-xl font-black leading-tight sm:text-2xl" dir="auto">
                {episode.title}
              </h3>
              <p className="mt-2 flex flex-wrap gap-2 text-sm font-bold">
                {episode.publishedAt && (
                  <time dateTime={episode.publishedAt} className="border-2 border-ink bg-cream px-2 py-0.5">
                    {format.dateTime(new Date(episode.publishedAt), { day: "numeric", month: "long", year: "numeric" })}
                  </time>
                )}
                {episode.durationMinutes !== null && (
                  <span className="border-2 border-ink bg-cream px-2 py-0.5">
                    {te("minutes", { count: episode.durationMinutes })}
                  </span>
                )}
              </p>
            </div>
          </div>
          {episode.description && (
            <p className="line-clamp-3 leading-relaxed" dir="auto">
              {episode.description}
            </p>
          )}
          <EpisodePlayer src={episode.audioUrl} title={episode.title} podcast={podcast.title} artwork={podcast.artworkUrl} />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <ShuffleButton />
          <Link
            href={{ pathname: `/${topic}/${podcast.id}`, query: { langs: langsQuery } }}
            className="font-black underline decoration-4 underline-offset-4 hover:bg-white"
          >
            {t("morePodcast")}
          </Link>
        </div>
      </section>
    );
  }

  return null;
}

/** Same footprint as the block, so the list below doesn't jump when it arrives */
export function LuckyEpisodeSkeleton() {
  return <div aria-hidden="true" className="shadow-brutal-lg h-80 animate-pulse border-4 border-ink bg-sun/60" />;
}
