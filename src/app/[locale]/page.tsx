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
import { getTopic, type Topic } from "@/lib/topics";
import { getContentLangs, getMyTopics } from "@/lib/visitor";

// The choice lives in this device's cookies, so everything below the fold-free shell streams in.
export default function HomePage() {
  return (
    <Suspense fallback={<Loader />}>
      <Home />
    </Suspense>
  );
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
    <div className="flex flex-col gap-12 pb-20 pt-8 sm:pt-12">
      {candidates.length > 0 && (
        <Suspense fallback={<LuckyEpisodeSkeleton />}>
          <LuckyEpisode candidates={candidates} langsQuery={langs.join(",")} showTopic />
        </Suspense>
      )}

      <section aria-labelledby="my-topics-title">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h1 id="my-topics-title" className="text-3xl font-black uppercase tracking-tight sm:text-4xl">
            {t("myTopics")}
          </h1>
          <Link href="/choose" className={buttonClasses("secondary")}>
            <span aria-hidden="true">✎</span>
            {t("edit")}
          </Link>
        </div>
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => (
            <li key={topic.slug} className="sm:max-lg:even:mt-6 lg:[&:nth-child(3n+2)]:mt-6">
              <TopicCard topic={topic} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
