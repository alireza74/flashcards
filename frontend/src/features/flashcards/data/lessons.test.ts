/**
 * @jest-environment node
 */
// Lektionen: Karten ungelesener Lektionen bleiben aus Lernstapel, Tageszahlen und Pensum heraus;
// "gelesen" schaltet sie frei; Fortschritt je Lektion; nur Karten einer Lektion lernen.

import { SYSTEM_NOTE_TYPE_IDS } from '../db/system-note-types';
import { answerCard, schedulerConfigOf } from '../study/review';
import { DEFAULT_CONFIG, loadStudyCards } from '../study/queue';
import { saveRow } from '../sync/local-write';
import { createMigratedTestDb, type TestDb } from '../test-helpers/node-local-db';
import { lessonRow } from '../test-helpers/rows';
import type { DataContext } from './context';
import { createDeck, deleteDeckTree } from './decks';
import {
  areaNames,
  countUnreadLessons,
  dailyLessonAreas,
  dailyLessonDate,
  dailyLessons,
  deleteLesson,
  filterByArea,
  getLesson,
  groupByLevel,
  listLessons,
  markLessonRead,
} from './lessons';
import { createNote } from './notes';
import { getPensum } from './pensum';
import { getDeckCounts } from './stats';

const NOW = new Date(2026, 11, 3, 12, 0, 0).getTime();
const DAY = 86_400_000;

async function setup() {
  let counter = 0;
  const ctx: DataContext & { db: TestDb } = {
    db: await createMigratedTestDb(),
    organizationId: 'org-1',
    newId: () => `id-${String(++counter).padStart(5, '0')}`,
    now: () => NOW,
  };
  const deckId = await createDeck(ctx, { name: 'SAP TM', parentId: null, kind: 'general', lang: null }, null);
  return { ctx, deckId };
}

/** Lesson on its own section deck below deckId (one lesson per section). */
async function addLesson(ctx: DataContext, deckId: string, code: string, level = 1) {
  const id = `lesson-${code}`;
  const section = await createDeck(ctx, { name: code, parentId: deckId, kind: 'general', lang: null }, null);
  await saveRow(ctx.db, 'lessons', { ...lessonRow(id, ctx.organizationId, section, code), level }, NOW);
  return id;
}

/** Fachkarten anlegen und (optional) einer Lektion zuordnen; liefert die Karten-IDs. */
async function addCards(ctx: DataContext, deckId: string, count: number, prefix: string, lessonId: string | null) {
  const cardIds: string[] = [];
  for (let i = 0; i < count; i++) {
    const noteId = await createNote(ctx, {
      deckId,
      noteTypeId: SYSTEM_NOTE_TYPE_IDS.knowledge,
      fields: { question: `${prefix} Frage ${i}`, answer: 'A', explanation: '', source: '' },
      level: null,
      lang: null,
    });
    if (lessonId) await ctx.db.runAsync('UPDATE notes SET lesson_id = ? WHERE id = ?', [lessonId, noteId]);
    const card = await ctx.db.getFirstAsync<{ id: string }>('SELECT id FROM cards WHERE note_id = ?', [noteId]);
    cardIds.push(card!.id);
  }
  return cardIds;
}

const studyIds = async (db: TestDb, deckId: string, lessonId?: string) => {
  const load = await loadStudyCards(db, [deckId], deckId, NOW, lessonId ? { lessonId } : {});
  return [...load.learning, ...load.queue].map((card) => card.id);
};

describe('Lektionen freischalten', () => {
  it('Karten einer ungelesenen Lektion kommen nicht in den Lernstapel, Tageszahlen und Pensum', async () => {
    const { ctx, deckId } = await setup();
    const lessonId = await addLesson(ctx, deckId, 'P001');
    const locked = await addCards(ctx, deckId, 3, 'gesperrt', lessonId);
    const free = await addCards(ctx, deckId, 2, 'frei', null);

    const ids = await studyIds(ctx.db, deckId);
    expect(ids.sort()).toEqual([...free].sort());
    expect(ids.some((id) => locked.includes(id))).toBe(false);

    const counts = await getDeckCounts(ctx.db, deckId, NOW);
    expect(counts.newToday).toBe(2);
    expect((await getPensum(ctx.db, deckId))[0].waitingNew).toBe(2);

    // suspended wird dafuer nicht benutzt
    const suspended = await ctx.db.getAllAsync<{ n: number }>(
      'SELECT count(*) AS n FROM cards WHERE suspended = 1',
      [],
    );
    expect(suspended[0].n).toBe(0);
  });

  it('"Gelesen" setzt read_at, danach kommen die Karten als neue Karten', async () => {
    const { ctx, deckId } = await setup();
    const lessonId = await addLesson(ctx, deckId, 'T001');
    const locked = await addCards(ctx, deckId, 3, 'Lektion', lessonId);

    expect(await studyIds(ctx.db, deckId)).toEqual([]);
    await markLessonRead(ctx, lessonId);

    const lesson = await getLesson(ctx.db, lessonId);
    expect(lesson?.readAt).toBe(NOW);
    expect((await studyIds(ctx.db, deckId)).sort()).toEqual([...locked].sort());
    expect((await getDeckCounts(ctx.db, deckId, NOW)).newToday).toBe(3);
    // Aenderung geht in die Warteschlange (Abgleich)
    const outbox = await ctx.db.getAllAsync<{ row_id: string }>(
      "SELECT row_id FROM sync_outbox WHERE table_name = 'lessons'",
      [],
    );
    expect(outbox.map((row) => row.row_id)).toContain(lessonId);
  });

  it('eine geloeschte Lektion sperrt nichts mehr', async () => {
    const { ctx, deckId } = await setup();
    const lessonId = await addLesson(ctx, deckId, 'P002');
    const cards = await addCards(ctx, deckId, 1, 'x', lessonId);
    await ctx.db.runAsync('UPDATE lessons SET deleted_at = ? WHERE id = ?', [NOW, lessonId]);
    expect(await studyIds(ctx.db, deckId)).toEqual(cards);
  });

  it('"Karten lernen" auf der Lektion: nur deren Karten', async () => {
    const { ctx, deckId } = await setup();
    const lessonA = await addLesson(ctx, deckId, 'P001');
    const lessonB = await addLesson(ctx, deckId, 'P002');
    const cardsA = await addCards(ctx, deckId, 2, 'A', lessonA);
    await addCards(ctx, deckId, 2, 'B', lessonB);
    await addCards(ctx, deckId, 2, 'frei', null);
    await markLessonRead(ctx, lessonA);
    await markLessonRead(ctx, lessonB);

    expect((await studyIds(ctx.db, deckId, lessonA)).sort()).toEqual([...cardsA].sort());
    expect(await studyIds(ctx.db, deckId)).toHaveLength(6);
  });
});

describe('Fortschritt je Lektion', () => {
  it('zaehlt Karten, gelernt (schon wiederholt) und sicher (Abstand >= 21 Tage)', async () => {
    const { ctx, deckId } = await setup();
    const lessonId = await addLesson(ctx, deckId, 'P001');
    const cards = await addCards(ctx, deckId, 4, 'L', lessonId);
    await markLessonRead(ctx, lessonId);

    // eine Karte einmal beantwortet
    const load = await loadStudyCards(ctx.db, [deckId], deckId, NOW);
    const first = load.queue.find((card) => card.id === cards[0])!;
    await answerCard(ctx.db, {
      card: first,
      rating: 3,
      now: NOW,
      durationMs: 2000,
      config: schedulerConfigOf(DEFAULT_CONFIG, false),
      newId: ctx.newId,
      organizationId: ctx.organizationId,
    });
    // eine Karte sicher: Wiederholung mit 30 Tagen Abstand
    await ctx.db.runAsync(
      'UPDATE cards SET state = 2, reps = 5, scheduled_days = 30, stability = 30, stability_fast = 30, due_at = ? WHERE id = ?',
      [NOW + 30 * DAY, cards[1]],
    );
    // eine geloeschte Karte zaehlt nicht
    await ctx.db.runAsync('UPDATE cards SET deleted_at = ? WHERE id = ?', [NOW, cards[3]]);

    const [summary] = await listLessons(ctx.db);
    expect(summary.progress).toEqual({ total: 3, learned: 2, mature: 1 });
  });

  it('Liste nach Spur und Stufe, Zaehler ungelesen', async () => {
    const { ctx, deckId } = await setup();
    await addLesson(ctx, deckId, 'P002', 1);
    await addLesson(ctx, deckId, 'P001', 1);
    await addLesson(ctx, deckId, 'P010', 3);
    const technical = await addLesson(ctx, deckId, 'T001', 2);
    await markLessonRead(ctx, technical);

    const lessons = await listLessons(ctx.db);
    expect(lessons.map((l) => l.code)).toEqual(['P001', 'P002', 'P010', 'T001']);
    expect(lessons[0].progress).toEqual({ total: 0, learned: 0, mature: 0 });
    expect(groupByLevel(lessons, 'process').map((g) => [g.level, g.lessons.map((l) => l.code)])).toEqual([
      [1, ['P001', 'P002']],
      [3, ['P010']],
    ]);
    expect(groupByLevel(lessons, 'technical').map((g) => g.level)).toEqual([2]);
    expect(await countUnreadLessons(ctx.db)).toEqual({ total: 4, unread: 3 });
  });
});

describe('Tageslektionen', () => {
  it('neueste zuerst, Datum aus der Nummer', async () => {
    const { ctx, deckId } = await setup();
    await addLesson(ctx, deckId, 'D20261202');
    await addLesson(ctx, deckId, 'D20261203');
    await addLesson(ctx, deckId, 'P001');
    const daily = dailyLessons(await listLessons(ctx.db));
    expect(daily.map((l) => [l.code, l.track, l.position])).toEqual([
      ['D20261203', 'daily', 20261203],
      ['D20261202', 'daily', 20261202],
    ]);
    expect(dailyLessonDate('D20261203')).toBe('03.12.2026');
    expect(dailyLessonDate('P001')).toBeNull();
  });

  it('Bereiche = oberste Stapel ihrer Karten; Filter je Bereich', async () => {
    const { ctx, deckId } = await setup();
    const gtt = await createDeck(ctx, { name: 'GTT', parentId: null, kind: 'general', lang: null }, null);
    const sub = await createDeck(ctx, { name: 'Events', parentId: gtt, kind: 'general', lang: null }, null);
    const a = await addLesson(ctx, deckId, 'D20261202');
    const b = await addLesson(ctx, deckId, 'D20261203');
    await addLesson(ctx, deckId, 'P001');
    await addCards(ctx, deckId, 1, 'tm', a);
    await addCards(ctx, sub, 1, 'gtt', a);
    await addCards(ctx, sub, 1, 'gtt', b);
    const gone = await addCards(ctx, deckId, 1, 'weg', b);
    await ctx.db.runAsync('UPDATE cards SET deleted_at = ? WHERE id = ?', [NOW, gone[0]]);

    const areas = await dailyLessonAreas(ctx.db);
    expect(areas.get(a)?.sort()).toEqual(['GTT', 'SAP TM']);
    expect(areas.get(b)).toEqual(['GTT']);
    expect(areas.has('lesson-P001')).toBe(false);
    expect(areaNames(areas)).toEqual(['GTT', 'SAP TM']);

    const daily = dailyLessons(await listLessons(ctx.db));
    expect(filterByArea(daily, areas, 'SAP TM').map((l) => l.code)).toEqual(['D20261202']);
    expect(filterByArea(daily, areas, 'GTT').map((l) => l.code)).toEqual(['D20261203', 'D20261202']);
    expect(filterByArea(daily, areas, null)).toHaveLength(2);
  });
});

describe('Lektion loeschen', () => {
  const alive = async (db: TestDb, table: string, ids: string[]) =>
    (
      await db.getAllAsync<{ id: string }>(
        `SELECT id FROM ${table} WHERE deleted_at IS NULL AND id IN (${ids.map(() => '?').join(', ')})`,
        ids,
      )
    ).map((row) => row.id);

  it('loescht Lektion, ihre Notizen und Karten - auch in anderen Bereichen; andere Karten bleiben', async () => {
    const { ctx, deckId } = await setup();
    const otherDeck = await createDeck(ctx, { name: 'Claude', parentId: null, kind: 'general', lang: null }, null);
    const lessonId = await addLesson(ctx, deckId, 'D20261203');
    const own = await addCards(ctx, deckId, 1, 'eigen', lessonId);
    const elsewhere = await addCards(ctx, otherDeck, 1, 'anderswo', lessonId);
    const unrelated = await addCards(ctx, otherDeck, 1, 'fremd', null);

    await deleteLesson(ctx, lessonId);

    expect(await alive(ctx.db, 'lessons', [lessonId])).toEqual([]);
    expect(await alive(ctx.db, 'cards', [...own, ...elsewhere])).toEqual([]);
    expect(await alive(ctx.db, 'cards', unrelated)).toEqual(unrelated);
    const notes = await ctx.db.getAllAsync<{ n: number }>(
      'SELECT count(*) AS n FROM notes WHERE lesson_id = ? AND deleted_at IS NULL',
      [lessonId],
    );
    expect(notes[0].n).toBe(0);
    expect(await listLessons(ctx.db)).toEqual([]);
    // Loeschungen gehen per Abgleich auf den Server
    const queued = await ctx.db.getAllAsync<{ n: number }>(
      "SELECT count(*) AS n FROM sync_outbox WHERE table_name = 'lessons'",
      [],
    );
    expect(queued[0].n).toBeGreaterThan(0);
  });

  it('Bereich loeschen nimmt seine Lektionen mit, samt deren Karten in anderen Bereichen', async () => {
    const { ctx, deckId } = await setup();
    const otherDeck = await createDeck(ctx, { name: 'Claude', parentId: null, kind: 'general', lang: null }, null);
    const lessonId = await addLesson(ctx, deckId, 'P001');
    const elsewhere = await addCards(ctx, otherDeck, 1, 'anderswo', lessonId);
    const unrelated = await addCards(ctx, otherDeck, 1, 'fremd', null);

    await deleteDeckTree(ctx, deckId);

    expect(await alive(ctx.db, 'lessons', [lessonId])).toEqual([]);
    expect(await alive(ctx.db, 'cards', elsewhere)).toEqual([]);
    expect(await alive(ctx.db, 'cards', unrelated)).toEqual(unrelated);
  });
});
