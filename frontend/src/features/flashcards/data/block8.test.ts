/**
 * @jest-environment node
 */
// Block 8 (improvements 15, 45): counts with a shared study snapshot and shared outline data give the same
// numbers as counting every deck on its own.

import { SYSTEM_NOTE_TYPE_IDS } from '../db/system-note-types';
import { DEFAULT_CONFIG, loadStudyCards, loadStudySnapshot } from '../study/queue';
import { answerCard, schedulerConfigOf } from '../study/review';
import { saveRow } from '../sync/local-write';
import type { LocalRow } from '../sync/table-specs';
import { createMigratedTestDb, type TestDb } from '../test-helpers/node-local-db';
import { getOutline, loadOutlineData } from './bookshelf';
import type { DataContext } from './context';
import { createDeck, getDeckTreeIds, listAllDecks, type DeckTier } from './decks';
import { createNote } from './notes';
import { getDeckCounts, getTodayCounts, getTodayProgress } from './stats';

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
    await saveRow(ctx.db, 'decks', { ...row!, tier, on_desk: tier === 'book' ? 1 : 0 }, NOW);
    return id;
  };
  const department = await deck('Beruf und IT', null, 'department');
  const shelf = await deck('SAP', department, 'shelf');
  const tm = await deck('SAP TM', shelf, 'book');
  const process = await deck('Prozess', tm, 'chapter');
  const tech = await deck('Technik', tm, 'chapter');
  const ewm = await deck('SAP EWM', shelf, 'book');
  return { ctx, shelf, tm, process, tech, ewm };
}

async function addCards(ctx: DataContext, deckId: string, count: number, prefix: string) {
  for (let i = 0; i < count; i++) {
    await createNote(ctx, {
      deckId,
      noteTypeId: SYSTEM_NOTE_TYPE_IDS.knowledge,
      fields: { question: `${prefix} ${i}`, answer: 'A', explanation: '', source: '' },
      level: null,
      lang: null,
    });
  }
}

describe('Block 8: gemeinsamer Lernstapel-Schnappschuss', () => {
  it('Zaehlungen mit Schnappschuss gleich wie einzeln, auch mit Lernkarten und Antworten von heute', async () => {
    const { ctx, shelf, tm, process, tech, ewm } = await setup();
    // more new cards than one count reads (limit 20 per day), so the cached rows are a true prefix
    await addCards(ctx, process, 60, 'P');
    await addCards(ctx, tech, 15, 'T');
    await addCards(ctx, ewm, 30, 'E');
    // answer some cards today: learning cards, used daily limit, sibling rule
    const config = schedulerConfigOf(DEFAULT_CONFIG, false);
    const first = await loadStudyCards(ctx.db, await getDeckTreeIds(ctx.db, ewm), ewm, NOW);
    for (const card of first.queue.slice(0, 5)) {
      await answerCard(ctx.db, {
        card,
        rating: 1,
        now: NOW - 60_000,
        durationMs: 1000,
        config,
        newId: ctx.newId,
        organizationId: ctx.organizationId,
      });
    }

    // order as on the desk: everything first, then the books and chapters (limits grow and shrink)
    const decks = [null, ewm, process, tm, shelf, tech];
    const single = [];
    for (const deckId of decks) {
      const counts = deckId ? await getDeckCounts(ctx.db, deckId, NOW) : await getTodayCounts(ctx.db, NOW);
      const ids = deckId ? await getDeckTreeIds(ctx.db, deckId) : undefined;
      single.push({ counts, progress: await getTodayProgress(ctx.db, NOW, counts, ids, deckId) });
    }
    const snapshot = await loadStudySnapshot(ctx.db, NOW);
    const shared = [];
    for (const deckId of decks) {
      const counts = deckId
        ? await getDeckCounts(ctx.db, deckId, NOW, 0, snapshot)
        : await getTodayCounts(ctx.db, NOW, undefined, 0, snapshot);
      const ids = deckId ? await getDeckTreeIds(ctx.db, deckId) : undefined;
      shared.push({ counts, progress: await getTodayProgress(ctx.db, NOW, counts, ids, deckId, snapshot) });
    }
    expect(shared).toEqual(single);
    expect(single[1].counts.due).toBeGreaterThan(0);
    expect(single[2].counts.newToday).toBe(20);
    // new cards read per deck are kept for the later counts
    expect([...snapshot.newCards.keys()]).toEqual(expect.arrayContaining([ewm, process, tech]));
  });

  it('Lernstapel mit Schnappschuss gleich wie ohne, auch die Reihenfolge', async () => {
    const { ctx, tm, process, tech } = await setup();
    await addCards(ctx, process, 30, 'P');
    await addCards(ctx, tech, 30, 'T');
    const snapshot = await loadStudySnapshot(ctx.db, NOW);
    const ids = await getDeckTreeIds(ctx.db, tm);
    // a chapter first (smaller limit), then the whole book with the same snapshot
    await loadStudyCards(ctx.db, await getDeckTreeIds(ctx.db, tech), tech, NOW, {}, snapshot);
    const withSnapshot = await loadStudyCards(ctx.db, ids, tm, NOW, {}, snapshot);
    const alone = await loadStudyCards(ctx.db, ids, tm, NOW);
    expect(withSnapshot.queue.map((card) => card.id)).toEqual(alone.queue.map((card) => card.id));
    expect(withSnapshot.config).toEqual(alone.config);
  });

  it('Schnappschuss eines anderen Zeitpunkts wird abgelehnt', async () => {
    const { ctx, tm } = await setup();
    const snapshot = await loadStudySnapshot(ctx.db, NOW);
    await expect(loadStudyCards(ctx.db, [tm], tm, NOW + 1, {}, snapshot)).rejects.toThrow('another moment');
  });

  it('Gliederung aus gemeinsamen Daten gleich wie einzeln gelesen', async () => {
    const { ctx, tm, ewm, process } = await setup();
    await addCards(ctx, process, 3, 'P');
    const data = await loadOutlineData(ctx.db, await listAllDecks(ctx.db));
    for (const book of [tm, ewm]) expect(await getOutline(ctx.db, book, data)).toEqual(await getOutline(ctx.db, book));
  });
});
