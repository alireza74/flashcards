// Vocabulary meaning field split for display. The stored text stays as it is (one line per meaning,
// format of the vocabulary files, docs/lernen/20-karten-senden.md):
//   - <forms>: <translation> *<example>*
// forms and example are optional. Forms end at the last ": " before the first right-to-left character
// (Persian, Arabic, Hebrew); for left-to-right translations at the first ": ". Lines that do not fit are
// kept as plain text (translation only), so nothing is lost.

export type Meaning = { forms: string; translation: string; example: string };

const RTL_CHAR = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
const BULLET = /^\s*[-*•]\s+/;
const TRAILING_EXAMPLE = /\*([^*]+)\*\s*$/;

/** True if the text contains right-to-left script (shown right-aligned). */
export function isRtl(text: string): boolean {
  return RTL_CHAR.test(text);
}

export function parseMeaningLine(line: string): Meaning {
  let rest = line.replace(BULLET, '').trim();
  let example = '';
  const exampleMatch = TRAILING_EXAMPLE.exec(rest);
  if (exampleMatch) {
    example = exampleMatch[1].trim();
    rest = rest.slice(0, exampleMatch.index).trim();
  }
  const rtlIndex = rest.search(RTL_CHAR);
  const split = rtlIndex >= 0 ? rest.lastIndexOf(': ', rtlIndex) : rest.indexOf(': ');
  if (split <= 0) return { forms: '', translation: rest, example };
  return { forms: rest.slice(0, split).trim(), translation: rest.slice(split + 2).trim(), example };
}

/** All meanings of the field; empty lines are skipped. */
export function parseMeanings(text: string): Meaning[] {
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '')
    .map(parseMeaningLine);
}
