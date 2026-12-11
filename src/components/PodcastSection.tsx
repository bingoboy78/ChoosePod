import { getTranslations } from "next-intl/server";
import type { CatalogPodcast, PopularityStatus } from "@/lib/catalog/types";
import { PodcastCard } from "./PodcastCard";
import { Badge } from "./ui/Badge";

interface PodcastSectionProps {
  kind: PopularityStatus;
  podcasts: CatalogPodcast[];
  topic: string;
  langsQuery: string;
  showLanguage: boolean;
}

export async function PodcastSection({ kind, podcasts, topic, langsQuery, showLanguage }: PodcastSectionProps) {
  const t = await getTranslations("recs");
  const headingId = `section-${kind}`;

  return (
    <section aria-labelledby={headingId} className="animate-rise">
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 id={headingId} className="text-3xl font-black uppercase tracking-tight sm:text-4xl">
          {t(`${kind}.title`)}
        </h2>
        <Badge className={kind === "popular" ? "bg-sun" : "bg-lime"} tilt={kind === "popular" ? "left" : "right"}>
          {t(`${kind}.badge`)}
        </Badge>
      </div>

      {podcasts.length === 0 ? (
        <p className="border-[3px] border-dashed border-ink p-5 font-semibold">{t(`${kind}.empty`)}</p>
      ) : (
        <ol className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {podcasts.map((p, i) => (
            <li key={p.id} className="md:even:mt-6">
              <PodcastCard podcast={p} position={i + 1} topic={topic} langsQuery={langsQuery} showLanguage={showLanguage} />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
