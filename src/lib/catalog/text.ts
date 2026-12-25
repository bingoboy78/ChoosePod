// Plain-text helpers for podcast descriptions, which arrive as HTML, CDATA and entities.

const NAMED: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  laquo: "«",
  raquo: "»",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
};

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const n = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : match;
    }
    return NAMED[code.toLowerCase()] ?? match;
  });
}

export function stripHtml(input: string): string {
  const once = decodeEntities(
    input
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<br\s*\/?>|<\/p>|<\/li>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  );
  // Some feeds escape their HTML ("&lt;p&gt;"), so tags only show up after decoding.
  // A letter right after "<" is required: "a < b" and "<3" are text, not tags.
  return decodeEntities(once.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<\/?[a-z][^>]*>/gi, " "))
    .replace(/\s+/g, " ")
    .trim();
}

// Cut at a word boundary and add an ellipsis.
export function truncate(s: string, max: number): string {
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const endsOnWord = /\s/.test(s[max - 1]); // the cut already falls between words
  const lastSpace = cut.lastIndexOf(" ");
  return (endsOnWord || lastSpace <= max * 0.6 ? cut : cut.slice(0, lastSpace)).replace(/[\s,.;:–—-]+$/, "") + "…";
}

export function cleanDescription(raw: string | undefined, max = 320): string {
  return raw ? truncate(stripHtml(raw), max) : "";
}

// Language by alphabet: the cheap first check before reading the feed.
export function scriptOf(text: string): "he" | "ru" | "latin" {
  if (/[֐-׿]/.test(text)) return "he";
  if (/[Ѐ-ӿ]/.test(text)) return "ru";
  return "latin";
}
