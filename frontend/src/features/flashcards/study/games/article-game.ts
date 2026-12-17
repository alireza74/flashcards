// Game "Artikel": the noun without its article ("Pest"), buttons der / die / das. Asks and rates the note's own
// card "Artikel" (template ord 2, data/article-cards.ts): der/die/das is the whole answer space, so the game rates
// it fully (right = Gut, wrong = Nochmal). The card exists only for notes that fit the rule below.
//
// Reads the structured fields of the note (study/vocabulary-fields.ts). Old notes without them (everything in
// "word" and "meaning") are split on the fly with the same rule as the conversion
// (study/vocabulary-convert.ts), so both kinds give the same questions.
// A note fits when it has exactly one article, the word is one capitalised word and the word class is noun
// (or not set). Left out:
// - phrases and adjective + noun ("die Frist einhalten", "das soziale Umfeld"),
// - plural-only nouns (plural "nur Plural"; old notes "(Plural)" / "(nur Plural)"),
// - notes with several articles ("der/die Angestellte"; decision Alireza 10.12.2026),
// - nouns that appear with more than one article among all vocabulary notes ("der See" / "die See").

import { ARTICLE_TEMPLATE_ORD } from '../../db/system-note-types';
import { convertLegacyVocabulary } from '../vocabulary-convert';
import { parseArticles, PLURAL_ONLY } from '../vocabulary-fields';
import type { Fields, Game, GameNote, GameQuestion } from './game';

export const ARTICLES = ['der', 'die', 'das'] as const;

const NOUN = /^\p{Lu}[\p{L}-]*$/u;

function plainText(value: string | undefined): string {
  return (value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** true: the note has the structured fields (at least article, word class or translation 1). */
function hasNewFields(fields: Fields): boolean {
  return ['article', 'word_class', 'sense1_translation'].some((key) => plainText(fields[key]) !== '');
}

/** Structured fields of a note; old notes are split with the conversion rule. */
export function vocabularyFieldsOf(fields: Fields): Fields {
  if (hasNewFields(fields)) return fields;
  return convertLegacyVocabulary(plainText(fields.word), fields.meaning ?? '').fields;
}

/** Article and noun of a note, or null if it is not one noun with exactly one article. */
export function nounOf(fields: Fields): { article: string; noun: string; pluralOnly: boolean } | null {
  const f = vocabularyFieldsOf(fields);
  const articles = parseArticles(f.article);
  const noun = plainText(f.word);
  const wordClass = plainText(f.word_class);
  if (articles.length !== 1 || !NOUN.test(noun) || (wordClass !== '' && wordClass !== 'noun')) return null;
  return { article: articles[0], noun, pluralOnly: plainText(f.plural) === PLURAL_ONLY };
}

/** Nouns that appear with more than one article. */
export function ambiguousNouns(allVocabulary: Fields[]): Set<string> {
  const articles = new Map<string, Set<string>>();
  for (const fields of allVocabulary) {
    const f = vocabularyFieldsOf(fields);
    const noun = plainText(f.word);
    const found = parseArticles(f.article);
    if (!NOUN.test(noun) || found.length === 0) continue;
    const set = articles.get(noun) ?? new Set<string>();
    for (const article of found) set.add(article);
    articles.set(noun, set);
  }
  return new Set([...articles].filter(([, set]) => set.size > 1).map(([noun]) => noun));
}

export function articleQuestion(note: GameNote, ambiguous: Set<string>): GameQuestion | null {
  const found = nounOf(note.fields);
  if (!found || found.pluralOnly || ambiguous.has(found.noun)) return null;
  return {
    cardId: note.cardId,
    noteId: note.noteId,
    prompt: found.noun,
    options: [...ARTICLES],
    correct: found.article,
    solution: `${found.article} ${found.noun}`,
  };
}

export const articleGame: Game = {
  id: 'articles',
  templateOrd: ARTICLE_TEMPLATE_ORD,
  rating: 'full',
  questions(notes, allVocabulary) {
    const ambiguous = ambiguousNouns(allVocabulary);
    return notes.map((note) => articleQuestion(note, ambiguous)).filter((q): q is GameQuestion => q !== null);
  },
};
