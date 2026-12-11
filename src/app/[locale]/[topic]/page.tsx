import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { buttonClasses } from "@/components/ui/button";
import { Arrow } from "@/components/ui/Arrow";
import { Link } from "@/i18n/navigation";
import { getTopic, TOPIC_BG, TOPICS } from "@/lib/topics";

export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.slug }));
}

// The shell (back button) is shared by every topic, so navigation is instant;
// the topic-specific part reads the URL inside <Suspense>.
// Stage 2: topic header only. Recommendations (5 popular + 5 rising) arrive in stage 4.
export default async function TopicPage({ params }: PageProps<"/[locale]/[topic]">) {
  const t = await getTranslations("topics");
  return (
    <div className="py-8 sm:py-12">
      <Link href="/" className={buttonClasses("secondary")}>
        <Arrow back className="size-5" />
        {t("changeTopic")}
      </Link>
      <Suspense fallback={<TopicHeaderSkeleton />}>
        <TopicHeader params={params} />
      </Suspense>
    </div>
  );
}

async function TopicHeader({ params }: { params: PageProps<"/[locale]/[topic]">["params"] }) {
  const { topic: slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();
  const t = await getTranslations("topics");

  return (
    <header className={`shadow-brutal-lg mt-8 border-4 border-ink p-6 sm:p-10 ${TOPIC_BG[topic.color]}`}>
      <span aria-hidden="true" className="text-5xl">
        {topic.emoji}
      </span>
      <h1 className="mt-3 text-[clamp(2.2rem,8vw,4.5rem)] font-black uppercase leading-none tracking-tighter">
        {t(`items.${topic.slug}.name`)}
      </h1>
      <p className="mt-3 text-lg font-medium sm:text-xl">{t(`items.${topic.slug}.description`)}</p>
    </header>
  );
}

function TopicHeaderSkeleton() {
  return <div aria-hidden="true" className="shadow-brutal-lg mt-8 h-56 border-4 border-ink bg-white sm:h-64" />;
}
