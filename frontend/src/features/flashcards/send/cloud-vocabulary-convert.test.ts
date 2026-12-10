import {
  countByWordClass,
  hasNewFields,
  planCloudConversion,
  planRestore,
  type Backup,
  type CloudVocabularyNote,
} from './cloud-vocabulary-convert';

const note = (id: string, fields: Record<string, string>, extra: Partial<CloudVocabularyNote> = {}) => ({
  id,
  deck_id: 'deck-de',
  lang: 'de',
  fields,
  ...extra,
});

describe('words:convert - Plan', () => {
  it('wandelt alte Notizen um; meaning und example bleiben, Wort ohne Artikel', () => {
    const plan = planCloudConversion(
      [
        note('n1', {
          word: 'die Filiale',
          meaning: '- die Filiale, die Filialen: branch *Die Filiale ist zu.*',
          example: 'Beispiel',
        }),
        note('n2', { word: 'sich freuen', meaning: '- sich freuen, freute sich, hat sich gefreut: to be glad' }),
      ],
      new Set(),
    );
    expect(plan.failed).toEqual([]);
    expect(plan.convert.map((n) => n.id)).toEqual(['n1', 'n2']);
    expect(plan.convert[0].newFields).toEqual({
      word: 'Filiale',
      meaning: '- die Filiale, die Filialen: branch *Die Filiale ist zu.*',
      example: 'Beispiel',
      article: 'die',
      word_class: 'noun',
      plural: 'Filialen',
      sense1_translation: 'branch',
      sense1_example: 'Die Filiale ist zu.',
    });
    expect(plan.convert[0].oldFields.word).toBe('die Filiale');
    expect(plan.convert[1].newFields).toMatchObject({ word: 'freuen', government: 'sich', word_class: 'verb' });
    expect(countByWordClass(plan.convert)).toEqual({ noun: 1, verb: 1 });
  });

  it('ueberspringt neue Notizen, Anki-Altbestand und andere Sprachen', () => {
    const plan = planCloudConversion(
      [
        note('new1', { word: 'Haus', article: 'das', meaning: '- x' }),
        note('new2', { word: 'laufen', word_class: 'verb' }),
        note('new3', { word: 'gehen', sense1_translation: 'to go' }),
        note('anki', { word: 'die Bank', meaning: '- bank' }, { deck_id: 'anki-sub' }),
        note('en', { word: 'the house', meaning: '- Haus' }, { lang: 'en' }),
        note('none', { word: 'der Tisch', meaning: '- table' }, { lang: null }),
        note('old', { word: 'der Tisch', meaning: '- table', article: '  ' }),
      ],
      new Set(['anki-sub']),
    );
    expect(plan.alreadyNew).toBe(3);
    expect(plan.oldAnki).toBe(1);
    expect(plan.otherLang).toBe(2);
    expect(plan.convert.map((n) => n.id)).toEqual(['old']);
  });

  it('unklar: verlustfrei umgewandelt mit Grund; ohne Wort: nicht umgewandelt', () => {
    const plan = planCloudConversion(
      [
        note('u', { word: 'das Ende der Fahnenstange', meaning: '- the limit' }),
        note('empty', { word: ' ', meaning: '- x' }),
      ],
      new Set(),
    );
    expect(plan.convert).toHaveLength(1);
    expect(plan.convert[0].issues).toEqual(['Artikel vor mehreren Woertern']);
    expect(plan.convert[0].newFields.word).toBe('das Ende der Fahnenstange');
    expect(plan.convert[0].newFields.article).toBeUndefined();
    expect(plan.failed).toEqual([{ id: 'empty', word: '', reason: 'kein Wort' }]);
  });

  it('hasNewFields: leere Werte zaehlen nicht', () => {
    expect(hasNewFields({ word: 'x', article: '' })).toBe(false);
    expect(hasNewFields({ word: 'x', sense1_translation: 'y' })).toBe(true);
  });
});

describe('words:convert - Zuruecksetzen', () => {
  const backup: Backup = {
    createdAt: '2026-12-10T10:00:00.000Z',
    url: 'https://example.supabase.co',
    organizationId: 'org',
    notes: [
      { id: 'a', oldFields: { word: 'die Bank' }, newFields: { word: 'Bank', article: 'die' } },
      { id: 'b', oldFields: { word: 'der Tisch' }, newFields: { word: 'Tisch', article: 'der' } },
      { id: 'c', oldFields: { word: 'das Haus' }, newFields: { word: 'Haus', article: 'das' } },
    ],
  };

  it('nur unveraenderte Notizen; geaenderte und fehlende werden gemeldet', () => {
    const current = new Map<string, Record<string, string>>([
      ['a', { article: 'die', word: 'Bank' }],
      ['b', { word: 'Tisch', article: 'der', plural: 'Tische' }],
    ]);
    const plan = planRestore(backup, current);
    expect(plan.restore.map((e) => e.id)).toEqual(['a']);
    expect(plan.changed).toEqual(['b']);
    expect(plan.missing).toEqual(['c']);
  });
});
