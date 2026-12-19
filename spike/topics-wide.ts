// Spike 2 (2026-12-19): a wide list of candidate topics from Apple Podcasts categories,
// to see which ones have enough podcasts in English, Hebrew and Russian.
// Run with the regular catalog builder:
//   node scripts/build-catalog.ts --cache --topics spike/topics-wide.ts --out spike/catalog-wide.json
// Apple genre ids: https://podcasts.apple.com genre pages (parent category in the comment).

import type { Topic } from "../src/lib/topics.ts";

type Candidate = Omit<Topic, "group"> & { group: string };

const c = (
  group: string,
  slug: string,
  emoji: string,
  appleGenres: number[],
  en: string,
  he: string,
  ru: string,
): Candidate => ({ group, slug, emoji, color: "sun", appleGenres, searchTerms: { en, he, ru } });

export const TOPICS: Candidate[] = [
  // Stories & crime
  c("stories", "true-crime", "🔍", [1488], "true crime", "רצח", "тру крайм"),
  c("stories", "documentary", "🎞️", [1543], "documentary", "תחקיר", "документальный"),
  c("stories", "fiction", "📻", [1483], "audio drama", "תסכית", "аудиоспектакль"),

  // Money & work
  c("money", "money", "💸", [1412], "personal finance", "כלכלה אישית", "личные финансы"),
  c("money", "business", "💼", [1321], "business", "עסקים", "бизнес"),
  c("money", "entrepreneurship", "🚀", [1493], "startup", "יזמות", "предпринимательство"),
  c("money", "careers", "🧭", [1410], "career", "קריירה", "карьера"),
  c("money", "marketing", "📣", [1492], "marketing", "שיווק", "маркетинг"),

  // Science & tech
  c("science", "tech-ai", "🤖", [1318], "artificial intelligence", "בינה מלאכותית", "искусственный интеллект"),
  c("science", "science", "🔬", [1533], "science", "מדע", "наука"),
  c("science", "space", "🪐", [1538], "astronomy", "אסטרונומיה", "космос"),
  c("science", "nature", "🌿", [1537, 1541], "nature", "טבע", "природа"),
  c("science", "psychology", "🧠", [1535], "psychology", "פסיכולוגיה", "психология"),

  // Health & self
  c("health", "wellness", "🧘", [1512], "wellness", "בריאות", "здоровье"),
  c("health", "mental-health", "💬", [1517], "mental health", "בריאות הנפש", "психическое здоровье"),
  c("health", "fitness", "🏃", [1514, 1551], "fitness", "כושר", "фитнес"),
  c("health", "nutrition", "🥗", [1515], "nutrition", "תזונה", "питание"),
  c("health", "medicine", "🩺", [1518], "medicine", "רפואה", "медицина"),
  c("health", "self-growth", "🌱", [1500], "self improvement", "התפתחות אישית", "саморазвитие"),

  // Family & relationships
  c("family", "relationships", "❤️", [1544], "relationships", "זוגיות", "отношения"),
  c("family", "parenting", "🍼", [1521], "parenting", "הורות", "родительство"),
  c("family", "kids", "🧸", [1520, 1519], "stories for kids", "סיפורים לילדים", "сказки для детей"),

  // Culture
  c("culture", "history", "🏛️", [1487], "history", "היסטוריה", "история"),
  c("culture", "books", "📚", [1482], "books", "ספרים", "книги"),
  c("culture", "film-tv", "🎬", [1309], "movies", "סרטים", "кино"),
  c("culture", "music", "🎵", [1310], "music", "מוזיקה", "музыка"),
  c("culture", "arts", "🎨", [1301], "art", "אמנות", "искусство"),
  c("culture", "food", "🍳", [1306], "food", "אוכל", "кулинария"),
  c("culture", "fashion-beauty", "💄", [1459], "beauty", "אופנה", "мода"),
  c("culture", "philosophy", "🤔", [1443], "philosophy", "פילוסופיה", "философия"),
  c("culture", "spirituality", "🕯️", [1314], "spirituality", "רוחניות", "духовность"),
  c("culture", "judaism", "✡️", [1441], "judaism", "יהדות", "иудаизм"),
  c("culture", "travel", "✈️", [1320], "travel", "טיולים", "путешествия"),
  c("culture", "society", "🗣️", [1324], "culture", "תרבות", "общество"),

  // News & society
  c("news", "news", "📰", [1526, 1489], "news", "חדשות", "новости"),
  c("news", "politics", "🏛", [1527], "politics", "פוליטיקה", "политика"),

  // Fun & hobbies
  c("fun", "comedy", "😂", [1303], "comedy", "קומדיה", "юмор"),
  c("fun", "sports", "⚽", [1545], "sports", "ספורט", "спорт"),
  c("fun", "games", "🎮", [1509, 1507], "video games", "גיימינג", "игры"),
  c("fun", "languages", "🗣", [1498], "learn english", "ללמוד אנגלית", "английский язык"),
  c("fun", "cars", "🚗", [1503], "cars", "רכב", "автомобили"),
  c("fun", "home-garden", "🪴", [1508], "gardening", "גינון", "сад и огород"),
];
