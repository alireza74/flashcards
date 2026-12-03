// Vergleichsschluessel fuer den Duplikat-Hinweis. Ohne Abhaengigkeiten zur App, damit ihn auch das
// Sende-Skript (frontend/scripts/send-cards.ts) nutzen kann.

// Artikel und Zusaetze, die beim Duplikat-Vergleich wegfallen ("the house" = "house", "to go" = "go").
const LEADING_WORDS: Record<string, string[]> = {
  en: ['the', 'a', 'an', 'to'],
  de: ['der', 'die', 'das', 'ein', 'eine'],
  fr: ['le', 'la', 'les', 'un', 'une', "l'"],
  es: ['el', 'la', 'los', 'las', 'un', 'una'],
  it: ['il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'una', "l'"],
};

/** Bereinigter Vergleichsschluessel: ohne HTML, Klein, ohne Artikel, Leerzeichen zusammengefasst. */
export function normalizeDedupeKey(text: string, lang: string | null): string {
  let key = text
    .replace(/<[^>]*>/g, ' ')
    // Formatzeichen (fett, Code) zaehlen nicht: "**Haus**" und "Haus" sind dasselbe Wort
    .replace(/\*\*|`/g, '')
    .replace(/&nbsp;/g, ' ')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  const words = LEADING_WORDS[lang?.split('-')[0] ?? ''] ?? [];
  for (const word of words) {
    if (word.endsWith("'") && key.startsWith(word)) {
      key = key.slice(word.length).trim();
      break;
    }
    if (key.startsWith(`${word} `)) {
      key = key.slice(word.length + 1).trim();
      break;
    }
  }
  return key;
}
