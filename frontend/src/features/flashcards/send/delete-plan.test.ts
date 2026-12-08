import { planDelete, questionKeys } from './delete-plan';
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
      { id: 'n1', dedupe_key: dedupeKeyOf('Was ist eine **Freight Unit**?'), lesson_id: null },
      { id: 'n2', dedupe_key: dedupeKeyOf('Was ist ein Frachtauftrag?'), lesson_id: 'lesson-p004' },
      { id: 'n3', dedupe_key: dedupeKeyOf('Ganz andere Frage'), lesson_id: null },
    ]);
    expect(plan.notes.map((note) => note.id)).toEqual(['n1']);
    expect(plan.inLesson).toEqual(['Was ist ein Frachtauftrag?']);
    expect(plan.notFound).toEqual(['Was ist eine Buchung?']);
  });
});
