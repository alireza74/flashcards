/**
 * @jest-environment node
 */
// Block 5 (17.12.2026): start of a pause (paused_at), count since the pause, review order, hint below target,
// forecast of answers from new cards.

import { SYSTEM_NOTE_TYPE_IDS } from '../db/system-note-types';
import { sortReviews } from '../study/queue';
import { startOfStudyDay } from '../study/study-day';
import { createMigratedTestDb, type TestDb } from '../test-helpers/node-local-db';
import { createArea } from './areas';
import type { DataContext } from './context';
import { getDeck, listChildDecks, setBookState, setDeckFlag } from './decks';
import { createNote } from './notes';
import { answersFromNewCards, simulateNewCardLoad } from './review-forecast';
import { isBelowTarget } from './statistics';
import { countDueSincePause } from './stats';

const NOW = new Date(2026, 11, 17, 12, 0, 0).getTime();
const DAY = 86_400_000;

async function setup() {
  let counter = 0;
  let now = NOW;
  const ctx: DataContext & { db: TestDb } = {
    db: await createMigratedTestDb(),
    organizationId: 'org-1',
    newId: () => `id-${String(++counter).padStart(5, '0')}`,
    now: () => now,
  };
  const rootId = await createArea(ctx, {
    kind: 'language',
    name: 'Deutsch',
    lang: 'de',
    subdeckNames: { vocabulary: 'Vokabeln' },
    defaultConfigName: 'Standard',
  });
  const vocabularyId = (await listChildDecks(ctx.db, rootId)).find((d) => d.kind === 'vocabulary')!.id;
  return { ctx, rootId, vocabularyId, setNow: (value: number) => (now = value) };
}

async function reviewCard(ctx: DataContext, deckId: string, word: string, dueAt: number) {
  const noteId = await createNote(ctx, {
    deckId,
    noteTypeId: SYSTEM_NOTE_TYPE_IDS.basic,
    fields: { front: word, back: '-' },
    level: null,
    lang: 'de',
  });
  await ctx.db.runAsync('UPDATE cards SET state = 2, due_at = ? WHERE note_id = ?', [dueAt, noteId]);
}

describe('paused_at', () => {
  it('pausing sets the start, staying paused keeps it, resuming clears it', async () => {
    const { ctx, rootId, setNow } = await setup();
    await setBookState(ctx, rootId, 'paused');
    expect((await getDeck(ctx.db, rootId))!.paused_at).toBe(NOW);

    setNow(NOW + DAY);
    await setBookState(ctx, rootId, 'paused'); // no change
    expect((await getDeck(ctx.db, rootId))!.paused_at).toBe(NOW);

    await setBookState(ctx, rootId, 'learning');
    expect((await getDeck(ctx.db, rootId))!.paused_at).toBeNull();
  });

  it('chapter pause (is_open) sets and clears it too', async () => {
    const { ctx, vocabularyId } = await setup();
    await setDeckFlag(ctx, vocabularyId, 'is_open', false);
    expect((await getDeck(ctx.db, vocabularyId))!.paused_at).toBe(NOW);
    await setDeckFlag(ctx, vocabularyId, 'is_open', true);
    expect((await getDeck(ctx.db, vocabularyId))!.paused_at).toBeNull();
  });

  it('counts only cards that became due after the pause started', async () => {
    const { ctx, rootId, vocabularyId } = await setup();
    await reviewCard(ctx, vocabularyId, 'vorher', NOW - 3 * DAY);
    await reviewCard(ctx, vocabularyId, 'waehrend', NOW - DAY);
    await reviewCard(ctx, vocabularyId, 'spaeter', NOW + DAY);
    expect(await countDueSincePause(ctx.db, rootId, NOW - 2 * DAY, NOW)).toBe(1);
  });
});

describe('sortReviews', () => {
  it('older study days first, within a day a fixed mix', () => {
    const today = startOfStudyDay(NOW);
    const yesterday = today - DAY;
    const cards = [
      { id: 'a', due_at: today + 1000 },
      { id: 'b', due_at: yesterday + 5000 },
      { id: 'c', due_at: today + 2000 },
      { id: 'd', due_at: today + 3000 },
    ];
    const sorted = sortReviews(cards, today);
    expect(sorted[0].id).toBe('b');
    expect(sorted.slice(1).map((c) => c.id).sort()).toEqual(['a', 'c', 'd']);
    // same day -> same order
    expect(sortReviews([...cards].reverse(), today).map((c) => c.id)).toEqual(sorted.map((c) => c.id));
  });
});

describe('isBelowTarget', () => {
  it('needs 30 reviews and at least 10 points below the target', () => {
    expect(isBelowTarget({ ratio: 0.8, reviews: 30, target: 0.9 })).toBe(true);
    expect(isBelowTarget({ ratio: 0.81, reviews: 30, target: 0.9 })).toBe(false);
    expect(isBelowTarget({ ratio: 0.5, reviews: 29, target: 0.9 })).toBe(false);
    expect(isBelowTarget({ ratio: null, reviews: 0, target: 0.9 })).toBe(false);
  });
});

describe('review forecast', () => {
  it('new cards per day until the waiting ones run out', () => {
    const base = { waitingNew: 25, perNewCard: [5, 4, 4, 3, 2, 1, 1] };
    // 10 + 10 + 5 cards on days 0, 1, 2
    expect(answersFromNewCards(base, 10)).toEqual({ cards: 25, answers: 10 * 5 + 10 * 4 + 5 * 4 });
    expect(answersFromNewCards(base, 0)).toEqual({ cards: 0, answers: 0 });
  });

  it('a card introduced earlier causes at least as many answers in the window', async () => {
    const load = await simulateNewCardLoad(
      { retentionPercent: 90, learningSteps: ['1m', '10m'], relearningSteps: ['10m'] },
      NOW,
    );
    expect(load).toHaveLength(7);
    // at least the 10m step after the first answer; with the default weights the card then graduates to about
    // 10 days (outside the window), so each day shows 1
    expect(load[0]).toBeGreaterThanOrEqual(1);
    for (let i = 1; i < load.length; i++) expect(load[i]).toBeLessThanOrEqual(load[i - 1]);
  });
});
