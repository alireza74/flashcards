/**
 * @jest-environment node
 */
// Library rules for studying (building block 3): limit per book, desk, closed chapters,
// order of new cards, level filter, pensum per book.

import { SYSTEM_NOTE_TYPE_IDS } from '../db/system-note-types';
import { loadStudyCardById, loadStudyCards } from '../study/queue';
import { createMigratedTestDb, type TestDb } from '../test-helpers/node-local-db';
import type { DataContext } from './context';
import { createConfig, createDeck, getDeckTreeIds, type DeckTier } from './decks';
import { createNote } from './notes';
import { getPensum } from './pensum';
import { getDeckCounts, getTodayCounts, getTodayProgress } from './stats';

const NOW = new Date(2026, 11, 8, 12, 0, 0).getTime();

type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

async function setup() {
  let counter = 0;
  const ctx: DataContext & { db: TestDb } = {
    db: await createMigratedTestDb(),
    organizationId: 'org-1',
    newId: () => `id-${String(++counter).padStart(5, '0')}`,
    now: () => NOW,
  };
  // shelf limit 2 must not limit the books (limit per book)
  const shelfConfig = await createConfig(ctx, 'Regal', { new_per_day: 2 });
  const bookAConfig = await createConfig(ctx, 'Buch A', { new_per_day: 5 });
  const bookBConfig = await createConfig(ctx, 'Buch B', { new_per_day: 5 });

  const deck = async (
    name: string,
    parentId: string | null,
    tier: DeckTier,
    configId: string,
    extra: { position?: number; onDesk?: number } = {},
  ) => {
    const id = await createDeck(ctx, { name, parentId, kind: 'general', lang: 'de' }, configId);
    await ctx.db.runAsync('UPDATE decks SET tier = ?, on_desk = ?, position = ? WHERE id = ?', [
      tier,
      extra.onDesk ?? 0,
      extra.position ?? 0,
      id,
    ]);
    return id;
  };
  const department = await deck('Sprachen', null, 'department', shelfConfig);
  const shelf = await deck('Deutsch', department, 'shelf', shelfConfig);
  const bookA = await deck('Buch A', shelf, 'book', bookAConfig, { onDesk: 1, position: 0 });
  const chapter1 = await deck('Kapitel 1', bookA, 'chapter', bookAConfig, { position: 0 });
  const chapter2 = await deck('Kapitel 2', bookA, 'chapter', bookAConfig, { position: 1 });
  const bookB = await deck('Buch B', shelf, 'book', bookBConfig, { onDesk: 0, position: 1 });
  const chapterB = await deck('Kapitel B', bookB, 'chapter', bookBConfig);
  return { ctx, department, shelf, bookA, chapter1, chapter2, bookB, chapterB, bookAConfig };
}

async function addCards(ctx: DataContext, deckId: string, count: number, prefix: string, level: Level | null = null) {
  for (let i = 0; i < count; i++)
    await createNote(ctx, {
      deckId,
      noteTypeId: SYSTEM_NOTE_TYPE_IDS.basic,
      fields: { front: `${prefix}${i}`, back: '-' },
      level,
      lang: 'de',
    });
}

async function study(ctx: DataContext, startDeckId: string | null) {
  const deckIds = startDeckId
    ? await getDeckTreeIds(ctx.db, startDeckId)
    : (await ctx.db.getAllAsync<{ id: string }>('SELECT id FROM decks', [])).map((d) => d.id);
  return (await loadStudyCards(ctx.db, deckIds, startDeckId, NOW)).queue;
}

async function fronts(ctx: DataContext, startDeckId: string | null): Promise<string[]> {
  const cards = await study(ctx, startDeckId);
  const out: string[] = [];
  for (const card of cards) {
    const note = await ctx.db.getFirstAsync<{ fields: string }>('SELECT fields FROM notes WHERE id = ?', [
      card.note_id,
    ]);
    out.push((JSON.parse(note!.fields) as { front: string }).front);
  }
  return out;
}

describe('Bibliothek: Lernlogik', () => {
  it('Tageslimit je Buch; Regal und Kapitel begrenzen nicht', async () => {
    const { ctx, shelf, chapter1, chapter2 } = await setup();
    await addCards(ctx, chapter1, 4, 'a');
    await addCards(ctx, chapter2, 4, 'b');
    expect(await study(ctx, null)).toHaveLength(5);
    expect(await study(ctx, shelf)).toHaveLength(5);
    expect(await study(ctx, chapter2)).toHaveLength(4);
  });

  it('Schreibtisch: Buch im Regal nur, wenn es direkt gelernt wird', async () => {
    const { ctx, department, shelf, bookB, chapterB } = await setup();
    await addCards(ctx, chapterB, 3, 'x');
    expect(await study(ctx, null)).toHaveLength(0);
    expect(await study(ctx, department)).toHaveLength(0);
    expect(await study(ctx, shelf)).toHaveLength(0);
    expect(await study(ctx, bookB)).toHaveLength(3);
    expect(await study(ctx, chapterB)).toHaveLength(3);
    expect((await getTodayCounts(ctx.db, NOW)).newToday).toBe(0);
    expect((await getDeckCounts(ctx.db, bookB, NOW)).newToday).toBe(3);
  });

  it('zugeklapptes Kapitel pausiert, ausser es wird selbst gelernt', async () => {
    const { ctx, bookA, chapter1, chapter2 } = await setup();
    await addCards(ctx, chapter1, 2, 'a');
    await addCards(ctx, chapter2, 2, 'b');
    await ctx.db.runAsync('UPDATE decks SET is_open = 0 WHERE id = ?', [chapter1]);
    expect(await fronts(ctx, null)).toEqual(['b0', 'b1']);
    expect(await fronts(ctx, bookA)).toEqual(['b0', 'b1']);
    expect(await fronts(ctx, chapter1)).toEqual(['a0', 'a1']);
    expect((await getDeckCounts(ctx.db, bookA, NOW)).newToday).toBe(2);
  });

  it('zugeklappt: Lernkarte zaehlt nicht als "kommt noch einmal"', async () => {
    const { ctx, chapter1 } = await setup();
    await addCards(ctx, chapter1, 1, 'a');
    await ctx.db.runAsync('UPDATE cards SET state = 1, due_at = ?', [NOW + 60 * 60 * 1000]);
    const totals = await getTodayCounts(ctx.db, NOW);
    expect((await getTodayProgress(ctx.db, NOW, totals)).comingBack).toBe(1);
    await ctx.db.runAsync('UPDATE decks SET is_open = 0 WHERE id = ?', [chapter1]);
    expect((await getTodayProgress(ctx.db, NOW, totals)).comingBack).toBe(0);
  });

  it('pausiertes Buch: lernt bei Alles/Abteilung/Regal nicht mit, zaehlt nicht im Ring; direkt gestartet ja', async () => {
    const { ctx, department, shelf, bookA, chapter1, chapter2 } = await setup();
    await addCards(ctx, chapter1, 2, 'a');
    await addCards(ctx, chapter2, 1, 'b');
    // one review due in chapter 1 ("overdue since the pause")
    await ctx.db.runAsync(
      `UPDATE cards SET state = 2, due_at = ? WHERE note_id IN (SELECT id FROM notes WHERE fields LIKE '%"a0"%')`,
      [NOW - 3 * 24 * 60 * 60 * 1000],
    );
    await ctx.db.runAsync('UPDATE decks SET is_open = 0 WHERE id = ?', [bookA]);

    expect(await study(ctx, null)).toHaveLength(0);
    expect(await study(ctx, department)).toHaveLength(0);
    expect(await study(ctx, shelf)).toHaveLength(0);
    const totals = await getTodayCounts(ctx.db, NOW);
    expect([totals.due, totals.newToday]).toEqual([0, 0]);
    expect((await getTodayProgress(ctx.db, NOW, totals)).status).toBe('nothing');
    expect((await getDeckCounts(ctx.db, shelf, NOW)).due).toBe(0);

    // the book itself (desk row "x overdue since the pause", "Lernen" on the book page)
    const own = await getDeckCounts(ctx.db, bookA, NOW);
    expect([own.due, own.newToday]).toEqual([1, 2]);
    expect(await fronts(ctx, bookA)).toEqual(['a0', 'a1', 'b0']);
    // pensum of the book keeps its waiting new cards
    expect((await getPensum(ctx.db, bookA))[0].waitingNew).toBe(2);

    await ctx.db.runAsync('UPDATE decks SET is_open = 1 WHERE id = ?', [bookA]);
    expect((await getTodayCounts(ctx.db, NOW)).due).toBe(1);
  });

  it('der Reihe nach: Gliederung vor Anlegezeit; gemischt: feste Zufallsfolge', async () => {
    const { ctx, chapter1, chapter2, bookAConfig } = await setup();
    await addCards(ctx, chapter2, 2, 'b'); // zuerst angelegt, aber Kapitel 2
    await addCards(ctx, chapter1, 2, 'a');
    expect(await fronts(ctx, null)).toEqual(['a0', 'a1', 'b0', 'b1']);
    await ctx.db.runAsync("UPDATE deck_configs SET new_card_order = 'mixed' WHERE id = ?", [bookAConfig]);
    // Test-IDs steigen: nach ID sortiert = b vor a (echte IDs sind zufaellige UUIDs)
    expect(await fronts(ctx, null)).toEqual(['b0', 'b1', 'a0', 'a1']);
  });

  it('Schreibtisch abwechselnd: je eine neue Karte pro Buch, gleiche Auswahl wie nacheinander', async () => {
    const { ctx, chapter1, bookB, chapterB } = await setup();
    await ctx.db.runAsync('UPDATE decks SET on_desk = 1 WHERE id = ?', [bookB]);
    await addCards(ctx, chapter1, 3, 'a');
    await addCards(ctx, chapterB, 2, 'x');
    expect(await fronts(ctx, null)).toEqual(['a0', 'a1', 'a2', 'x0', 'x1']);
    const deckIds = (await ctx.db.getAllAsync<{ id: string }>('SELECT id FROM decks', [])).map((d) => d.id);
    const load = await loadStudyCards(ctx.db, deckIds, null, NOW, { deskOrder: 'alternate' });
    const names = await Promise.all(
      load.queue.map(async (card) => {
        const note = await ctx.db.getFirstAsync<{ fields: string }>('SELECT fields FROM notes WHERE id = ?', [
          card.note_id,
        ]);
        return (JSON.parse(note!.fields) as { front: string }).front;
      }),
    );
    expect(names).toEqual(['a0', 'x0', 'a1', 'x1', 'a2']);
  });

  it('Niveau-Filter: nur neue Karten der Niveaus, Karten ohne Niveau bleiben frei', async () => {
    const { ctx, chapter1, bookAConfig } = await setup();
    await addCards(ctx, chapter1, 1, 'b1-', 'B1');
    await addCards(ctx, chapter1, 1, 'c1-', 'C1');
    await addCards(ctx, chapter1, 1, 'none-');
    await ctx.db.runAsync('UPDATE deck_configs SET level_filter = ? WHERE id = ?', [
      JSON.stringify(['C1', 'C2']),
      bookAConfig,
    ]);
    expect(await fronts(ctx, null)).toEqual(['c1-0', 'none-0']);
  });

  it('Pensum: Zeile je Buch; Kapitel zeigt sein Buch; wartend ohne Zugeklapptes und mit Niveau-Filter', async () => {
    const { ctx, shelf, bookA, chapter1, chapter2, bookAConfig } = await setup();
    await addCards(ctx, chapter1, 3, 'a', 'B1');
    await addCards(ctx, chapter2, 2, 'b', 'C1');
    expect((await getPensum(ctx.db, shelf)).map((r) => [r.name, r.newPerDay, r.waitingNew])).toEqual([
      ['Buch A', 5, 5],
      ['Buch B', 5, 0],
    ]);
    await ctx.db.runAsync('UPDATE decks SET is_open = 0 WHERE id = ?', [chapter2]);
    expect(await getPensum(ctx.db, chapter1)).toEqual([
      expect.objectContaining({ deckId: bookA, name: 'Buch A', waitingNew: 3 }),
    ]);
    await ctx.db.runAsync('UPDATE decks SET is_open = 1 WHERE id = ?', [chapter2]);
    await ctx.db.runAsync('UPDATE deck_configs SET level_filter = ? WHERE id = ?', [
      JSON.stringify(['C1']),
      bookAConfig,
    ]);
    expect((await getPensum(ctx.db, bookA))[0].waitingNew).toBe(2);
  });
});

describe('Block 4: Gesamtlimit und Lernoptionen je Buch', () => {
  it('Gesamtlimit neuer Karten ueber alle Buecher (0 = keins), auch fuer "neu heute"', async () => {
    const { ctx, chapter1, bookB, chapterB } = await setup();
    await ctx.db.runAsync('UPDATE decks SET on_desk = 1 WHERE id = ?', [bookB]);
    await addCards(ctx, chapter1, 6, 'a');
    await addCards(ctx, chapterB, 6, 'b');
    expect(await study(ctx, null)).toHaveLength(10); // 5 + 5 per book
    const all = (await ctx.db.getAllAsync<{ id: string }>('SELECT id FROM decks', [])).map((d) => d.id);
    expect((await loadStudyCards(ctx.db, all, null, NOW, { newTotalLimit: 7 })).queue).toHaveLength(7);
    // "neu heute" on the desk uses the same limit
    expect((await getTodayCounts(ctx.db, NOW, undefined, 3)).newToday).toBe(3);
  });

  it('Karten in Kapiteln nutzen die Lernoptionen des Buches, auch mit eigener config_id', async () => {
    const { ctx, chapter1, bookAConfig } = await setup();
    const other = await createConfig(ctx, 'Alt');
    await ctx.db.runAsync('UPDATE decks SET config_id = ? WHERE id = ?', [other, chapter1]);
    await addCards(ctx, chapter1, 1, 'a');
    const [card] = await study(ctx, chapter1);
    expect(card.config_id).toBe(bookAConfig);
    expect((await loadStudyCardById(ctx.db, card.id))!.config_id).toBe(bookAConfig);
  });
});
