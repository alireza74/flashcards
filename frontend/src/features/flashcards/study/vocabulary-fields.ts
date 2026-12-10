// Structured fields of the note type "vocabulary" (db/system-note-types.ts, local migration 9).
// One place for field keys and their meaning, used by the card (components/vocabulary-card.tsx), the editor
// (screens/note-editor-screen.tsx) and later by the file converter and the games.
//
// Word level:
//   article     der / die / das; several joined with "/" in fixed order ("der/das")
//   word        the word without article and without "sich"
//   word_class  code from WORD_CLASSES (display name via i18n flashcards.vocabulary.wordClass.<code>)
//   plural      plural form without article ("Filialen"), or PLURAL_NONE / PLURAL_ONLY
//   forms       other forms: verb "blies, hat geblasen", noun genitive "des Kollegen", adjective "besser, am besten"
//   government  government incl. reflexive: "sich", "+ Akk", "sich über + Akk"
//   style       register, free text: umgangssprachlich, gehoben, veraltet (migration 10)
//   synonyms    German synonyms, free text (migration 10)
//   mnemonic    memory aid, free text (migration 10)
// Per sense (1..MAX_SENSES): sense<N>_note (context/phrase, German), sense<N>_translation, sense<N>_example.
// The old field "meaning" (one line per meaning, study/vocabulary.ts) stays until all notes are converted;
// a note without any new translation falls back to it.
//
// Adding a field later: new entry in db/system-note-types.ts with a new migration number, the key here,
// a row in the editor and a card part (study/card-parts.ts). Adding a 4th sense: raise MAX_SENSES and add
// the three fields per migration.

import { parseMeanings } from './vocabulary';

export const ARTICLES = ['der', 'die', 'das'] as const;
export type Article = (typeof ARTICLES)[number];

export const WORD_CLASSES = ['noun', 'verb', 'adjective', 'adverb', 'preposition', 'conjunction', 'phrase'] as const;
export type WordClass = (typeof WORD_CLASSES)[number];

/** Stored plural values with a special meaning (German, since they describe German words). */
export const PLURAL_NONE = 'kein Plural';
export const PLURAL_ONLY = 'nur Plural';

export const MAX_SENSES = 3;
export type SensePart = 'note' | 'translation' | 'example';
export const SENSE_PARTS: readonly SensePart[] = ['note', 'translation', 'example'];

export function senseKey(index: number, part: SensePart): string {
  return `sense${index}_${part}`;
}

/** Field keys of the word level, in editor order. */
export const WORD_FIELD_KEYS = [
  'article',
  'word',
  'word_class',
  'plural',
  'forms',
  'government',
  'style',
  'synonyms',
  'mnemonic',
] as const;

/** "der/das" -> ['der', 'das']; unknown parts are dropped, order follows ARTICLES. */
export function parseArticles(value: string | undefined): Article[] {
  const parts = (value ?? '').split('/').map((p) => p.trim().toLowerCase());
  return ARTICLES.filter((a) => parts.includes(a));
}

export function formatArticles(articles: readonly string[]): string {
  return ARTICLES.filter((a) => articles.includes(a)).join('/');
}

/** Toggle one article in the stored value (editor buttons). */
export function toggleArticle(value: string | undefined, article: Article): string {
  const current = parseArticles(value);
  return formatArticles(current.includes(article) ? current.filter((a) => a !== article) : [...current, article]);
}

export function isWordClass(value: string | undefined): value is WordClass {
  return (WORD_CLASSES as readonly string[]).includes(value ?? '');
}

/** Article and plural only for nouns; with no word class chosen everything is shown. */
export function showsNounFields(wordClass: string | undefined): boolean {
  return !isWordClass(wordClass) || wordClass === 'noun';
}

export type Sense = { note: string; translation: string; example: string };

export type VocabularyView = {
  article: string;
  word: string;
  wordClass: WordClass | null;
  plural: string;
  forms: string;
  government: string;
  style: string;
  synonyms: string;
  mnemonic: string;
  senses: Sense[];
  /** true: senses come from the old field "meaning" (forms of a sense are in note) */
  legacy: boolean;
};

const text = (fields: Record<string, string>, key: string) => (fields[key] ?? '').trim();

/** Senses with any content, in order. */
export function readSenses(fields: Record<string, string>): Sense[] {
  const senses: Sense[] = [];
  for (let i = 1; i <= MAX_SENSES; i++) {
    const sense = {
      note: text(fields, senseKey(i, 'note')),
      translation: text(fields, senseKey(i, 'translation')),
      example: text(fields, senseKey(i, 'example')),
    };
    if (sense.note || sense.translation || sense.example) senses.push(sense);
  }
  return senses;
}

/** Number of senses the editor shows: filled ones, at least 1. */
export function usedSenseCount(fields: Record<string, string>): number {
  let count = 1;
  for (let i = 1; i <= MAX_SENSES; i++) {
    if (SENSE_PARTS.some((part) => text(fields, senseKey(i, part)) !== '')) count = i;
  }
  return count;
}

/** All display parts of a vocabulary note; falls back to the old field "meaning". */
export function readVocabulary(fields: Record<string, string>): VocabularyView {
  const senses = readSenses(fields);
  const legacy = senses.every((s) => !s.translation) && text(fields, 'meaning') !== '';
  const wordClass = text(fields, 'word_class');
  return {
    article: formatArticles(parseArticles(fields.article)),
    word: text(fields, 'word'),
    wordClass: isWordClass(wordClass) ? wordClass : null,
    plural: text(fields, 'plural'),
    forms: text(fields, 'forms'),
    government: text(fields, 'government'),
    style: text(fields, 'style'),
    synonyms: text(fields, 'synonyms'),
    mnemonic: text(fields, 'mnemonic'),
    senses: legacy
      ? parseMeanings(fields.meaning ?? '').map((m) => ({ note: m.forms, translation: m.translation, example: m.example }))
      : senses,
    legacy,
  };
}

/** Headword as shown: "der/das Teil". */
export function headword(view: Pick<VocabularyView, 'article' | 'word'>): string {
  return [view.article, view.word].filter(Boolean).join(' ');
}
