/**
 * @jest-environment node
 */
// Block 6: Fehlerheft im Test (26), Markieren (28), Erklaerkarten in der Lektionsdatei (29).

import { SYSTEM_NOTE_TYPE_IDS } from '../db/system-note-types';
import { parseLessonFile } from '../send/lesson-file';
import { startOfStudyDay } from '../study/study-day';
import { mistakesSince, pickTestCards, recordTestAnswer } from '../study/test-mode';
import { createMigratedTestDb, type TestDb } from '../test-helpers/node-local-db';
import { createArea } from './areas';
import { browseNotes, countNotes } from './card-browser';
import type { DataContext } from './context';
import { listChildDecks } from './decks';
import { createNote, getNote, MARKED_TAG, setNoteMarked } from './notes';

const NOW = new Date(2026, 11, 17, 12, 0, 0).getTime();
const DAY = 86_400_000;

async function setup() {
  let counter = 0;
  let now = NOW;
  const ctx: DataContext & { db: TestDb; setNow: (value: number) => void } = {
    db: await createMigratedTestDb(),
    organizationId: 'org-1',
    newId: () => `id-${String(++counter).padStart(5, '0')}`,
    now: () => now,
    setNow: (value) => (now = value),
  };
  const rootId = await createArea(ctx, {
    kind: 'language',
    name: 'Deutsch',
    lang: 'de',
    subdeckNames: { vocabulary: 'Vokabeln' },
    defaultConfigName: 'Standard',
  });
  const deckId = (await listChildDecks(ctx.db, rootId)).find((d) => d.kind === 'vocabulary')!.id;
  const noteIds: string[] = [];
  for (let i = 0; i < 3; i++)
    noteIds.push(
      await createNote(ctx, {
        deckId,
        noteTypeId: SYSTEM_NOTE_TYPE_IDS.vocabulary,
        fields: { word: `w${i}`, meaning: `m${i}`, example: '' },
        level: null,
        lang: 'de',
      }),
    );
  return { ctx, rootId, noteIds };
}

const firstCard = async (ctx: DataContext, noteId: string) =>
  (await ctx.db.getFirstAsync<{ id: string }>('SELECT id FROM cards WHERE note_id = ? AND template_ord = 0', [
    noteId,
  ]))!.id;

describe('Fehlerheft (26)', () => {
  it('Zeitraum beginnt mit dem Lerntag bzw. 6 Lerntage davor', () => {
    expect(mistakesSince('all', NOW)).toBeNull();
    expect(mistakesSince('today', NOW)).toBe(startOfStudyDay(NOW));
    expect(mistakesSince('week', NOW)).toBe(startOfStudyDay(NOW - 6 * DAY));
  });

  it('nur Karten mit "nicht gewusst" im Zeitraum', async () => {
    const { ctx, rootId, noteIds } = await setup();
    const [a, b, c] = await Promise.all(noteIds.map((id) => firstCard(ctx, id)));
    ctx.setNow(NOW - 3 * DAY);
    await recordTestAnswer(ctx, a, false, 1000); // vor 3 Tagen falsch
    ctx.setNow(NOW - 60_000);
    await recordTestAnswer(ctx, b, false, 1000); // heute falsch
    await recordTestAnswer(ctx, c, true, 1000); // heute gewusst
    const base = { deckId: rootId, count: null, scope: 'all' as const, level: null, direction: 'forward' as const };

    const ids = async (mistakes: 'all' | 'today' | 'week') =>
      (await pickTestCards(ctx.db, { ...base, mistakes }, Math.random, NOW)).map((card) => card.id).sort();
    expect(await ids('today')).toEqual([b]);
    expect(await ids('week')).toEqual([a, b].sort());
    expect(await ids('all')).toHaveLength(3);
  });
});

describe('Markieren (28)', () => {
  it('setzt und entfernt das Schlagwort, Kartenliste filtert "Markiert"', async () => {
    const { ctx, rootId, noteIds } = await setup();
    const filter = { deckId: rootId, search: '', level: null, box: 'marked' as const };
    expect(await countNotes(ctx.db, filter)).toBe(0);

    await setNoteMarked(ctx, noteIds[1], true);
    await setNoteMarked(ctx, noteIds[1], true); // doppelt bleibt einmal
    expect((await getNote(ctx.db, noteIds[1]))!.tags).toEqual([MARKED_TAG]);
    expect((await browseNotes(ctx.db, filter, 10)).map((item) => item.id)).toEqual([noteIds[1]]);
    const outbox = await ctx.db.getFirstAsync<{ n: number }>(
      "SELECT count(*) AS n FROM sync_outbox WHERE table_name = 'notes' AND row_id = ?",
      [noteIds[1]],
    );
    expect(outbox!.n).toBeGreaterThan(0);

    await setNoteMarked(ctx, noteIds[1], false);
    expect((await getNote(ctx.db, noteIds[1]))!.tags).toEqual([]);
    expect(await countNotes(ctx.db, filter)).toBe(0);
  });
});

describe('Erklaerkarten (29)', () => {
  const file = (art: string) =>
    [
      '---',
      'bereich: SAP TM > Planung',
      'lektion: T001 Test',
      '---',
      '## Karte',
      'Frage: Was ist X?',
      'Antwort: Y',
      '## Karte',
      art,
      'Frage: Erklaere in eigenen Worten, warum X.',
      'Antwort: Weil Y.',
    ].join('\n');

  it('"Art: erklaeren" setzt das Schlagwort, andere Karten bleiben ohne', () => {
    for (const line of ['Art: erklaeren', 'Art: erklären', 'art: Erklären']) {
      const parsed = parseLessonFile(file(line));
      expect(parsed.problems).toEqual([]);
      expect(parsed.cards.map((card) => card.tags)).toEqual([[], ['erklaeren']]);
    }
  });

  it('meldet eine unbekannte Art', () => {
    expect(parseLessonFile(file('Art: raten')).problems).toEqual([
      'Karte Zeile 8: Art "raten" ungueltig (nur erklaeren)',
    ]);
  });
});
