import { Suspense } from "react";
import type { Metadata } from "next";
import { languageAlternates } from "@/lib/site";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Recommendations } from "@/components/Recommendations";
import { buttonClasses } from "@/components/ui/button";
import { Arrow } from "@/components/ui/Arrow";
import { Loader } from "@/components/ui/Loader";
import { Link } from "@/i18n/navigation";
import { softHyphens } from "@/lib/hyphens";
import { getTopic, TOPIC_BG, TOPICS } from "@/lib/topics";

type Props = PageProps<"/[locale]/[topic]">;

export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, topic: slug } = await params;
  if (!getTopic(slug)) return {};
  const t = await getTranslations("topics");
  return {
    title: t(`items.${slug}.name`),
    description: t(`items.${slug}.description`),
    alternates: { canonical: `/${locale}/${slug}`, languages: languageAlternates(`/${slug}`) },
  };
}

// The shell (back button) is shared by every topic, so navigation is instant;
// everything that depends on the URL or cookies streams in inside <Suspense>.
export default async function TopicPage({ params, searchParams }: Props) {
  const t = await getTranslations("topics");
  return (
    <div className="py-5 sm:py-10">
      <Link href="/" className={buttonClasses("secondary")}>
        <Arrow back className="size-5" />
        {t("changeTopic")}
      </Link>
      <Suspense fallback={<TopicHeaderSkeleton />}>
        <TopicHeader params={params} />
      </Suspense>
      <Suspense fallback={<Loader />}>
        <TopicRecommendations params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function TopicHeader({ params }: Pick<Props, "params">) {
  const { topic: slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();
  const t = await getTranslations("topics");

  return (
    <header className={`animate-rise mt-5 border-4 border-ink p-4 sm:mt-8 sm:p-8 ${TOPIC_BG[topic.color]}`}>
      <h1 className="text-[clamp(1.6rem,7vw,4rem)] font-black uppercase leading-none tracking-tighter">
        <span aria-hidden="true">{topic.emoji} </span>
        {softHyphens(t(`items.${topic.slug}.name`))}
      </h1>
      <p className="mt-2 text-base font-medium sm:text-xl">{t(`items.${topic.slug}.description`)}</p>
    </header>
  );
}

async function TopicRecommendations({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const [{ topic }, query] = await Promise.all([params, searchParams]);
  if (!getTopic(topic)) return null; // TopicHeader renders the 404
  return <Recommendations topic={topic} langsParam={query.langs} />;
}

function TopicHeaderSkeleton() {
  return <div aria-hidden="true" className="mt-5 h-24 border-4 border-ink bg-white sm:mt-8 sm:h-44" />;
}
