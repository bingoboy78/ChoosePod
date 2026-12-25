import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { EpisodeList } from "@/components/EpisodeList";
import { PodcastArtwork } from "@/components/PodcastArtwork";
import { TrackEpisodesView } from "@/components/TrackEpisodesView";
import { buttonClasses } from "@/components/ui/button";
import { Arrow } from "@/components/ui/Arrow";
import { Loader } from "@/components/ui/Loader";
import { Link } from "@/i18n/navigation";
import { findPodcast } from "@/lib/catalog/read";
import { parseContentLangs } from "@/lib/catalog/select";
import { getTopic } from "@/lib/topics";

type Props = PageProps<"/[locale]/[topic]/[podcast]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, topic, podcast: id } = await params;
  const podcast = findPodcast(id);
  if (!podcast) return {};
  return {
    title: podcast.title,
    description: podcast.description || podcast.host,
    alternates: { canonical: `/${locale}/${topic}/${id}` },
    // Shared podcast links show the show's own cover
    openGraph: podcast.artworkUrl ? { images: [{ url: podcast.artworkUrl, width: 600, height: 600 }] } : undefined,
    twitter: { card: "summary" },
  };
}

export default function PodcastPage({ params, searchParams }: Props) {
  return (
    <div className="py-8 sm:py-12">
      <Suspense fallback={<Loader />}>
        <PodcastView params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function PodcastView({ params, searchParams }: Props) {
  const [{ topic: slug, podcast: id }, query] = await Promise.all([params, searchParams]);
  const topic = getTopic(slug);
  const podcast = findPodcast(id);
  if (!topic || !podcast) notFound();

  const t = await getTranslations("podcast");
  const tt = await getTranslations("topics");
  const langs = parseContentLangs(query.langs).join(",");

  return (
    <>
      <nav aria-label={t("navigation")} className="flex flex-wrap gap-4">
        <Link href={{ pathname: `/${slug}`, query: langs ? { langs } : {} }} className={buttonClasses("primary")}>
          <Arrow back className="size-5" />
          {t("backToPodcasts")}
        </Link>
        <Link href="/" className={buttonClasses("secondary")}>
          {tt("changeTopic")}
        </Link>
      </nav>

      <header className="shadow-brutal-lg animate-rise mt-8 flex flex-col gap-6 border-4 border-ink bg-white p-5 sm:flex-row sm:p-8">
        <PodcastArtwork src={podcast.artworkUrl} alt={t("artworkAlt", { title: podcast.title })} size={160} />
        <div className="min-w-0">
          <p className="text-sm font-black uppercase tracking-tight">{tt(`items.${topic.slug}.name`)}</p>
          <h1 className="mt-2 text-[clamp(1.9rem,6vw,3.5rem)] font-black leading-none tracking-tight" dir="auto">
            {podcast.title}
          </h1>
          <p className="mt-2 text-lg font-semibold" dir="auto">
            {podcast.host}
          </p>
          {podcast.description && (
            <p className="mt-4 max-w-3xl text-base leading-relaxed" dir="auto">
              {podcast.description}
            </p>
          )}
          <a
            href={podcast.appleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-block font-black underline decoration-[3px] underline-offset-4 hover:bg-sun"
          >
            {t("openInApple")}
            <span className="sr-only"> ({t("newTab")})</span>
          </a>
        </div>
      </header>

      {/* The header shows at once; episodes stream in as the feed is read */}
      <Suspense fallback={<Loader />}>
        <EpisodeList podcast={podcast} topic={topic.slug} />
      </Suspense>
      <TrackEpisodesView podcastId={podcast.id} topic={topic.slug} contentLang={podcast.language} />
    </>
  );
}
