// cards:delete: which cloud notes a card file stands for. Only notes WITHOUT a lesson are deleted; cards that
// belong to a lesson are never touched (a lesson is deleted as a whole in the app).
// Vocabulary files (art: vokabel): notes of the file's language, same key as cards:send (word without
// article); notes in the book "Anki-Altbestand" are kept (that book is deleted as a whole later).
// Explanation: docs/lernen/26-karten-loeschen.md

import { dedupeKeyOf, vocabularyKey, type LessonFile } from './lesson-file';

export type CloudNote = { id: string; dedupe_key: string; lesson_id: string | null; lang: string | null; deck_id: string };

export type DeletePlan = {
  /** notes to delete (without lesson) */
  notes: CloudNote[];
  /** questions of the files without a lesson-free note in the cloud (nothing to delete) */
  notFound: string[];
  /** questions whose note belongs to a lesson (kept) */
  inLesson: string[];
};

/** Key of a note across languages: plain dedupe key without language, "de|bank" with language. */
export function scopedKey(lang: string | null, dedupeKey: string): string {
  return lang === null ? dedupeKey : vocabularyKey(lang, dedupeKey);
}

/** Distinct keys (scopedKey) of all questions of the files, with the question text for the output. */
export function questionKeys(files: LessonFile[]): Map<string, string> {
  const keys = new Map<string, string>();
  for (const file of files) {
    for (const card of file.cards) keys.set(scopedKey(file.lang, dedupeKeyOf(card.question, file.lang)), card.question);
  }
  return keys;
}

/** Plain dedupe keys per language (null = knowledge notes without language), for the server query. */
export function keysByLang(files: LessonFile[]): Map<string | null, string[]> {
  const result = new Map<string | null, Set<string>>();
  for (const file of files) {
    for (const card of file.cards) {
      const key = dedupeKeyOf(card.question, file.lang);
      const set = result.get(file.lang) ?? new Set<string>();
      set.add(key);
      result.set(file.lang, set);
    }
  }
  return new Map([...result].map(([lang, set]) => [lang, [...set]]));
}

/** excludedDecks: deck ids whose notes are never deleted (the "Anki-Altbestand" book and its decks). */
export function planDelete(
  keys: Map<string, string>,
  cloudNotes: CloudNote[],
  excludedDecks: Set<string> = new Set(),
): DeletePlan {
  const relevant = cloudNotes.filter(
    (note) => !excludedDecks.has(note.deck_id) && keys.has(scopedKey(note.lang, note.dedupe_key)),
  );
  const notes = relevant.filter((note) => note.lesson_id === null);
  const deletedKeys = new Set(notes.map((note) => scopedKey(note.lang, note.dedupe_key)));
  const lessonKeys = new Set(
    relevant.filter((note) => note.lesson_id !== null).map((note) => scopedKey(note.lang, note.dedupe_key)),
  );
  const notFound: string[] = [];
  const inLesson: string[] = [];
  for (const [key, question] of keys) {
    if (deletedKeys.has(key)) continue;
    if (lessonKeys.has(key)) inLesson.push(question);
    else notFound.push(question);
  }
  return { notes, notFound, inLesson };
}
