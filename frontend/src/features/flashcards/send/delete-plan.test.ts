import { keysByLang, planDelete, questionKeys } from './delete-plan';
import { dedupeKeyOf, parseLessonFile } from './lesson-file';

const FILE = [
  '---',
  'bereich: SAP TM > Prozess',
  'lektion: P01 Alt',
  'datum: 2026-12-03',
  '---',
  '',
  '## Karte',
  'Frage: Was ist eine **Freight Unit**?',
  'Antwort: A',
  '',
  '## Karte',
  'Frage: Was ist ein Frachtauftrag?',
  'Antwort: B',
  '',
  '## Karte',
  'Frage: Was ist eine Buchung?',
  'Antwort: C',
].join('\n');

describe('cards:delete - Plan', () => {
  it('loescht nur Notizen ohne Lektion; Lektionskarten bleiben, fehlende werden gemeldet', () => {
    const file = parseLessonFile(FILE);
    expect(file.problems).toEqual([]);
    const keys = questionKeys([file]);
    expect(keys.size).toBe(3);

    const plan = planDelete(keys, [
      { id: 'n1', dedupe_key: dedupeKeyOf('Was ist eine **Freight Unit**?'), lesson_id: null, lang: null, deck_id: 'd' },
      { id: 'n2', dedupe_key: dedupeKeyOf('Was ist ein Frachtauftrag?'), lesson_id: 'lesson-p004', lang: null, deck_id: 'd' },
      { id: 'n3', dedupe_key: dedupeKeyOf('Ganz andere Frage'), lesson_id: null, lang: null, deck_id: 'd' },
    ]);
    expect(plan.notes.map((note) => note.id)).toEqual(['n1']);
    expect(plan.inLesson).toEqual(['Was ist ein Frachtauftrag?']);
    expect(plan.notFound).toEqual(['Was ist eine Buchung?']);
  });

  it('Vokabeln: Schluessel mit Sprache, ohne Artikel; Anki-Altbestand und andere Sprache bleiben', () => {
    const file = parseLessonFile(
      [
        '---',
        'bereich: Deutsch > Wortschatz B2-C2 > Buero',
        'art: vokabel',
        '---',
        '',
        '## Karte',
        'Wort: der Betreff',
        'Niveau: B2',
        'Bedeutung:',
        '- موضوع',
        '',
        '## Karte',
        'Wort: hiermit',
        'Niveau: C1',
        'Bedeutung:',
        '- بدین وسیله',
      ].join('\n'),
    );
    expect(file.problems).toEqual([]);
    const keys = questionKeys([file]);
    expect(keysByLang([file])).toEqual(
      new Map([['de', [dedupeKeyOf('der Betreff', 'de'), dedupeKeyOf('hiermit', 'de')]]]),
    );
    const betreff = dedupeKeyOf('Betreff', 'de');
    expect(dedupeKeyOf('der Betreff', 'de')).toBe(betreff);

    const plan = planDelete(
      keys,
      [
        { id: 'v1', dedupe_key: betreff, lesson_id: null, lang: 'de', deck_id: 'wortschatz' },
        { id: 'v2', dedupe_key: betreff, lesson_id: null, lang: 'de', deck_id: 'altbestand' },
        { id: 'v3', dedupe_key: dedupeKeyOf('hiermit', 'de'), lesson_id: null, lang: 'en', deck_id: 'wortschatz' },
        { id: 'v4', dedupe_key: dedupeKeyOf('hiermit'), lesson_id: null, lang: null, deck_id: 'wortschatz' },
      ],
      new Set(['altbestand']),
    );
    expect(plan.notes.map((note) => note.id)).toEqual(['v1']);
    expect(plan.notFound).toEqual(['hiermit']);
  });
});
