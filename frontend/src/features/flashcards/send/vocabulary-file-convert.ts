// Convert a vocabulary file from the old to the new card format (send/vocabulary-file.ts). Pure logic for
// scripts/convert-word-files.ts. Only the "## Karte" blocks of old cards are replaced; header, cards already
// in the new format and any other text stay as they are.
// Each new block is read back with parseLessonFile and must give the same fields, level, tags, area and
// duplicate key as the old card; otherwise the old block stays (reason in "kept").

import { WORD_CLASSES } from '../study/vocabulary-fields';
import { convertLegacyVocabulary } from '../study/vocabulary-convert';
import { dedupeKeyOf, parseLessonFile, type LessonCard } from './lesson-file';
import { writeVocabularyCard } from './vocabulary-file';

export type ConvertedCard = { line: number; word: string; fields: Record<string, string>; issues: string[] };

export type FileConversion = {
  /** new file text (unchanged if nothing was converted) */
  text: string;
  /** file not converted at all (not a vocabulary file, problems, chat frame) */
  skipped: string | null;
  converted: ConvertedCard[];
  alreadyNew: number;
  /** old cards left unchanged, with reason */
  kept: { line: number; word: string; reason: string }[];
};

const CARD_START = /^##\s*Karte\b/i;
const BLOCK_END = /^#|^\*\*(Nicht aufgenommen|Anzahl)/i;

function sameFields(a: Record<string, string>, b: Record<string, string>): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((key) => (a[key] ?? '') === (b[key] ?? ''));
}

function checkRoundTrip(header: string, block: string[], old: LessonCard, fields: Record<string, string>, lang: string | null) {
  const parsed = parseLessonFile(`${header}\n\n${block.join('\n')}\n`);
  const card = parsed.cards[0];
  if (parsed.problems.length > 0) return `neues Format meldet: ${parsed.problems.join('; ')}`;
  if (!card?.vocabularyFields || !sameFields(card.vocabularyFields, fields)) return 'Felder nach dem Zuruecklesen anders';
  if (dedupeKeyOf(card.question, lang) !== dedupeKeyOf(old.question, lang)) return 'Duplikat-Schluessel aendert sich';
  if (card.level !== old.level || card.tags.join(',') !== old.tags.join(',')) return 'Niveau/Schlagwoerter anders';
  if (card.areaPath.join('>') !== old.areaPath.join('>') || card.explanation !== old.explanation)
    return 'Bereich/Beispiel anders';
  return null;
}

export function convertVocabularyFile(text: string): FileConversion {
  const result: FileConversion = { text, skipped: null, converted: [], alreadyNew: 0, kept: [] };
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');
  if (/^````/.test(lines.find((line) => line.trim() !== '')?.trim() ?? '')) {
    result.skipped = 'aeusserer ````-Rahmen';
    return result;
  }
  const file = parseLessonFile(text);
  if (file.kind !== 'vocabulary') {
    result.skipped = 'keine Vokabeldatei';
    return result;
  }
  if (file.problems.length > 0) {
    result.skipped = `Datei meldet: ${file.problems.join('; ')}`;
    return result;
  }
  const headerEnd = lines.findIndex((line, i) => i > 0 && line.trim() === '---');
  const header = lines.slice(0, headerEnd + 1).join('\n');

  // blocks from the last card to the first, so earlier line numbers stay valid
  const output = [...lines];
  for (const card of [...file.cards].reverse()) {
    if (card.vocabularyFields) {
      result.alreadyNew++;
      continue;
    }
    const start = card.line - 1;
    if (!CARD_START.test(output[start] ?? '')) {
      result.kept.push({ line: card.line, word: card.question, reason: 'Kartenanfang nicht gefunden' });
      continue;
    }
    let end = start + 1;
    while (end < output.length && !CARD_START.test(output[end]) && !BLOCK_END.test(output[end])) end++;
    while (end > start + 1 && output[end - 1].trim() === '') end--;

    const converted = convertLegacyVocabulary(card.question, card.answer);
    if (converted.issues.some((issue) => issue.includes('Bedeutungen (hoechstens'))) {
      result.kept.push({ line: card.line, word: card.question, reason: converted.issues.join('; ') });
      continue;
    }
    const block = writeVocabularyCard({
      fields: converted.fields,
      level: card.level,
      area: card.areaText ?? null,
      tags: card.tags,
      example: card.explanation,
    });
    const problem = checkRoundTrip(header, block, card, converted.fields, file.lang);
    if (problem) {
      result.kept.push({ line: card.line, word: card.question, reason: problem });
      continue;
    }
    output.splice(start, end - start, ...block);
    result.converted.unshift({ line: card.line, word: card.question, fields: converted.fields, issues: converted.issues });
  }
  result.text = (text.startsWith('﻿') ? '﻿' : '') + output.join(eol);
  return result;
}

/** Counts per word class code ('' = none) over converted cards. */
export function countWordClasses(cards: ConvertedCard[]): Record<string, number> {
  const counts: Record<string, number> = Object.fromEntries([...WORD_CLASSES, ''].map((c) => [c, 0]));
  for (const card of cards) counts[card.fields.word_class ?? '']++;
  return counts;
}
