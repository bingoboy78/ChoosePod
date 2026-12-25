import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { Hero } from "@/components/Hero";
import { LuckyEpisode, LuckyEpisodeSkeleton } from "@/components/LuckyEpisode";
import { TopicCard } from "@/components/TopicCard";
import { TopicPicker } from "@/components/TopicPicker";
import { buttonClasses } from "@/components/ui/button";
import { Loader } from "@/components/ui/Loader";
import { Link } from "@/i18n/navigation";
import { getTopicCatalog } from "@/lib/catalog/read";
import { interleave } from "@/lib/catalog/select";
import { getTopic, type Topic } from "@/lib/topics";
import type { ContentLang } from "@/lib/catalog/types";
import { getContentLangs, getMyTopics } from "@/lib/visitor";

// The choice lives in this device's cookies, so everything below the fold-free shell streams in.
export default function HomePage() {
  return (
    <Suspense fallback={<Loader />}>
      <Home />
    </Suspense>
  );
}

/** Covers for a topic tile: its popular shows in the chosen languages, topped up with rising ones */
function coversOf(slug: string, langs: ContentLang[]): string[] {
  const groups = langs.map((lang) => getTopicCatalog(slug, lang));
  const shows = [...interleave(groups.map((g) => g.popular)), ...interleave(groups.map((g) => g.emerging))];
  return [...new Set(shows.map((p) => p.artworkUrl).filter(Boolean))].slice(0, 5);
}

async function Home() {
  const [slugs, langs] = await Promise.all([getMyTopics(), getContentLangs()]);

  // First visit (or the choice was cleared): introduce the app and ask for topics right away
  if (slugs.length === 0) {
    return (
      <>
        <Hero />
        <TopicPicker initialTopics={[]} initialLangs={langs} />
      </>
    );
  }

  const t = await getTranslations("home");
  const topics = slugs.map(getTopic).filter((x): x is Topic => Boolean(x));
  const candidates = topics.flatMap((topic) =>
    langs.flatMap((lang) => {
      const group = getTopicCatalog(topic.slug, lang);
      return [...group.popular, ...group.emerging].map((podcast) => ({ podcast, topic: topic.slug }));
    }),
  );

  return (
    <div className="flex flex-col gap-8 pb-20 pt-5 sm:gap-12 sm:pt-10">
      {candidates.length > 0 && (
        <Suspense fallback={<LuckyEpisodeSkeleton />}>
          <LuckyEpisode candidates={candidates} langsQuery={langs.join(",")} showTopic />
        </Suspense>
      )}

      <section aria-labelledby="my-topics-title">
        <div className="mb-4 flex items-center justify-between gap-3 sm:mb-8">
          <h1 id="my-topics-title" className="text-2xl font-black uppercase tracking-tight sm:text-4xl">
            {t("myTopics")}
          </h1>
          <Link href="/choose" aria-label={t("edit")} className={buttonClasses("secondary", "shrink-0 max-sm:px-3")}>
            <span aria-hidden="true">✎</span>
            <span className="max-sm:hidden">{t("edit")}</span>
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {topics.map((topic) => (
            <li key={topic.slug} className="max-lg:last:odd:col-span-2">
              <TopicCard topic={topic} covers={coversOf(topic.slug, langs)} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
