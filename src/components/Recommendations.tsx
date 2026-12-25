import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { catalogGeneratedAt, getTopicCatalog } from "@/lib/catalog/read";
import { interleave } from "@/lib/catalog/select";
import { getContentLangs } from "@/lib/visitor";
import { Suspense } from "react";
import { ContentLangPicker } from "./ContentLangPicker";
import { LuckyEpisode, LuckyEpisodeSkeleton } from "./LuckyEpisode";
import { PodcastSection } from "./PodcastSection";
import { buttonClasses } from "./ui/button";

interface RecommendationsProps {
  topic: string;
  langsParam: string | string[] | undefined;
}

export async function Recommendations({ topic, langsParam }: RecommendationsProps) {
  const langs = await getContentLangs(langsParam);
  const t = await getTranslations("recs");
  const format = await getFormatter();

  const groups = langs.map((l) => getTopicCatalog(topic, l));
  const popular = interleave(groups.map((g) => g.popular));
  const emerging = interleave(groups.map((g) => g.emerging));
  const langsQuery = langs.join(",");
  const showLanguage = langs.length > 1;

  return (
    <div className="mt-5 flex flex-col gap-8 sm:mt-8 sm:gap-12">
      {/* First thing on the page: something to press play on right away */}
      {popular.length + emerging.length > 0 && (
        <Suspense fallback={<LuckyEpisodeSkeleton />}>
          <LuckyEpisode candidates={[...popular, ...emerging].map((podcast) => ({ podcast, topic }))} langsQuery={langsQuery} />
        </Suspense>
      )}

      <ContentLangPicker selected={langs} />

      {popular.length + emerging.length === 0 ? (
        <div className="shadow-brutal animate-rise border-4 border-ink bg-white p-6 sm:p-8">
          <p className="text-2xl font-black">{t("emptyTopic")}</p>
          <Link href="/" className={buttonClasses("primary", "mt-6")}>
            {t("changeTopic")}
          </Link>
        </div>
      ) : (
        <>
          <PodcastSection kind="popular" podcasts={popular} topic={topic} langsQuery={langsQuery} showLanguage={showLanguage} />
          <PodcastSection kind="emerging" podcasts={emerging} topic={topic} langsQuery={langsQuery} showLanguage={showLanguage} />
        </>
      )}

      <p className="pb-16 text-sm font-semibold">
        {t("dataNote", {
          date: format.dateTime(new Date(catalogGeneratedAt()), { day: "numeric", month: "long", year: "numeric" }),
        })}
      </p>
    </div>
  );
}
