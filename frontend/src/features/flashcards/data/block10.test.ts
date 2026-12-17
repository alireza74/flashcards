/**
 * @jest-environment node
 */
// Block 10 (17.12.2026): shelf ("Ablage", like Anki "suspend") and the "what's new" note.

import { LOCAL_DB_MIGRATIONS } from '../db/schema';
import { SYSTEM_NOTE_TYPE_IDS } from '../db/system-note-types';
import { loadStudyCards, StudySession } from '../study/queue';
import { createMigratedTestDb, type TestDb } from '../test-helpers/node-local-db';
import { createArea } from './areas';
import type { DataContext } from './context';
import { getDeckTreeIds, listChildDecks } from './decks';
import { createNote } from './notes';
import { countShelf, listShelf, markShelfSeen, setShelfBin, shelveCard, unshelveCard } from './shelf';
import { getDeckCounts } from './stats';
import { decideWhatsNew, markWhatsNewSeen, checkWhatsNew, WHATS_NEW_ITEMS, WHATS_NEW_RELEASE } from './whats-new';
import { de } from '@/core/i18n/de';

jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: async (key: string) => store.get(key) ?? null,
      setItem: async (key: string, value: string) => void store.set(key, value),
      clear: async () => store.clear(),
    },
  };
});

const NOW = new Date(2026, 11, 17, 12, 0, 0).getTime();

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
  const cardIds: string[] = [];
  for (let i = 0; i < 4; i++) {
    const noteId = await createNote(ctx, {
      deckId,
      noteTypeId: SYSTEM_NOTE_TYPE_IDS.vocabulary,
      fields: { word: `w${i}`, meaning: `m${i}`, example: '' },
      level: null,
      lang: 'de',
    });
    const card = await ctx.db.getFirstAsync<{ id: string }>(
      'SELECT id FROM cards WHERE note_id = ? AND template_ord = 0',
      [noteId],
    );
    cardIds.push(card!.id);
  }
  return { ctx, deckId, cardIds };
}

const cardRow = (ctx: DataContext, id: string) =>
  ctx.db.getFirstAsync<Record<string, number | string | null>>('SELECT * FROM cards WHERE id = ?', [id]);

describe('Ablage', () => {
  it('abgelegte Karte fehlt im Lernstapel und in der Zaehlung, kommt zurueck mit gleichem Lernstand', async () => {
    const { ctx, deckId, cardIds } = await setup();
    const deckIds = await getDeckTreeIds(ctx.db, deckId);
    const ids = (load: Awaited<ReturnType<typeof loadStudyCards>>) =>
      [...load.learning, ...load.queue].map((c) => c.id);
    expect(ids(await loadStudyCards(ctx.db, deckIds, deckId, NOW))).toContain(cardIds[0]);
    const before = await getDeckCounts(ctx.db, deckId, NOW);
    const rowBefore = await cardRow(ctx, cardIds[0]);

    await shelveCard(ctx, cardIds[0], 1);
    expect(ids(await loadStudyCards(ctx.db, deckIds, deckId, NOW))).not.toContain(cardIds[0]);
    expect((await getDeckCounts(ctx.db, deckId, NOW)).new).toBe(before.new - 1);
    const shelved = await cardRow(ctx, cardIds[0]);
    expect(shelved).toMatchObject({ suspended: 1, shelf_bin: 1, shelf_seen_at: NOW });

    await unshelveCard(ctx, cardIds[0]);
    const back = await cardRow(ctx, cardIds[0]);
    expect(back).toMatchObject({ suspended: 0, shelf_bin: null, shelf_seen_at: null });
    for (const key of ['state', 'due_at', 'stability', 'difficulty', 'reps', 'lapses'])
      expect(back![key]).toBe(rowBefore![key]);
    expect(ids(await loadStudyCards(ctx.db, deckIds, deckId, NOW))).toContain(cardIds[0]);
  });

  it('Faecher zaehlen, Fach aendern, keine Lernhistorie, Abgleich-Warteschlange', async () => {
    const { ctx, cardIds } = await setup();
    await shelveCard(ctx, cardIds[0], 1);
    await shelveCard(ctx, cardIds[1], 2);
    await shelveCard(ctx, cardIds[2], 2);
    expect(await countShelf(ctx.db)).toEqual({ 1: 1, 2: 2, 3: 0 });
    await setShelfBin(ctx, cardIds[2], 3);
    expect(await countShelf(ctx.db)).toEqual({ 1: 1, 2: 1, 3: 1 });
    const logs = await ctx.db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM review_logs', []);
    expect(logs!.n).toBe(0);
    const queued = await ctx.db.getAllAsync<{ row_id: string }>(
      "SELECT row_id FROM sync_outbox WHERE table_name = 'cards'",
      [],
    );
    expect(queued.map((q) => q.row_id)).toEqual(expect.arrayContaining([cardIds[0], cardIds[1], cardIds[2]]));
  });

  it('angesehene Karte rueckt im Fach ans Ende', async () => {
    const { ctx, cardIds } = await setup();
    for (let i = 0; i < 3; i++) {
      ctx.setNow(NOW + i * 1000);
      await shelveCard(ctx, cardIds[i], 3);
    }
    const order = async () => (await listShelf(ctx.db, 3)).map((item) => item.cardId);
    expect(await order()).toEqual([cardIds[0], cardIds[1], cardIds[2]]);
    ctx.setNow(NOW + 10_000);
    await markShelfSeen(ctx, cardIds[0]);
    expect(await order()).toEqual([cardIds[1], cardIds[2], cardIds[0]]);
    const item = (await listShelf(ctx.db, 3))[0];
    expect(item.title).toBe('w1');
  });

  it('ausgesetzte Karte ohne Fach zaehlt als Fach 2', async () => {
    const { ctx, cardIds } = await setup();
    await ctx.db.runAsync('UPDATE cards SET suspended = 1 WHERE id = ?', [cardIds[3]]);
    expect(await countShelf(ctx.db)).toEqual({ 1: 0, 2: 1, 3: 0 });
    expect((await listShelf(ctx.db, 2)).map((item) => item.cardId)).toEqual([cardIds[3]]);
  });

  it('Lernsitzung: remove nimmt die Karte aus Stapel und Lernkarten', () => {
    const card = (id: string, state: number) =>
      ({ id, state, due_at: NOW - 1 }) as unknown as Parameters<StudySession['answered']>[0];
    const session = new StudySession({ learning: [card('a', 1)], queue: [card('b', 2), card('c', 0)] });
    session.remove('a');
    session.remove('b');
    expect(session.remaining).toBe(1);
    expect(session.next(NOW)?.id).toBe('c');
  });

  it('App-Migration passt zur Server-Migration', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require('node:fs') as { readFileSync(path: string, encoding: string): string };
    const sql = fs.readFileSync(
      `${__dirname}/../../../../../backend/supabase/migrations/20261217120000_card_shelf.sql`,
      'utf8',
    );
    expect(sql).toContain('add column shelf_bin smallint check (shelf_bin between 1 and 3)');
    expect(sql).toContain('add column shelf_seen_at timestamptz');
    expect(LOCAL_DB_MIGRATIONS[14]).toContain('shelf_bin INTEGER CHECK (shelf_bin BETWEEN 1 AND 3)');
  });
});

describe('Neu in der App', () => {
  it('zeigt nach einem Update, nicht bei Neuinstallation, nur einmal', async () => {
    expect(decideWhatsNew(null, true)).toBe('show');
    expect(decideWhatsNew(null, false)).toBe('markSeen');
    expect(decideWhatsNew(String(WHATS_NEW_RELEASE), true)).toBe('none');
    expect(decideWhatsNew('1', true, 2)).toBe('show');

    // fresh install: stored as seen, later not shown
    expect(await checkWhatsNew()).toBe(false);
    expect(await checkWhatsNew()).toBe(false);
    await markWhatsNewSeen();
  });

  it('jeder Punkt hat Titel und Text', () => {
    const items = de.flashcards.whatsNew.items as Record<string, { title: string; text: string }>;
    for (const item of WHATS_NEW_ITEMS) {
      expect(items[item].title.length).toBeGreaterThan(0);
      expect(items[item].text.length).toBeGreaterThan(0);
    }
  });
});
