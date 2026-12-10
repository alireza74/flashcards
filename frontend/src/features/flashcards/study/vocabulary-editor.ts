// Which optional fields the vocabulary editor shows (components/vocabulary-note-fields.tsx). The user picks
// them on the "Vokabelkarten" settings screen (screens/card-settings-screen.tsx); stored per device
// (data/vocabulary-editor-settings.ts). Word and the translation of a sense are always shown.
// A field that already has text in the note is always shown, so nothing filled in is ever hidden.
// New optional field: add an item here (default visible unless listed in DEFAULT_HIDDEN) and its i18n name
// flashcards.cardSettings.editorItems.<key>.

import { MAX_SENSES, senseKey } from './vocabulary-fields';

export type EditorItem = { key: string; fieldKeys: string[] };

const allSenses = (part: 'note' | 'example') => Array.from({ length: MAX_SENSES }, (_, i) => senseKey(i + 1, part));

export const EDITOR_ITEMS: EditorItem[] = [
  { key: 'wordClass', fieldKeys: ['word_class'] },
  { key: 'article', fieldKeys: ['article'] },
  { key: 'plural', fieldKeys: ['plural'] },
  { key: 'forms', fieldKeys: ['forms'] },
  { key: 'government', fieldKeys: ['government'] },
  { key: 'note', fieldKeys: allSenses('note') },
  { key: 'senseExample', fieldKeys: allSenses('example') },
  { key: 'example', fieldKeys: ['example'] },
  { key: 'style', fieldKeys: ['style'] },
  { key: 'synonyms', fieldKeys: ['synonyms'] },
  { key: 'mnemonic', fieldKeys: ['mnemonic'] },
];

/** Hidden until the user switches them on. */
export const DEFAULT_HIDDEN_EDITOR_ITEMS: readonly string[] = [
  'forms',
  'government',
  'note',
  'style',
  'synonyms',
  'mnemonic',
];

/** Stored value -> hidden item keys; nothing stored means the defaults, unknown keys are dropped. */
export function parseHiddenEditorItems(value: string | null | undefined): string[] {
  if (value === null || value === undefined) return [...DEFAULT_HIDDEN_EDITOR_ITEMS];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [...DEFAULT_HIDDEN_EDITOR_ITEMS];
    const known = EDITOR_ITEMS.map((item) => item.key);
    return parsed.filter((key): key is string => typeof key === 'string' && known.includes(key));
  } catch {
    return [...DEFAULT_HIDDEN_EDITOR_ITEMS];
  }
}

/**
 * True if the editor shows the item. For per-sense items pass `fieldKey` (e.g. sense2_note) so only that
 * field's own text counts.
 */
export function isEditorItemShown(
  hidden: readonly string[],
  itemKey: string,
  fields: Record<string, string>,
  fieldKey?: string,
): boolean {
  if (!hidden.includes(itemKey)) return true;
  const keys = fieldKey ? [fieldKey] : (EDITOR_ITEMS.find((item) => item.key === itemKey)?.fieldKeys ?? []);
  return keys.some((key) => (fields[key] ?? '').trim() !== '');
}
