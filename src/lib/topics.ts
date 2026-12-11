// The 9 topics approved after the data spike (see docs/PLAN.md).
// Names and descriptions live in messages/*.json under topics.items.<slug>.
// appleGenres are Apple Podcasts genre ids (charts → popular shows);
// searchTerms widen the pool, mostly for young "emerging" shows that haven't charted yet.

export type TopicColor = "tomato" | "lime" | "sky" | "sun" | "bubblegum" | "tangerine" | "lilac";

export interface Topic {
  slug: string;
  emoji: string;
  color: TopicColor;
  appleGenres: number[];
  searchTerms?: { en: string; he: string; ru: string };
}

export const TOPICS: Topic[] = [
  {
    slug: "true-crime",
    emoji: "🔍",
    color: "tomato",
    appleGenres: [1488],
    searchTerms: { en: "true crime", he: "רצח", ru: "тру крайм" },
  },
  {
    slug: "self-growth",
    emoji: "🌱",
    color: "lime",
    appleGenres: [1500],
    searchTerms: { en: "self improvement", he: "התפתחות אישית", ru: "саморазвитие" },
  },
  {
    slug: "tech-ai",
    emoji: "🤖",
    color: "sky",
    appleGenres: [1318],
    searchTerms: { en: "artificial intelligence", he: "בינה מלאכותית", ru: "искусственный интеллект" },
  },
  {
    slug: "money",
    emoji: "💸",
    color: "sun",
    appleGenres: [1412],
    searchTerms: { en: "personal finance", he: "כלכלה אישית", ru: "личные финансы" },
  },
  {
    slug: "wellness",
    emoji: "🧘",
    color: "bubblegum",
    appleGenres: [1512, 1517],
    searchTerms: { en: "wellness", he: "בריאות", ru: "здоровье" },
  },
  {
    slug: "history",
    emoji: "🏛️",
    color: "tangerine",
    appleGenres: [1487],
    searchTerms: { en: "history", he: "היסטוריה", ru: "история" },
  },
  {
    slug: "science",
    emoji: "🔬",
    color: "lilac",
    appleGenres: [1533],
    searchTerms: { en: "science", he: "מדע", ru: "наука" },
  },
  {
    slug: "comedy",
    emoji: "😂",
    color: "sun",
    appleGenres: [1303],
    searchTerms: { en: "comedy", he: "קומדיה", ru: "юмор" },
  },
  {
    slug: "society",
    emoji: "🗣️",
    color: "lime",
    appleGenres: [1324],
    searchTerms: { en: "culture", he: "תרבות", ru: "общество" },
  },
];

export function getTopic(slug: string): Topic | undefined {
  return TOPICS.find((t) => t.slug === slug);
}

// Static class names so Tailwind can see them
export const TOPIC_BG: Record<TopicColor, string> = {
  tomato: "bg-tomato",
  lime: "bg-lime",
  sky: "bg-sky",
  sun: "bg-sun",
  bubblegum: "bg-bubblegum",
  tangerine: "bg-tangerine",
  lilac: "bg-lilac",
};
