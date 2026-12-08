// cards:delete: which cloud notes a card file stands for. Only notes WITHOUT a lesson are deleted; cards that
// belong to a lesson are never touched (a lesson is deleted as a whole in the app).
// Explanation: docs/lernen/26-karten-loeschen.md

import { dedupeKeyOf, type LessonFile } from './lesson-file';

export type CloudNote = { id: string; dedupe_key: string; lesson_id: string | null };

export type DeletePlan = {
  /** notes to delete (without lesson) */
  notes: CloudNote[];
  /** questions of the files without a lesson-free note in the cloud (nothing to delete) */
  notFound: string[];
  /** questions whose note belongs to a lesson (kept) */
  inLesson: string[];
};

/** Distinct comparison keys of all questions of the files, with the question text for the output. */
export function questionKeys(files: LessonFile[]): Map<string, string> {
  const keys = new Map<string, string>();
  for (const file of files) for (const card of file.cards) keys.set(dedupeKeyOf(card.question), card.question);
  return keys;
}

export function planDelete(keys: Map<string, string>, cloudNotes: CloudNote[]): DeletePlan {
  const notes = cloudNotes.filter((note) => note.lesson_id === null && keys.has(note.dedupe_key));
  const deletedKeys = new Set(notes.map((note) => note.dedupe_key));
  const lessonKeys = new Set(cloudNotes.filter((note) => note.lesson_id !== null).map((note) => note.dedupe_key));
  const notFound: string[] = [];
  const inLesson: string[] = [];
  for (const [key, question] of keys) {
    if (deletedKeys.has(key)) continue;
    if (lessonKeys.has(key)) inLesson.push(question);
    else notFound.push(question);
  }
  return { notes, notFound, inLesson };
}
