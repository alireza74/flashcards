// Display parts of a card per note type (note_types.key). Every part can be shown or hidden; the choice is
// stored per note type and device (data/card-part-settings.ts). There is no settings screen yet: today all
// parts are visible. A later "Karten" settings screen lists CARD_PARTS and writes the same storage.
//
// - fieldKeys: note fields of the part; hiding it blanks them before the template is filled, so
//   {{#field}}...{{/field}} sections disappear with it.
// - the vocabulary card (components/vocabulary-card.tsx) checks every part itself, also parts inside the old
//   field "meaning" (forms, translation, example per line) and the note column level.
// New fields (image, screenshot, audio) are added to the note type that needs them and listed here.
// Display names: i18n flashcards.cardParts.<noteTypeKey>.<partKey>.

import { MAX_SENSES, senseKey } from './vocabulary-fields';

export type CardPart = { key: string; fieldKeys?: string[] };

const senseFields = (part: 'note' | 'translation' | 'example') =>
  Array.from({ length: MAX_SENSES }, (_, i) => senseKey(i + 1, part));

export const CARD_PARTS: Record<string, CardPart[]> = {
  vocabulary: [
    { key: 'level' },
    { key: 'wordClass', fieldKeys: ['word_class'] },
    { key: 'government', fieldKeys: ['government'] },
    { key: 'style', fieldKeys: ['style'] },
    { key: 'plural', fieldKeys: ['plural'] },
    // verb/noun/adjective forms (field "forms") and the forms in front of an old meaning line
    { key: 'forms', fieldKeys: ['forms'] },
    { key: 'note', fieldKeys: senseFields('note') },
    { key: 'translation', fieldKeys: senseFields('translation') },
    // example of each sense and the separate field "example"
    { key: 'example', fieldKeys: [...senseFields('example'), 'example'] },
    { key: 'synonyms', fieldKeys: ['synonyms'] },
    { key: 'mnemonic', fieldKeys: ['mnemonic'] },
  ],
  knowledge: [
    { key: 'explanation', fieldKeys: ['explanation'] },
    { key: 'source', fieldKeys: ['source'] },
  ],
};

/** Hidden parts per note type key, e.g. { vocabulary: ['forms'] }. Missing = everything visible. */
export type HiddenCardParts = Record<string, string[]>;

export function isPartVisible(hidden: HiddenCardParts, noteTypeKey: string | null, partKey: string): boolean {
  return !(noteTypeKey !== null && hidden[noteTypeKey]?.includes(partKey));
}

/** Note fields with hidden whole-field parts blanked (for renderTemplate). */
export function visibleFields(
  fields: Record<string, string>,
  noteTypeKey: string | null,
  hidden: HiddenCardParts,
): Record<string, string> {
  const parts = noteTypeKey ? (CARD_PARTS[noteTypeKey] ?? []) : [];
  const result = { ...fields };
  for (const part of parts) {
    if (isPartVisible(hidden, noteTypeKey, part.key)) continue;
    for (const key of part.fieldKeys ?? []) result[key] = '';
  }
  return result;
}

/** Stored value -> hidden parts; unknown note types and parts are dropped, broken values mean "all visible". */
export function parseHiddenCardParts(value: string | null | undefined): HiddenCardParts {
  if (!value) return {};
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== 'object') return {};
    const result: HiddenCardParts = {};
    for (const [typeKey, parts] of Object.entries(parsed as Record<string, unknown>)) {
      const known = CARD_PARTS[typeKey]?.map((p) => p.key) ?? [];
      if (!Array.isArray(parts)) continue;
      const list = parts.filter((p): p is string => typeof p === 'string' && known.includes(p));
      if (list.length > 0) result[typeKey] = list;
    }
    return result;
  } catch {
    return {};
  }
}
