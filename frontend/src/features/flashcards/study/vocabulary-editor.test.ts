import { DEFAULT_HIDDEN_EDITOR_ITEMS, EDITOR_ITEMS, isEditorItemShown, parseHiddenEditorItems } from './vocabulary-editor';

describe('vocabulary editor items', () => {
  it('uses the defaults when nothing or something broken is stored', () => {
    expect(parseHiddenEditorItems(null)).toEqual([...DEFAULT_HIDDEN_EDITOR_ITEMS]);
    expect(parseHiddenEditorItems('not json')).toEqual([...DEFAULT_HIDDEN_EDITOR_ITEMS]);
    expect(parseHiddenEditorItems('{"a":1}')).toEqual([...DEFAULT_HIDDEN_EDITOR_ITEMS]);
  });

  it('keeps a stored choice, also an empty one, and drops unknown keys', () => {
    expect(parseHiddenEditorItems('[]')).toEqual([]);
    expect(parseHiddenEditorItems('["plural","nope",3]')).toEqual(['plural']);
  });

  it('shows a hidden item only when the note has text there', () => {
    const hidden = ['forms', 'note'];
    expect(isEditorItemShown(hidden, 'plural', {})).toBe(true);
    expect(isEditorItemShown(hidden, 'forms', {})).toBe(false);
    expect(isEditorItemShown(hidden, 'forms', { forms: ' ' })).toBe(false);
    expect(isEditorItemShown(hidden, 'forms', { forms: 'blies, hat geblasen' })).toBe(true);
  });

  it('checks per-sense items for that sense only', () => {
    const fields = { sense2_note: 'zum Teil' };
    expect(isEditorItemShown(['note'], 'note', fields, 'sense1_note')).toBe(false);
    expect(isEditorItemShown(['note'], 'note', fields, 'sense2_note')).toBe(true);
  });

  it('has unique keys and the defaults are known items', () => {
    const keys = EDITOR_ITEMS.map((item) => item.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const key of DEFAULT_HIDDEN_EDITOR_ITEMS) expect(keys).toContain(key);
  });
});
