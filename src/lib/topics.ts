// The topics a user can pick from (1 to 5 each), approved after spike 2 (see docs/PLAN.md, spike/results-wide.md).
// Every topic here has podcasts in all three content languages: English, Hebrew and Russian.
// Names and descriptions live in messages/*.json under topics.items.<slug>, group names under topics.groups.<group>.
// appleGenres are Apple Podcasts genre ids (charts → popular shows);
// searchTerms widen the pool, mostly for young "emerging" shows that haven't charted yet.
// Slugs are part of URLs: never rename one, people may have it saved.

export type TopicColor = "tomato" | "lime" | "sky" | "sun" | "bubblegum" | "tangerine" | "lilac";

export const TOPIC_GROUPS = ["stories", "money", "science", "health", "family", "culture", "news", "fun"] as const;
export type TopicGroup = (typeof TOPIC_GROUPS)[number];

export interface Topic {
  slug: string;
  group: TopicGroup;
  emoji: string;
  color: TopicColor;
  appleGenres: number[];
  searchTerms?: { en: string; he: string; ru: string };
}

// One colour per group, so the picker reads as sections
const GROUP_COLOR: Record<TopicGroup, TopicColor> = {
  stories: "tomato",
  money: "sun",
  science: "sky",
  health: "lime",
  family: "tangerine",
  culture: "lilac",
  news: "tomato",
  fun: "bubblegum",
};

const t = (
  group: TopicGroup,
  slug: string,
  emoji: string,
  appleGenres: number[],
  en: string,
  he: string,
  ru: string,
): Topic => ({ slug, group, emoji, color: GROUP_COLOR[group], appleGenres, searchTerms: { en, he, ru } });

export const TOPICS: Topic[] = [
  // Stories
  t("stories", "true-crime", "🔍", [1488], "true crime", "רצח", "тру крайм"),
  t("stories", "documentary", "🎞️", [1543], "documentary", "תחקיר", "документальный"),

  // Money & work
  t("money", "money", "💸", [1412], "personal finance", "כלכלה אישית", "личные финансы"),
  t("money", "business", "💼", [1321], "business", "עסקים", "бизнес"),
  t("money", "entrepreneurship", "🚀", [1493], "startup", "יזמות", "предпринимательство"),
  t("money", "careers", "🧭", [1410], "career", "קריירה", "карьера"),
  t("money", "marketing", "📣", [1492], "marketing", "שיווק", "маркетинг"),

  // Science & tech
  t("science", "tech-ai", "🤖", [1318], "artificial intelligence", "בינה מלאכותית", "искусственный интеллект"),
  t("science", "science", "🔬", [1533], "science", "מדע", "наука"),
  t("science", "nature", "🌿", [1537, 1541], "nature", "טבע", "природа"),
  t("science", "psychology", "🧠", [1535], "psychology", "פסיכולוגיה", "психология"),

  // Health & self
  t("health", "wellness", "🧘", [1512], "wellness", "בריאות", "здоровье"),
  t("health", "mental-health", "💬", [1517], "mental health", "בריאות הנפש", "психическое здоровье"),
  t("health", "fitness", "🏃", [1514, 1551], "fitness", "כושר", "фитнес"),
  t("health", "nutrition", "🥗", [1515], "nutrition", "תזונה", "питание"),
  t("health", "medicine", "🩺", [1518], "medicine", "רפואה", "медицина"),
  t("health", "self-growth", "🌱", [1500], "self improvement", "התפתחות אישית", "саморазвитие"),

  // Family & relationships
  t("family", "relationships", "❤️", [1544], "relationships", "זוגיות", "отношения"),
  t("family", "parenting", "🍼", [1521], "parenting", "הורות", "родительство"),
  t("family", "kids", "🧸", [1520, 1519], "stories for kids", "סיפורים לילדים", "сказки для детей"),

  // Culture
  t("culture", "history", "🏛️", [1487], "history", "היסטוריה", "история"),
  t("culture", "books", "📚", [1482], "books", "ספרים", "книги"),
  t("culture", "film-tv", "🎬", [1309], "movies", "סרטים", "кино"),
  t("culture", "music", "🎵", [1310], "music", "מוזיקה", "музыка"),
  t("culture", "arts", "🎨", [1301], "art", "אמנות", "искусство"),
  t("culture", "food", "🍳", [1306], "food", "אוכל", "кулинария"),
  t("culture", "fashion-beauty", "💄", [1459], "beauty", "אופנה", "мода"),
  t("culture", "philosophy", "🤔", [1443], "philosophy", "פילוסופיה", "философия"),
  t("culture", "spirituality", "🕯️", [1314], "spirituality", "רוחניות", "духовность"),
  t("culture", "judaism", "✡️", [1441], "judaism", "יהדות", "иудаизм"),
  t("culture", "travel", "✈️", [1320], "travel", "טיולים", "путешествия"),
  t("culture", "society", "🗣️", [1324], "culture", "תרבות", "общество"),

  // News
  t("news", "news", "📰", [1526, 1489], "news", "חדשות", "новости"),
  t("news", "politics", "🗳️", [1527], "politics", "פוליטיקה", "политика"),

  // Fun & hobbies
  t("fun", "comedy", "😂", [1303], "comedy", "קומדיה", "юмор"),
  t("fun", "sports", "⚽", [1545], "sports", "ספורט", "спорт"),
  t("fun", "games", "🎮", [1509, 1507], "video games", "גיימינג", "игры"),
  t("fun", "languages", "🔤", [1498], "learn english", "ללמוד אנגלית", "английский язык"),
  t("fun", "cars", "🚗", [1503], "cars", "רכב", "автомобили"),
];

export function getTopic(slug: string): Topic | undefined {
  return TOPICS.find((t) => t.slug === slug);
}

export function topicsInGroup(group: TopicGroup): Topic[] {
  return TOPICS.filter((t) => t.group === group);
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
