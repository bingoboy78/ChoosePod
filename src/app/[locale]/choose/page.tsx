import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { TopicPicker } from "@/components/TopicPicker";
import { Loader } from "@/components/ui/Loader";
import { getContentLangs, getMyTopics } from "@/lib/visitor";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("choose");
  // A personal settings screen: nothing here for search engines
  return { title: t("title"), robots: { index: false } };
}

/** "Edit topics": the same picker as on the first visit, filled in with the current choice. */
export default async function ChoosePage() {
  const t = await getTranslations("choose");
  return (
    <div className="pt-8 sm:pt-12">
      <h1 className="mb-10 text-[clamp(2rem,8vw,4rem)] font-black uppercase leading-none tracking-tighter">
        {t("title")}
      </h1>
      <Suspense fallback={<Loader />}>
        <CurrentChoice />
      </Suspense>
    </div>
  );
}

async function CurrentChoice() {
  const [topics, langs] = await Promise.all([getMyTopics(), getContentLangs()]);
  return <TopicPicker initialTopics={topics} initialLangs={langs} editing={topics.length > 0} />;
}
