/**
 * @jest-environment node
 */
// Block 9 (improvements 44, 30, 33, 16, 8): synced learning settings, catch-up mode, CSV export, count of answers
// from two devices, onboarding pages.

import { onboardingPages } from '@/config/onboarding';
import { de } from '@/core/i18n/de';
import { en } from '@/core/i18n/en';
import { fa } from '@/core/i18n/fa';

import { SYSTEM_NOTE_TYPE_IDS } from '../db/system-note-types';
import { catchUpDaysLeft, DEFAULT_CONFIG, loadCatchUp, loadDeckTree, loadStudyCards } from '../study/queue';
import { answerCard, schedulerConfigOf } from '../study/review';
import { startOfStudyDay } from '../study/study-day';
import { countAnswersNotInCards } from '../sync/answer-conflicts';
import { saveRow } from '../sync/local-write';
import type { LocalRow } from '../sync/table-specs';
import { createMigratedTestDb, type TestDb } from '../test-helpers/node-local-db';
import type { DataContext } from './context';
import { createDeck, getDeckTreeIds, type DeckTier } from './decks';
import { cardsCsv, csvField, historyCsv } from './export-csv';
import { createNote } from './notes';
import { getTodayCounts } from './stats';
import {
  adoptDeviceSettings,
  catchUpEnd,
  DEFAULT_STUDY_SETTINGS,
  loadStudySettings,
  saveStudySettings,
} from './study-settings';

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
const DAY = 86_400_000;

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
  const book = await deck('SAP TM', shelf, 'book');
  return { ctx, book };
}

async function addCards(ctx: DataContext, deckId: string, count: number, prefix: string): Promise<string[]> {
  for (let i = 0; i < count; i++) {
    await createNote(ctx, {
      deckId,
      noteTypeId: SYSTEM_NOTE_TYPE_IDS.knowledge,
      fields: { question: `${prefix} ${i}`, answer: 'A', explanation: '', source: '' },
      level: null,
      lang: null,
    });
  }
  const rows = await ctx.db.getAllAsync<{ id: string }>(
    `SELECT c.id FROM cards c JOIN notes n ON n.id = c.note_id
     WHERE c.deck_id = ? AND n.fields LIKE ? ORDER BY c.created_at, c.id`,
    [deckId, `%"${prefix} %`],
  );
  return rows.map((row) => row.id);
}

/** Turn cards into reviews due at `dueAt` (last answered 10 days before). */
async function makeReviews(ctx: DataContext, ids: string[], dueAt: number) {
  for (const id of ids) {
    await ctx.db.runAsync(
      `UPDATE cards SET state = 2, due_at = ?, last_review_at = ?, stability = 10, stability_fast = 10, difficulty = 5, reps = 3,
         scheduled_days = 10 WHERE id = ?`,
      [dueAt, dueAt - 10 * DAY, id],
    );
  }
}

describe('Block 9, Punkt 44: abgeglichene Lerneinstellungen', () => {
  it('ohne Zeile Standardwerte; Speichern legt eine Zeile id = Organisation an und stellt sie in die Warteschlange', async () => {
    const { ctx } = await setup();
    expect(await loadStudySettings(ctx.db)).toEqual(DEFAULT_STUDY_SETTINGS);
    await saveStudySettings(ctx, { deskOrder: 'alternate' });
    await saveStudySettings(ctx, { newTotalLimit: 25 });
    expect(await loadStudySettings(ctx.db)).toEqual({ deskOrder: 'alternate', newTotalLimit: 25, catchUpUntil: null });
    const rows = await ctx.db.getAllAsync<{ id: string }>('SELECT id FROM study_settings', []);
    expect(rows).toEqual([{ id: 'org-1' }]);
    const queued = await ctx.db.getAllAsync<{ row_id: string }>(
      "SELECT DISTINCT row_id FROM sync_outbox WHERE table_name = 'study_settings'",
      [],
    );
    expect(queued).toEqual([{ row_id: 'org-1' }]);
  });

  it('fruehere Geraetewerte nur uebernehmen, wenn sie vom Standard abweichen und noch keine Zeile da ist', async () => {
    const { ctx } = await setup();
    expect(await adoptDeviceSettings(ctx, { deskOrder: 'sequential', newTotalLimit: 0 })).toBe(false);
    expect(await ctx.db.getFirstAsync('SELECT id FROM study_settings', [])).toBeNull();
    expect(await adoptDeviceSettings(ctx, { deskOrder: 'alternate', newTotalLimit: 10 })).toBe(true);
    expect(await loadStudySettings(ctx.db)).toMatchObject({ deskOrder: 'alternate', newTotalLimit: 10 });
    // a row exists (e.g. pulled from another device): nothing is overwritten
    expect(await adoptDeviceSettings(ctx, { deskOrder: 'sequential', newTotalLimit: 40 })).toBe(false);
    expect((await loadStudySettings(ctx.db)).newTotalLimit).toBe(10);
  });

  it('Gesamtlimit aus der Tabelle wirkt im Lernstapel', async () => {
    const { ctx, book } = await setup();
    await addCards(ctx, book, 15, 'N');
    const { newTotalLimit } = await saveStudySettings(ctx, { newTotalLimit: 4 });
    const load = await loadStudyCards(ctx.db, await getDeckTreeIds(ctx.db, book), null, NOW, { newTotalLimit });
    expect(load.queue).toHaveLength(4);
  });
});

describe('Block 9, Punkt 30: Aufholmodus', () => {
  it('Ende nach 7 Lerntagen; verbleibende Tage zaehlen heute mit', () => {
    const end = catchUpEnd(NOW);
    expect(end).toBe(startOfStudyDay(NOW) + 7 * DAY);
    expect(catchUpDaysLeft(end, NOW)).toBe(7);
    expect(catchUpDaysLeft(end, NOW + 6 * DAY)).toBe(1);
  });

  it('keine neuen Karten, heute faellige ganz, von den ueberfaelligen nur der Tagesanteil', async () => {
    const { ctx, book } = await setup();
    const overdue = await addCards(ctx, book, 70, 'O');
    const today = await addCards(ctx, book, 5, 'H');
    await addCards(ctx, book, 10, 'N');
    await makeReviews(ctx, overdue, NOW - 5 * DAY);
    await makeReviews(ctx, today, NOW + 2 * 3_600_000);
    const deckIds = await getDeckTreeIds(ctx.db, book);

    const before = await loadStudyCards(ctx.db, deckIds, null, NOW);
    expect(before.queue.filter((c) => c.state === 0)).toHaveLength(10);

    await saveStudySettings(ctx, { catchUpUntil: catchUpEnd(NOW) });
    const tree = await loadDeckTree(ctx.db);
    expect(await loadCatchUp(ctx.db, NOW, tree)).toEqual({
      until: catchUpEnd(NOW),
      overdue: 70,
      doneToday: 0,
      quota: 10,
      left: 10,
    });
    const load = await loadStudyCards(ctx.db, deckIds, null, NOW);
    expect(load.queue.filter((c) => c.state === 0)).toHaveLength(0);
    expect(load.queue.filter((c) => today.includes(c.id))).toHaveLength(5);
    expect(load.queue.filter((c) => overdue.includes(c.id))).toHaveLength(10);
    expect((await getTodayCounts(ctx.db, NOW)).due).toBe(15);

    // four overdue answered: the share of the day stays 10, six are left
    const config = schedulerConfigOf(DEFAULT_CONFIG, false);
    const answered = load.queue.filter((c) => overdue.includes(c.id)).slice(0, 4);
    for (const card of answered) {
      await answerCard(ctx.db, {
        card,
        rating: 3,
        now: NOW - 60_000,
        durationMs: 1000,
        config,
        newId: ctx.newId,
        organizationId: ctx.organizationId,
      });
    }
    // review_logs.due_at holds the due date before the answer (basis of doneToday)
    const log = await ctx.db.getFirstAsync<{ due_at: number }>('SELECT due_at FROM review_logs LIMIT 1', []);
    expect(log?.due_at).toBe(NOW - 5 * DAY);
    expect(await loadCatchUp(ctx.db, NOW, tree)).toMatchObject({ overdue: 66, doneToday: 4, quota: 10, left: 6 });
    const after = await loadStudyCards(ctx.db, deckIds, null, NOW);
    expect(after.queue.filter((c) => overdue.includes(c.id))).toHaveLength(6);
  });

  it('nach dem Enddatum oder ohne Rueckstand wieder normal', async () => {
    const { ctx, book } = await setup();
    const overdue = await addCards(ctx, book, 3, 'O');
    await addCards(ctx, book, 2, 'N');
    await makeReviews(ctx, overdue, NOW - 2 * DAY);
    const deckIds = await getDeckTreeIds(ctx.db, book);
    await saveStudySettings(ctx, { catchUpUntil: startOfStudyDay(NOW) });
    const tree = await loadDeckTree(ctx.db);
    expect(await loadCatchUp(ctx.db, NOW, tree)).toBeNull();
    expect((await loadStudyCards(ctx.db, deckIds, null, NOW)).queue).toHaveLength(5);

    await saveStudySettings(ctx, { catchUpUntil: catchUpEnd(NOW) });
    await makeReviews(ctx, overdue, NOW + 5 * DAY);
    expect(await loadCatchUp(ctx.db, NOW, tree)).toBeNull();
    expect((await loadStudyCards(ctx.db, deckIds, null, NOW)).queue.filter((c) => c.state === 0)).toHaveLength(2);
  });
});

describe('Block 9, Punkt 33: CSV-Export', () => {
  it('Felder mit Trennzeichen, Anfuehrungszeichen oder Umbruch in Anfuehrungszeichen', () => {
    expect(csvField('a')).toBe('a');
    expect(csvField('a;b')).toBe('"a;b"');
    expect(csvField('er sagt "ja"')).toBe('"er sagt ""ja"""');
    expect(csvField('a\nb')).toBe('"a\nb"');
    expect(csvField(null)).toBe('');
    expect(csvField(3)).toBe('3');
  });

  it('Karten mit Deckpfad und Feldern, Historie mit je einer Zeile pro Antwort', async () => {
    const { ctx, book } = await setup();
    const [id] = await addCards(ctx, book, 1, 'Frage; mit Semikolon');
    const card = (await loadStudyCards(ctx.db, [book], book, NOW)).queue[0]!;
    await answerCard(ctx.db, {
      card,
      rating: 3,
      now: NOW,
      durationMs: 2500,
      config: schedulerConfigOf(DEFAULT_CONFIG, false),
      newId: ctx.newId,
      organizationId: ctx.organizationId,
    });

    const cards = (await cardsCsv(ctx.db)).replace(/^﻿/, '').split('\r\n');
    const header = cards[0]!.split(';');
    expect(header.slice(0, 5)).toEqual(['card_id', 'note_id', 'deck', 'note_type', 'template']);
    expect(header).toEqual(expect.arrayContaining(['question', 'answer', 'state', 'due', 'reps', 'lapses']));
    expect(cards[1]).toContain(id!);
    expect(cards[1]).toContain('Beruf und IT > SAP > SAP TM');
    expect(cards[1]).toContain('"Frage; mit Semikolon 0"');
    expect(cards).toHaveLength(3); // header, one card, empty line after the last line break

    const history = (await historyCsv(ctx.db)).replace(/^﻿/, '').split('\r\n');
    expect(history[0]!.split(';')[0]).toBe('review_id');
    expect(history).toHaveLength(3);
    expect(history[1]).toContain(`;${id};`);
    expect(history[1]).toContain(';2500;');
  });
});

describe('Block 9, Punkt 16: Antworten von zwei Geraeten zaehlen', () => {
  it('zaehlt Lerneintraege, die neuer sind als der Kartenstand', async () => {
    const { ctx, book } = await setup();
    await addCards(ctx, book, 1, 'K');
    const card = (await loadStudyCards(ctx.db, [book], book, NOW)).queue[0]!;
    const answer = {
      card,
      rating: 3 as const,
      now: NOW,
      durationMs: 1000,
      config: schedulerConfigOf(DEFAULT_CONFIG, false),
      newId: ctx.newId,
      organizationId: ctx.organizationId,
    };
    await answerCard(ctx.db, answer);
    expect(await countAnswersNotInCards(ctx.db)).toBe(0);
    // the card row of the other device (answered earlier) wins the sync: this answer is no longer in it
    await ctx.db.runAsync('UPDATE cards SET last_review_at = ? WHERE id = ?', [NOW - 60_000, card.id]);
    expect(await countAnswersNotInCards(ctx.db)).toBe(1);
    // test answers do not count
    await ctx.db.runAsync('UPDATE review_logs SET is_test = 1', []);
    expect(await countAnswersNotInCards(ctx.db)).toBe(0);
  });
});

describe('Block 9, Punkt 8: Einfuehrung', () => {
  it('jede Seite hat Titel und Text in allen Sprachen', () => {
    expect(onboardingPages).toEqual(['desk', 'study', 'sync', 'start']);
    for (const language of [de, en, fa]) {
      const pages = language.onboarding.pages as Record<string, { title: string; text: string }>;
      for (const name of onboardingPages) {
        expect(pages[name]?.title).toBeTruthy();
        expect(pages[name]?.text).toBeTruthy();
      }
    }
  });
});
