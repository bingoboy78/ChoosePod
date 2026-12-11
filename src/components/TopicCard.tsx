import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { TOPIC_BG, type Topic } from "@/lib/topics";
import { Arrow } from "./ui/Arrow";

export function TopicCard({ topic }: { topic: Topic }) {
  const t = useTranslations("topics");
  const name = t(`items.${topic.slug}.name`);

  return (
    <Link
      href={`/${topic.slug}`}
      aria-label={t("open", { name })}
      className={`press group flex h-full flex-col gap-4 border-4 border-ink p-5 ${TOPIC_BG[topic.color]}`}
    >
      <span
        aria-hidden="true"
        className="shadow-brutal-sm grid size-14 place-items-center border-[3px] border-ink bg-white text-3xl"
      >
        {topic.emoji}
      </span>
      <span className="flex flex-1 flex-col gap-1.5">
        <span className="text-2xl font-black uppercase leading-none tracking-tight">{name}</span>
        <span className="text-base font-medium leading-snug">{t(`items.${topic.slug}.description`)}</span>
      </span>
      <span className="grid size-11 place-items-center self-end border-[3px] border-ink bg-ink text-white transition-colors group-hover:bg-white group-hover:text-ink">
        <Arrow />
      </span>
    </Link>
  );
}
