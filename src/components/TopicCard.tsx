import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { softHyphens } from "@/lib/hyphens";
import { TOPIC_BG, type Topic } from "@/lib/topics";
import { PodcastArtwork } from "./PodcastArtwork";

interface Props {
  topic: Topic;
  /** Covers of the topic's top podcasts, best first (up to 5 are shown) */
  covers: string[];
}

/** A topic as a stack of its podcasts' covers: people choose by covers, not by words. */
export function TopicCard({ topic, covers }: Props) {
  const t = useTranslations("topics");
  const name = t(`items.${topic.slug}.name`);

  return (
    <Link
      href={`/${topic.slug}`}
      aria-label={t("open", { name })}
      className={`press flex h-full flex-col gap-3 border-4 border-ink p-3 sm:p-5 ${TOPIC_BG[topic.color]}`}
    >
      {/* Three covers fit a phone tile; a wider tile has room for all five */}
      <span className="@container flex">
        {covers.slice(0, 5).map((src, i) => (
          <span
            key={src}
            style={{ zIndex: 5 - i }}
            className={`relative ${i > 0 ? "-ms-5" : ""} ${i > 2 ? "hidden @min-[14rem]:block" : ""}`}
          >
            <PodcastArtwork src={src} size={60} />
          </span>
        ))}
      </span>
      <span className="flex flex-1 flex-col gap-1">
        <span className="text-base font-black uppercase leading-tight tracking-tight sm:text-2xl">
          <span aria-hidden="true" className="max-sm:hidden">
            {topic.emoji}{" "}
          </span>
          {softHyphens(name)}
        </span>
        <span className="hidden text-base font-medium leading-snug sm:block">{t(`items.${topic.slug}.description`)}</span>
      </span>
    </Link>
  );
}
