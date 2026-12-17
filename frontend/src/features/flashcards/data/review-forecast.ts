// Expected reviews when changing "neue pro Tag" in the book settings (improvement 32, 17.12.2026).
//
// Window: the next 7 study days, today included (like the forecast of the statistics, data/statistics.ts).
//   - existing: cards of the book in learning or review that are due in the window (today includes overdue ones);
//     without the daily review limit.
//   - from new cards: each day of the window brings min(new per day, waiting new cards left) new cards (waiting as
//     in the Lernpensum: without paused parts, unread lessons and cards outside the level filter). Each new card is
//     run through ts-fsrs with the book's learning options, answering "Gut" every time; every answer after the
//     first one inside the window counts (learning steps included). Without fuzz, so the number is repeatable.
//   Not included: the device-wide limit of new cards (data/new-total-limit.ts), "Nochmal"/"Schwer" answers.

import type { LocalDb } from '../db/local-db-types';
import { schedulerConfigOf } from '../study/review';
import { DEFAULT_CONFIG } from '../study/queue';
import { schedule, type CardState } from '../study/scheduler';
import { startOfNextStudyDay, startOfStudyDay } from '../study/study-day';
import { getDeckTreeIds } from './decks';
import { getPensum } from './pensum';

export const FORECAST_WINDOW_DAYS = 7;

/** Answers of one new card per introduction day (index 0 = today) inside the window. */
export type NewCardLoad = number[];

export type ReviewForecastBase = {
  existing: number;
  /** new cards that are still waiting in the book */
  waitingNew: number;
  perNewCard: NewCardLoad;
};

/** End of the window: start of the 8th study day from today. */
function windowEnd(now: number): number {
  let end = startOfStudyDay(now);
  for (let i = 0; i < FORECAST_WINDOW_DAYS; i++) end = startOfNextStudyDay(end);
  return end;
}

const NEW_CARD: CardState = {
  state: 0,
  due_at: 0,
  last_review_at: null,
  stability: 0,
  stability_fast: 0,
  difficulty: 0,
  scheduled_days: 0,
  learning_step: 0,
  reps: 0,
  lapses: 0,
};

/**
 * Answers after the first one inside the window for a new card first answered on each day of the window
 * (same time of day as now), answering "Gut" every time.
 */
export async function simulateNewCardLoad(
  options: { retentionPercent: number; learningSteps: string[]; relearningSteps: string[] },
  now: number,
): Promise<NewCardLoad> {
  const config = schedulerConfigOf(
    {
      ...DEFAULT_CONFIG,
      desired_retention: options.retentionPercent / 100,
      learning_steps: JSON.stringify(options.learningSteps),
      relearning_steps: JSON.stringify(options.relearningSteps),
    },
    false,
  );
  const end = windowEnd(now);
  const load: NewCardLoad = [];
  for (let day = 0; day < FORECAST_WINDOW_DAYS; day++) {
    let at = now + day * 86_400_000;
    let card = (await schedule(config, 'forecast', { ...NEW_CARD, due_at: at }, 3, at)).card;
    let answers = 0;
    // a card answered "Gut" moves forward with every answer; the guard only protects against a stuck schedule
    for (let guard = 0; guard < 100 && card.due_at < end; guard++) {
      at = Math.max(card.due_at, at);
      card = (await schedule(config, 'forecast', card, 3, at)).card;
      answers++;
    }
    load.push(answers);
  }
  return load;
}

/** Answers caused by new cards: day by day min(new per day, waiting left) cards, each with its day's load. */
export function answersFromNewCards(base: Pick<ReviewForecastBase, 'waitingNew' | 'perNewCard'>, newPerDay: number) {
  let waiting = base.waitingNew;
  let cards = 0;
  let answers = 0;
  for (const perCard of base.perNewCard) {
    const today = Math.max(0, Math.min(newPerDay, waiting));
    waiting -= today;
    cards += today;
    answers += today * perCard;
  }
  return { cards, answers };
}

/** Existing due cards and waiting new cards of a book, plus the load of one new card per day. */
export async function getReviewForecastBase(
  db: LocalDb,
  bookId: string,
  options: { retentionPercent: number; learningSteps: string[]; relearningSteps: string[] },
  now: number,
): Promise<ReviewForecastBase> {
  const deckIds = await getDeckTreeIds(db, bookId);
  const marks = deckIds.map(() => '?').join(', ') || 'NULL';
  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT count(*) AS count FROM cards
     WHERE deleted_at IS NULL AND suspended = 0 AND state IN (1, 2, 3) AND due_at < ? AND deck_id IN (${marks})`,
    [windowEnd(now), ...deckIds],
  );
  const pensum = await getPensum(db, bookId);
  return {
    existing: row?.count ?? 0,
    waitingNew: pensum[0]?.waitingNew ?? 0,
    perNewCard: await simulateNewCardLoad(options, now),
  };
}
