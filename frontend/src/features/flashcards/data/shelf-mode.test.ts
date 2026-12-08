/**
 * @jest-environment node
 */
// Study mode per shelf: list of shelves, decks of a shelf, counts and lessons filtered by shelf.

import { SYSTEM_NOTE_TYPE_IDS } from '../db/system-note-types';
import { loadStudyCards } from '../study/queue';
import { saveRow } from '../sync/local-write';
import type { LocalRow } from '../sync/table-specs';
import { createMigratedTestDb, type TestDb } from '../test-helpers/node-local-db';
import { lessonRow } from '../test-helpers/rows';
import type { DataContext } from './context';
import { countUnreadLessons } from './lessons';
import { createDeck, getDeck, getDeckTreeIds, listShelves, type DeckTier } from './decks';
import { createNote } from './notes';
import { getTodayCounts } from './stats';
import { ALL_SHELVES, effectiveShelfMode, loadShelfMode, saveShelfMode } from './shelf-mode';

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

describe('Lernmodus je Regal', () => {
  it('Regale nach Namen sortiert', async () => {
    const { ctx, german, sap } = await setup();
    expect(await listShelves(ctx.db)).toEqual([
      { id: german, name: 'Deutsch' },
      { id: sap, name: 'SAP' },
    ]);
  });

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

  it('gemerkte Auswahl je Geraet; unbekanntes Regal faellt auf "Alle" zurueck', async () => {
    expect(await loadShelfMode()).toBe(ALL_SHELVES);
    await saveShelfMode('shelf-1');
    expect(await loadShelfMode()).toBe('shelf-1');
    expect(effectiveShelfMode('shelf-1', ['shelf-1', 'shelf-2'])).toBe('shelf-1');
    expect(effectiveShelfMode('gone', ['shelf-1'])).toBe(ALL_SHELVES);
  });
});
