const V = "aeiouyаеёиоуыэюя";
const C = "bcdfghjklmnpqrstvwxzбвгджзйклмнпрстфхцчшщ";
const BREAK = new RegExp(`([${V}])(?=[${C}][${V}])`, "gi");

/**
 * Invisible hyphenation points for words too long for a phone tile ("Предпринимательство").
 * Browsers' own hyphenation (CSS hyphens: auto) depends on dictionaries many devices lack.
 * Breaks only between a vowel and "consonant + vowel", never next to the word's first or last two letters.
 */
export function softHyphens(text: string, longerThan = 11): string {
  return text.replace(/\p{L}+/gu, (word) =>
    word.length <= longerThan
      ? word
      : word.replace(BREAK, (v, _g, at: number) => (at < 1 || at > word.length - 4 ? v : `${v}\u00AD`)),
  );
}
