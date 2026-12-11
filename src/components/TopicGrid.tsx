import { useTranslations } from "next-intl";
import { TOPICS } from "@/lib/topics";
import { TopicCard } from "./TopicCard";

export function TopicGrid() {
  const t = useTranslations("topics");
  return (
    <section aria-labelledby="topics-title" className="pb-20">
      <h2 id="topics-title" className="mb-8 text-3xl font-black uppercase tracking-tight sm:text-4xl">
        {t("heading")}
      </h2>
      {/* Middle column (or every 2nd card on tablets) sits lower: a deliberate, slightly off-grid look */}
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {TOPICS.map((topic) => (
          <li key={topic.slug} className="sm:max-lg:even:mt-6 lg:[&:nth-child(3n+2)]:mt-6">
            <TopicCard topic={topic} />
          </li>
        ))}
      </ul>
    </section>
  );
}
