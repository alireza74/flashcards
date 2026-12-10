// Cloud conversion of old vocabulary notes (fields word + meaning) to the structured fields
// (study/vocabulary-fields.ts). Pure planning logic for scripts/convert-cloud-words.ts (npm run words:convert),
// same rule as the file converter and the article game fallback: study/vocabulary-convert.ts.
//
// - Only notes of language "de" outside the book "Anki-Altbestand" (decision Alireza 10.12.2026).
// - Notes that already have one of article / word_class / sense1_translation are skipped.
// - The new fields are added to the old ones; "meaning" and "example" stay, dedupe_key is not touched.
// - Check per note: the question rebuilt from the new fields must equal the old word, else the note is not
//   changed and is reported.
// - Unclear notes (issues of the converter) are converted loss-free and reported.

import { convertLegacyVocabulary } from '../study/vocabulary-convert';
import { senseKey } from '../study/vocabulary-fields';
import { vocabularyQuestion } from './vocabulary-file';

export const CONVERT_LANG = 'de';

export type CloudVocabularyNote = {
  id: string;
  deck_id: string;
  lang: string | null;
  fields: Record<string, string>;
};

export type PlannedNote = {
  id: string;
  /** old word (for lists) */
  word: string;
  oldFields: Record<string, string>;
  newFields: Record<string, string>;
  issues: string[];
};

export type ConvertPlan = {
  convert: PlannedNote[];
  /** notes that already have new fields */
  alreadyNew: number;
  /** notes in the book "Anki-Altbestand" */
  oldAnki: number;
  /** notes of another language (or without) */
  otherLang: number;
  /** not changed: rebuilt question differs from the old word, or no word */
  failed: { id: string; word: string; reason: string }[];
};

const normalize = (text: string) => text.replace(/\s+/g, ' ').trim();

/** True if the note already uses the new fields (same test as the article game fallback). */
export function hasNewFields(fields: Record<string, string>): boolean {
  return ['article', 'word_class', senseKey(1, 'translation')].some((key) => (fields[key] ?? '').trim() !== '');
}

export function planCloudConversion(notes: CloudVocabularyNote[], oldAnkiDeckIds: Set<string>): ConvertPlan {
  const plan: ConvertPlan = { convert: [], alreadyNew: 0, oldAnki: 0, otherLang: 0, failed: [] };
  for (const note of notes) {
    const fields = note.fields ?? {};
    if (oldAnkiDeckIds.has(note.deck_id)) {
      plan.oldAnki++;
      continue;
    }
    if (note.lang !== CONVERT_LANG) {
      plan.otherLang++;
      continue;
    }
    if (hasNewFields(fields)) {
      plan.alreadyNew++;
      continue;
    }
    const word = normalize(fields.word ?? '');
    if (!word) {
      plan.failed.push({ id: note.id, word: '', reason: 'kein Wort' });
      continue;
    }
    const converted = convertLegacyVocabulary(word, fields.meaning ?? '');
    const newFields = { ...fields, ...converted.fields };
    const rebuilt = normalize(vocabularyQuestion(newFields));
    if (rebuilt !== word) {
      plan.failed.push({ id: note.id, word, reason: `Rueckbau ergibt "${rebuilt}"` });
      continue;
    }
    plan.convert.push({ id: note.id, word, oldFields: fields, newFields, issues: converted.issues });
  }
  return plan;
}

/** Number of converted notes per word class ('' = none). */
export function countByWordClass(notes: PlannedNote[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const note of notes) {
    const code = note.newFields.word_class ?? '';
    counts[code] = (counts[code] ?? 0) + 1;
  }
  return counts;
}

// ---------------------------------------------------------------------------
// Backup and restore
// ---------------------------------------------------------------------------

export type BackupEntry = { id: string; oldFields: Record<string, string>; newFields: Record<string, string> };
export type Backup = { createdAt: string; url: string; organizationId: string; notes: BackupEntry[] };

const sameFields = (a: Record<string, string>, b: Record<string, string>) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((key) => (a[key] ?? '') === (b[key] ?? ''));
};

/**
 * Which notes of a backup can be restored: only those whose cloud fields are still exactly what the
 * conversion wrote (a later edit in the app is not overwritten). Missing or deleted notes are reported.
 */
export function planRestore(
  backup: Backup,
  current: Map<string, Record<string, string>>,
): { restore: BackupEntry[]; changed: string[]; missing: string[] } {
  const result = { restore: [] as BackupEntry[], changed: [] as string[], missing: [] as string[] };
  for (const entry of backup.notes) {
    const fields = current.get(entry.id);
    if (!fields) result.missing.push(entry.id);
    else if (sameFields(fields, entry.newFields)) result.restore.push(entry);
    else result.changed.push(entry.id);
  }
  return result;
}
