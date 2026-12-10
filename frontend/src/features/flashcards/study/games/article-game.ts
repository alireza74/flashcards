// Game "Artikel": the noun without its article ("Pest"), buttons der / die / das.
//
// A note fits when its field "word" is exactly article + one capitalised word ("die Pest", "die E-Mail").
// Left out:
// - phrases and adjective + noun ("die Frist einhalten", "das soziale Umfeld"),
// - plural-only nouns: a meaning line with forms "(Plural)" ("die Beschwerden (Plural): ..."),
// - nouns that appear with more than one article among all vocabulary notes ("der See" / "die See").

import type { Fields, Game, GameNote, GameQuestion } from './game';

export const ARTICLES = ['der', 'die', 'das'] as const;

const ARTICLE_NOUN = /^(der|die|das) (\p{Lu}[\p{L}-]*)$/u;
const PLURAL_ONLY = /\(Plural\)/;

function plainText(value: string | undefined): string {
  return (value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Article and noun of the word field, or null if it is not "der|die|das Noun". */
export function splitArticle(word: string | undefined): { article: string; noun: string } | null {
  const match = ARTICLE_NOUN.exec(plainText(word));
  return match ? { article: match[1], noun: match[2] } : null;
}

export function isPluralOnly(meaning: string | undefined): boolean {
  return PLURAL_ONLY.test(meaning ?? '');
}

/** Nouns that appear with more than one article. */
export function ambiguousNouns(allVocabulary: Fields[]): Set<string> {
  const articles = new Map<string, Set<string>>();
  for (const fields of allVocabulary) {
    const split = splitArticle(fields.word);
    if (!split) continue;
    const set = articles.get(split.noun) ?? new Set<string>();
    set.add(split.article);
    articles.set(split.noun, set);
  }
  return new Set([...articles].filter(([, set]) => set.size > 1).map(([noun]) => noun));
}

export function articleQuestion(note: GameNote, ambiguous: Set<string>): GameQuestion | null {
  const split = splitArticle(note.fields.word);
  if (!split || ambiguous.has(split.noun) || isPluralOnly(note.fields.meaning)) return null;
  return {
    cardId: note.cardId,
    noteId: note.noteId,
    prompt: split.noun,
    options: [...ARTICLES],
    correct: split.article,
    solution: `${split.article} ${split.noun}`,
  };
}

export const articleGame: Game = {
  id: 'articles',
  questions(notes, allVocabulary) {
    const ambiguous = ambiguousNouns(allVocabulary);
    return notes.map((note) => articleQuestion(note, ambiguous)).filter((q): q is GameQuestion => q !== null);
  },
};
