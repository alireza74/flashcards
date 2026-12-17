/**
 * @jest-environment node
 */
// Library user interface (building block 4): desk, outline with progress, switches, book settings, desk order.
// Also: counts and lessons of one shelf (separate studying per shelf).

import AsyncStorage from '@react-native-async-storage/async-storage';

import { SYSTEM_NOTE_TYPE_IDS } from '../db/system-note-types';
import { loadStudyCards } from '../study/queue';
import { saveRow } from '../sync/local-write';
import type { LocalRow } from '../sync/table-specs';
import { createMigratedTestDb, type TestDb } from '../test-helpers/node-local-db';
import { lessonRow } from '../test-helpers/rows';
import type { DataContext } from './context';
import { countUnreadLessons } from './lessons';
import { createDeck, getDeck, getDeckTreeIds, listAllDecks, setBookState, setDeckFlag, type DeckTier } from './decks';
import {
  bookmarkOf,
  bookProgress,
  bookStateOf,
  clampRetention,
  foldFinished,
  getBookSettings,
  groupOutline,
  getOutline,
  levelFilterText,
  listDesk,
  nextLessonOf,
  parseSteps,
  RETENTION_MAX,
  RETENTION_MIN,
  setBookSettings,
  stepsText,
  unsortedTopDecks,
} from './bookshelf';
import { DEVICE_NEW_TOTAL_LIMIT_KEY, loadDeviceNewTotalLimit, parseNewTotalLimit } from './new-total-limit';
import { DEVICE_DESK_ORDER_KEY, loadDeviceDeskOrder, parseDeskOrder } from './desk-order';
import { getPensum } from './pensum';
import { createNote } from './notes';
import { getTodayCounts } from './stats';

jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: async (key: string) => store.get(key) ?? null,
      setItem: async (key: string, value: string) => void store.set(key, value),
    },
  };
});

const NOW = new Date(2026, 11, 8, 12, 0, 0).getTime();

async function setup() {
  let counter = 0;
  const ctx: DataContext & { db: TestDb } = {
    db: await createMigratedTestDb(),
    organizationId: 'org-1',
    newId: () => `id-${String(++counter).padStart(5, '0')}`,
    now: () => NOW,
  };
  const deck = async (name: string, parentId: string | null, tier: DeckTier) => {
    const id = await createDeck(ctx, { name, parentId, kind: 'general', lang: null }, null);
    const row = await ctx.db.getFirstAsync<LocalRow>('SELECT * FROM decks WHERE id = ?', [id]);
    // books lie on the desk (as after the move, building block 2)
    await saveRow(ctx.db, 'decks', { ...row!, tier, on_desk: tier === 'book' ? 1 : 0 }, NOW);
    return id;
  };
  const languages = await deck('Sprachen', null, 'department');
  const work = await deck('Beruf und IT', null, 'department');
  const german = await deck('Deutsch', languages, 'shelf');
  const sap = await deck('SAP', work, 'shelf');
  const words = await deck('Anki-Altbestand', german, 'book');
  const phrases = await deck('Redewendungen', german, 'book');
  const tm = await deck('SAP TM', sap, 'book');
  return { ctx, german, sap, words, phrases, tm };
}

async function addCard(ctx: DataContext, deckId: string, question: string) {
  await createNote(ctx, {
    deckId,
    noteTypeId: SYSTEM_NOTE_TYPE_IDS.knowledge,
    fields: { question, answer: 'A', explanation: '', source: '' },
    level: null,
    lang: null,
  });
}

describe('Bibliothek Oberflaeche', () => {
  it('neues Unterdeck bekommt die Ebene unter dem Elterndeck', async () => {
    const { ctx, tm } = await setup();
    const chapter = await createDeck(ctx, { name: 'Prozess', parentId: tm, kind: 'general', lang: null }, null);
    const section = await createDeck(ctx, { name: 'P001', parentId: chapter, kind: 'general', lang: null }, null);
    const top = await createDeck(ctx, { name: 'Neu', parentId: null, kind: 'general', lang: null }, null);
    expect((await getDeck(ctx.db, chapter))?.tier).toBe('chapter');
    expect((await getDeck(ctx.db, section))?.tier).toBe('section');
    expect((await getDeck(ctx.db, top))?.tier).toBeNull();
  });

  it('Tageszahlen, Lernstapel und Lektionen nur des Regals', async () => {
    const { ctx, german, sap, words, phrases, tm } = await setup();
    await addCard(ctx, words, 'Wort');
    await addCard(ctx, phrases, 'Redewendung');
    await addCard(ctx, tm, 'Freight Unit');
    await saveRow(ctx.db, 'lessons', lessonRow('lesson-tm', ctx.organizationId, tm, 'P001'), NOW);

    const germanIds = await getDeckTreeIds(ctx.db, german);
    expect((await getTodayCounts(ctx.db, NOW, germanIds)).newToday).toBe(2);
    expect((await getTodayCounts(ctx.db, NOW)).newToday).toBe(3);

    const load = await loadStudyCards(ctx.db, germanIds, null, NOW);
    const studied = [...load.learning, ...load.queue].map((card) => card.deck_id);
    expect(studied.sort()).toEqual([phrases, words].sort());

    expect(await countUnreadLessons(ctx.db, germanIds)).toEqual({ total: 0, unread: 0 });
    expect(await countUnreadLessons(ctx.db, await getDeckTreeIds(ctx.db, sap))).toEqual({ total: 1, unread: 1 });
  });

  it('Schreibtisch: Buecher nach Regal, zurueck ins Regal, Bereiche ohne Ebene', async () => {
    const { ctx, german, sap, words, phrases, tm } = await setup();
    const top = await createDeck(ctx, { name: 'Alt', parentId: null, kind: 'general', lang: null }, null);
    let desk = await listDesk(ctx.db);
    expect(desk.groups.map((group) => [group.shelf?.id, group.books.map((book) => book.id)])).toEqual([
      [german, [words, phrases]],
      [sap, [tm]],
    ]);
    expect(desk.paused).toEqual([]);
    await setDeckFlag(ctx, phrases, 'on_desk', false);
    desk = await listDesk(ctx.db);
    expect(desk.groups[0].books.map((book) => book.id)).toEqual([words]);
    expect(unsortedTopDecks(await listAllDecks(ctx.db)).map((deck) => deck.id)).toEqual([top]);
  });

  it('Buchzustaende: Lerne ich gerade, Pausiert (eigene Gruppe), Im Regal', async () => {
    const { ctx, german, sap, words, phrases, tm } = await setup();
    const stateOf = async (id: string) => bookStateOf((await getDeck(ctx.db, id))!);
    expect(await stateOf(words)).toBe('learning');

    await setBookState(ctx, words, 'paused');
    expect(await getDeck(ctx.db, words)).toEqual(expect.objectContaining({ on_desk: 1, is_open: 0 }));
    expect(await stateOf(words)).toBe('paused');
    let desk = await listDesk(ctx.db);
    expect(desk.groups.map((group) => [group.shelf?.id, group.books.map((book) => book.id)])).toEqual([
      [german, [phrases]],
      [sap, [tm]],
    ]);
    expect(desk.paused.map((book) => book.id)).toEqual([words]);

    // shelf resets is_open, so a book taken from the shelf is not paused by accident
    await setBookState(ctx, words, 'shelf');
    expect(await getDeck(ctx.db, words)).toEqual(expect.objectContaining({ on_desk: 0, is_open: 1 }));
    expect(await stateOf(words)).toBe('shelf');
    desk = await listDesk(ctx.db);
    expect(desk.paused).toEqual([]);
    expect(desk.groups[0].books.map((book) => book.id)).toEqual([phrases]);

    await setBookState(ctx, words, 'learning');
    expect(await getDeck(ctx.db, words)).toEqual(expect.objectContaining({ on_desk: 1, is_open: 1 }));
  });

  it('Inhaltsverzeichnis: Fortschritt, fertig, zugeklappt, Lektion, Lesezeichen', async () => {
    const { ctx, tm } = await setup();
    const chapter = await createDeck(ctx, { name: 'Prozess', parentId: tm, kind: 'general', lang: null }, null);
    const first = await createDeck(ctx, { name: 'P001', parentId: chapter, kind: 'general', lang: null }, null);
    const second = await createDeck(ctx, { name: 'P002', parentId: chapter, kind: 'general', lang: null }, null);
    await addCard(ctx, first, 'Eins');
    await addCard(ctx, second, 'Zwei');
    await ctx.db.runAsync('UPDATE cards SET state = 2 WHERE deck_id = ?', [first]);
    await saveRow(ctx.db, 'lessons', lessonRow('lesson-1', ctx.organizationId, first, 'P001'), NOW);

    let outline = await getOutline(ctx.db, tm);
    expect(outline.map((entry) => [entry.deck.name, entry.depth, entry.learned, entry.total, entry.finished])).toEqual([
      ['Prozess', 0, 1, 2, false],
      ['P001', 1, 1, 1, true],
      ['P002', 1, 0, 1, false],
    ]);
    expect(outline[1].lesson).toEqual({ id: 'lesson-1', title: 'Lektion P001', read: false });
    expect(nextLessonOf(outline)).toEqual({ id: 'lesson-1', title: 'Lektion P001' });
    expect(bookmarkOf(outline, 'sequential')?.deck.id).toBe(second);
    expect(bookmarkOf(outline, 'mixed')).toBeNull();

    await setDeckFlag(ctx, chapter, 'is_open', false);
    outline = await getOutline(ctx.db, tm);
    expect(outline.every((entry) => entry.paused)).toBe(true);
    expect(bookmarkOf(outline, 'sequential')).toBeNull();
  });

  it('Inhalt als Pfad: Kapitel mit "x von y fertig", Kapitel mit Lesezeichen, fertige gefaltet, Buch fertig', async () => {
    const { ctx, tm } = await setup();
    const make = (name: string, parentId: string) =>
      createDeck(ctx, { name, parentId, kind: 'general', lang: null }, null);
    const process = await make('Prozess', tm);
    const p1 = await make('P001', process);
    const p2 = await make('P002', process);
    const technical = await make('Technik', tm);
    const t1 = await make('T001', technical);
    await addCard(ctx, p1, 'Eins');
    await addCard(ctx, p2, 'Zwei');
    await addCard(ctx, t1, 'Drei');
    await ctx.db.runAsync('UPDATE cards SET state = 2 WHERE deck_id IN (?, ?)', [p1, t1]);

    const outline = await getOutline(ctx.db, tm);
    const bookmark = bookmarkOf(outline, 'sequential');
    expect(bookmark?.deck.id).toBe(p2);
    const groups = groupOutline(outline, bookmark?.deck.id ?? null);
    expect(groups.map((g) => [g.entry.deck.name, g.parts, g.finishedParts, g.hasBookmark])).toEqual([
      ['Prozess', 2, 1, true],
      ['Technik', 1, 1, false],
    ]);
    const folded = foldFinished(groups[0].children, 1);
    expect(folded.visible.map((entry) => entry.deck.name)).toEqual(['P002']);
    expect(folded.folded).toBe(1);
    // chapter page: sections are the top level
    expect(foldFinished(await getOutline(ctx.db, process), 0).visible.map((entry) => entry.deck.id)).toEqual([p2]);

    expect(bookProgress(outline)).toEqual({ learned: 2, total: 3, finished: false });
    await ctx.db.runAsync('UPDATE cards SET state = 2', []);
    const done = await getOutline(ctx.db, tm);
    expect(bookProgress(done).finished).toBe(true);
    expect(bookmarkOf(done, 'sequential')).toBeNull();
  });

  it('Buch-Einstellungen: eigene Kopie, Reihenfolge, Niveau-Filter, Limit im Pensum', async () => {
    const { ctx, words, phrases } = await setup();
    const configId = 'config-shared';
    await saveRow(
      ctx.db,
      'deck_configs',
      {
        id: configId,
        organization_id: ctx.organizationId,
        name: 'Standard',
        desired_retention: 0.9,
        learning_steps: '["1m","10m"]',
        relearning_steps: '["10m"]',
        new_per_day: 20,
        reviews_per_day: 200,
        answer_buttons: 2,
        maximum_interval: 36500,
        new_card_order: 'sequential',
        level_filter: null,
        require_reading: 1,
        created_at: null,
        updated_at: null,
        deleted_at: null,
      },
      NOW,
    );
    await ctx.db.runAsync('UPDATE decks SET config_id = ? WHERE id IN (?, ?)', [configId, words, phrases]);

    const book = (await getDeck(ctx.db, words))!;
    expect(await getBookSettings(ctx.db, book)).toEqual({
      newPerDay: 20,
      reviewsPerDay: 200,
      newCardOrder: 'sequential',
      levelFilter: null,
      retentionPercent: 90,
      learningSteps: '1m 10m',
      relearningSteps: '10m',
      buttonCount: 3,
    });
    await setBookSettings(ctx, words, {
      newPerDay: 5,
      reviewsPerDay: 200,
      newCardOrder: 'mixed',
      levelFilter: ['C1', 'B2'],
      retentionPercent: 120,
      learningSteps: '5m, 1h',
      relearningSteps: '15m',
      buttonCount: 4,
    });
    const changed = (await getDeck(ctx.db, words))!;
    expect(changed.config_id).not.toBe(configId);
    expect(await getBookSettings(ctx.db, changed)).toEqual({
      newPerDay: 5,
      reviewsPerDay: 200,
      newCardOrder: 'mixed',
      levelFilter: ['B2', 'C1'],
      retentionPercent: 99,
      learningSteps: '5m 1h',
      relearningSteps: '15m',
      buttonCount: 4,
    });
    const stored = await ctx.db.getFirstAsync<{ desired_retention: number; learning_steps: string; answer_buttons: number }>(
      'SELECT desired_retention, learning_steps, answer_buttons FROM deck_configs WHERE id = ?',
      [changed.config_id],
    );
    expect(stored).toEqual({ desired_retention: 0.99, learning_steps: '["5m","1h"]', answer_buttons: 4 });
    await expect(
      setBookSettings(ctx, words, { ...(await getBookSettings(ctx.db, changed)), learningSteps: '10x' }),
    ).rejects.toThrow('invalid learning steps');
    // the other book keeps the shared config
    expect((await getBookSettings(ctx.db, (await getDeck(ctx.db, phrases))!)).newPerDay).toBe(20);
    expect((await getPensum(ctx.db, words))[0].newPerDay).toBe(5);
    expect(levelFilterText(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'])).toBeNull();
    expect(levelFilterText([])).toBe('[]');
  });

  it('Lernschritte: Einheiten m, h, d; ungueltig = null', () => {
    expect(parseSteps('1m 10m')).toEqual(['1m', '10m']);
    expect(parseSteps(' 30m,2h ; 1d ')).toEqual(['30m', '2h', '1d']);
    expect(parseSteps('')).toBeNull();
    expect(parseSteps('10')).toBeNull();
    expect(parseSteps('0m')).toBeNull();
    expect(parseSteps('1.5m')).toBeNull();
    expect(stepsText('["1m","10m"]')).toBe('1m 10m');
    expect(stepsText('kaputt')).toBe('');
    expect(clampRetention(50)).toBe(RETENTION_MIN);
    expect(clampRetention(100)).toBe(RETENTION_MAX);
  });

  it('Gesamtlimit neuer Karten, frueherer Geraetewert, Standard 0 = keins', async () => {
    expect(await loadDeviceNewTotalLimit()).toBe(0);
    await AsyncStorage.setItem(DEVICE_NEW_TOTAL_LIMIT_KEY, '30');
    expect(await loadDeviceNewTotalLimit()).toBe(30);
    expect(parseNewTotalLimit('abc')).toBe(0);
    expect(parseNewTotalLimit('-4')).toBe(0);
    expect(parseNewTotalLimit('12.4')).toBe(12);
  });

  it('Schreibtisch-Reihenfolge, frueherer Geraetewert, Standard nacheinander', async () => {
    expect(await loadDeviceDeskOrder()).toBe('sequential');
    await AsyncStorage.setItem(DEVICE_DESK_ORDER_KEY, 'alternate');
    expect(await loadDeviceDeskOrder()).toBe('alternate');
    expect(parseDeskOrder('unknown')).toBe('sequential');
  });
});
