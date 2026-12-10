// Vocabulary card in the new file format (docs/lernen/20-karten-senden.md): one label per field of the note
// type (study/vocabulary-fields.ts), meanings as list lines "- [note] translation *example*".
//
//   ## Karte
//   Artikel: die
//   Wort: Filiale
//   Wortart: Nomen
//   Plural: Filialen
//   Niveau: B2
//   Bedeutung:
//   - شعبه *Die Bank hat ihre Filiale im Dorf geschlossen.*
//   - [auf dem Schlauch stehen] چیزی را نفهمیدن *Ich stehe gerade auf dem Schlauch.*
//
// A card is in the new format when it has one of the labels Artikel, Wortart, Plural, Formen, Rektion, Stil,
// Synonyme, Merkhilfe (the converter always writes "Wortart:", also empty). Otherwise the old format applies:
// "Wort: die Filiale" and "- <forms>: <translation> *<example>*" in the field meaning (study/vocabulary.ts).
// Read by send/lesson-file.ts, written by scripts/convert-word-files.ts.

import {
  ARTICLES,
  formatArticles,
  MAX_SENSES,
  parseArticles,
  senseKey,
  WORD_CLASSES,
  type WordClass,
} from '../study/vocabulary-fields';

/** German file labels of the word class codes. */
export const WORD_CLASS_LABELS: Record<WordClass, string> = {
  noun: 'Nomen',
  verb: 'Verb',
  adjective: 'Adjektiv',
  adverb: 'Adverb',
  preposition: 'Präposition',
  conjunction: 'Konjunktion',
  phrase: 'Wendung',
};

/** File label -> field key of the word level (labels in file order after "Wort"). */
export const WORD_LEVEL_LABELS: readonly (readonly [label: string, key: string])[] = [
  ['Wortart', 'word_class'],
  ['Plural', 'plural'],
  ['Formen', 'forms'],
  ['Rektion', 'government'],
  ['Stil', 'style'],
  ['Synonyme', 'synonyms'],
  ['Merkhilfe', 'mnemonic'],
];

/** Labels that mark a card of the new format (lowercase). */
export const NEW_FORMAT_LABELS = ['artikel', ...WORD_LEVEL_LABELS.map(([label]) => label.toLowerCase())];

const SENSE_LINE = /^\s*[-*•]\s+(?:\[([^\]]*)\]\s*)?(.*?)\s*(?:\*([^*]+)\*)?\s*$/;
const BULLET = /^\s*[-*•]\s+/;

function wordClassCode(label: string): WordClass | null {
  const lower = label.trim().toLowerCase();
  const code = WORD_CLASSES.find(
    (c) => c === lower || WORD_CLASS_LABELS[c].toLowerCase() === lower || (c === 'preposition' && lower === 'praeposition'),
  );
  return code ?? null;
}

/**
 * Fields of a new-format card. raw: text per lowercase label ("artikel", "wort", "bedeutung", ...).
 * problems get the line prefix from the caller.
 */
export function readVocabularyFields(raw: Record<string, string>, problems: string[]): Record<string, string> {
  const fields: Record<string, string> = {};
  const set = (key: string, value: string) => {
    if (value.trim()) fields[key] = value.trim();
  };

  const articleText = (raw.artikel ?? '').trim();
  if (articleText) {
    const parts = articleText.split('/').map((p) => p.trim().toLowerCase());
    if (parts.some((p) => !(ARTICLES as readonly string[]).includes(p)))
      problems.push(`Artikel "${articleText}" ungueltig (der, die, das, mehrere mit /)`);
    set('article', formatArticles(parseArticles(articleText)));
  }
  set('word', raw.wort ?? '');
  for (const [label, key] of WORD_LEVEL_LABELS) {
    const value = (raw[label.toLowerCase()] ?? '').trim();
    if (key !== 'word_class') {
      set(key, value);
      continue;
    }
    if (!value) continue;
    const code = wordClassCode(value);
    if (code) set(key, code);
    else problems.push(`Wortart "${value}" ungueltig (${Object.values(WORD_CLASS_LABELS).join(', ')})`);
  }

  const lines = (raw.bedeutung ?? '').split('\n').filter((line) => line.trim() !== '');
  if (lines.length > MAX_SENSES) problems.push(`${lines.length} Bedeutungen (hoechstens ${MAX_SENSES})`);
  lines.slice(0, MAX_SENSES).forEach((line, i) => {
    const n = i + 1;
    if (!BULLET.test(line)) problems.push(`Bedeutung ${n}: Zeile beginnt nicht mit "- "`);
    const match = SENSE_LINE.exec(line.replace(BULLET, '- '));
    if (!match || !match[2].trim()) {
      problems.push(`Bedeutung ${n}: Uebersetzung fehlt`);
      return;
    }
    set(senseKey(n, 'note'), match[1] ?? '');
    set(senseKey(n, 'translation'), match[2]);
    set(senseKey(n, 'example'), match[3] ?? '');
  });
  return fields;
}

/**
 * Text the duplicate key is built from: as the old field "word" ("die Filiale", "sich beeilen"), so cards
 * already sent in the old format are found again (data/dedupe-key.ts drops a single leading article).
 */
export function vocabularyQuestion(fields: Record<string, string>): string {
  const sich = (fields.government ?? '').startsWith('sich') && !(fields.word ?? '').startsWith('sich ') ? 'sich' : '';
  return [fields.article ?? '', sich, fields.word ?? ''].filter(Boolean).join(' ');
}

export type VocabularyCardText = {
  fields: Record<string, string>;
  level: string | null;
  /** card's own area path (field "Bereich"), null = header area */
  area: string | null;
  tags: string[];
  /** separate field "Beispiel" (note field example) */
  example?: string;
};

/** Lines of one card in the new format (without the trailing empty line). */
export function writeVocabularyCard(card: VocabularyCardText): string[] {
  const f = card.fields;
  const lines = ['## Karte'];
  if (card.area) lines.push(`Bereich: ${card.area}`);
  if (f.article) lines.push(`Artikel: ${f.article}`);
  lines.push(`Wort: ${f.word ?? ''}`);
  for (const [label, key] of WORD_LEVEL_LABELS) {
    const value = key === 'word_class' ? (f.word_class ? WORD_CLASS_LABELS[f.word_class as WordClass] : '') : f[key];
    // "Wortart:" always (marks the new format), the others only when filled
    if (value || key === 'word_class') lines.push(`${label}:${value ? ` ${value}` : ''}`);
  }
  if (card.level) lines.push(`Niveau: ${card.level}`);
  if (card.tags.length > 0) lines.push(`Schlagwörter: ${card.tags.join(', ')}`);
  lines.push('Bedeutung:');
  for (let n = 1; n <= MAX_SENSES; n++) {
    const note = f[senseKey(n, 'note')];
    const translation = f[senseKey(n, 'translation')];
    const example = f[senseKey(n, 'example')];
    if (!note && !translation && !example) continue;
    lines.push(['-', note ? `[${note}]` : '', translation ?? '', example ? `*${example}*` : ''].filter(Boolean).join(' '));
  }
  if (card.example) lines.push(`Beispiel: ${card.example}`);
  return lines;
}
