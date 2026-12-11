// The 9 topics approved after the data spike (see docs/PLAN.md).
// Names and descriptions live in messages/*.json under topics.items.<slug>.
// appleGenres are Apple Podcasts genre ids; searchTerms fill gaps where no genre exists.

export type TopicColor = "tomato" | "lime" | "sky" | "sun" | "bubblegum" | "tangerine" | "lilac";

export interface Topic {
  slug: string;
  emoji: string;
  color: TopicColor;
  appleGenres: number[];
  searchTerms?: { en: string; he: string; ru: string };
}

export const TOPICS: Topic[] = [
  { slug: "true-crime", emoji: "🔍", color: "tomato", appleGenres: [1488] },
  { slug: "self-growth", emoji: "🌱", color: "lime", appleGenres: [1500] },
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
  { slug: "wellness", emoji: "🧘", color: "bubblegum", appleGenres: [1512, 1517] },
  { slug: "history", emoji: "🏛️", color: "tangerine", appleGenres: [1487] },
  { slug: "science", emoji: "🔬", color: "lilac", appleGenres: [1533] },
  { slug: "comedy", emoji: "😂", color: "sun", appleGenres: [1303] },
  { slug: "society", emoji: "🗣️", color: "lime", appleGenres: [1324] },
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
