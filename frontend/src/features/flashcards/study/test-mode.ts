// Testmodus: pruefen, was man gerade kann - OHNE die Termine zu veraendern.
//
// - Auswahl: Deck mit Unterdecks, optional nur gelernte Karten oder ein Kartei-Box-Fach, optional Niveau,
//   Richtung (wie die Karten / nur vorwaerts / nur rueckwaerts). Je Notiz hoechstens eine Karte,
//   zufaellige Reihenfolge, gewuenschte Anzahl.
// - Antwort: Eintrag in review_logs mit is_test = 1 und dem UNVERAENDERTEN Zustand der Karte.
//   Kartenauswahl beim Lernen, Tageslimits und Fortschrittsring zaehlen nur is_test = 0.
// - Rueckgaengig: solange der Eintrag noch nicht gesendet ist (wie beim Lernen).
// - "Nicht gewusste neu lernen": bewusst eine echte Antwort "Nochmal" (is_test = 0) - die Karten kommen
//   dann wie vergessene Karten bald wieder. Nur fuer schon gelernte Karten: eine neue Karte bliebe sonst als
//   "heute neu gelernt" auf dem Tageslimit (Entscheidung 17.12.2026, Punkt 2 a); sie kommt regulaer als neue.
// - Karten ungelesener Lektionen kommen nicht in den Test (study/lesson-lock.ts).
// - Artikel-Karten der Vokabeln (Vorlage ord 2) kommen nicht in den Test: sie fragen den Artikel ab, das macht das
//   Artikel-Spiel mit voller Bewertung (data/article-cards.ts).
// - Fehlerheft (Punkt 26): optional nur Karten mit einer Antwort "Nochmal"/"nicht gewusst" (rating 1, aus Lernen,
//   Test oder Spiel) seit Beginn des Lerntags bzw. der letzten 7 Lerntage.

import type { BoxFilter } from '../data/card-browser';
import { MATURE_DAYS } from '../data/stats';
import type { Level } from '../data/notes';
import type { LocalDb, SqlValue } from '../db/local-db-types';
import { ARTICLE_TEMPLATE_ORD, SYSTEM_NOTE_TYPE_IDS } from '../db/system-note-types';
import { writeTransaction } from '../db/transactions';
import { saveRows } from '../sync/local-write';
import { getDeckTreeIds } from '../data/decks';
import type { DataContext } from '../data/context';
import { unlockedCardSql } from './lesson-lock';
import { startOfStudyDay } from './study-day';
import { DEFAULT_CONFIG, loadStudyCardById, type DeckConfig, type StudyCard } from './queue';
import { answerCard, schedulerConfigOf } from './review';

export type TestScope = 'all' | 'learned' | BoxFilter;
export type TestDirection = 'cards' | 'forward' | 'reverse';
/** Fehlerheft: all cards, or only cards answered wrong today / in the last 7 study days. */
export type MistakeWindow = 'all' | 'today' | 'week';
export const MISTAKE_WINDOWS: MistakeWindow[] = ['all', 'today', 'week'];

export type TestOptions = {
  deckId: string;
  /** null = alle passenden */
  count: number | null;
  scope: TestScope;
  level: Level | null;
  direction: TestDirection;
  /** Missing = all */
  mistakes?: MistakeWindow;
};

/** Start of the window: today = start of the study day, week = start of the study day 6 days earlier. */
export function mistakesSince(window: MistakeWindow, now: number): number | null {
  if (window === 'all') return null;
  const start = new Date(startOfStudyDay(now));
  if (window === 'week') start.setDate(start.getDate() - 6);
  return start.getTime();
}

export type TestCard = { id: string; note_id: string; template_ord: number };

export const SCOPE_CONDITIONS: Record<TestScope, string | null> = {
  all: null,
  learned: 'c.state <> 0',
  new: 'c.state = 0',
  learning: 'c.state IN (1, 3)',
  young: `c.state = 2 AND c.scheduled_days < ${MATURE_DAYS}`,
  mature: `c.state = 2 AND c.scheduled_days >= ${MATURE_DAYS}`,
};

/** Mischen (Fisher-Yates); random austauschbar fuer Tests. */
export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export async function pickTestCards(
  db: LocalDb,
  options: TestOptions,
  random: () => number = Math.random,
  now: number = Date.now(),
): Promise<TestCard[]> {
  const deckIds = await getDeckTreeIds(db, options.deckId);
  if (deckIds.length === 0) return [];
  const parts = [
    'c.deleted_at IS NULL',
    'c.suspended = 0',
    'n.deleted_at IS NULL',
    `c.deck_id IN (${deckIds.map(() => '?').join(', ')})`,
    unlockedCardSql('c'),
    'NOT (n.note_type_id = ? AND c.template_ord = ?)',
  ];
  const params: SqlValue[] = [...deckIds, SYSTEM_NOTE_TYPE_IDS.vocabulary, ARTICLE_TEMPLATE_ORD];
  const scope = SCOPE_CONDITIONS[options.scope];
  if (scope) parts.push(scope);
  if (options.level) {
    parts.push('n.level = ?');
    params.push(options.level);
  }
  const since = mistakesSince(options.mistakes ?? 'all', now);
  if (since !== null) {
    parts.push('EXISTS (SELECT 1 FROM review_logs r WHERE r.card_id = c.id AND r.rating = 1 AND r.reviewed_at >= ?)');
    params.push(since);
  }
  if (options.direction === 'forward') parts.push('c.template_ord = 0');
  if (options.direction === 'reverse') parts.push('c.template_ord = 1');

  const rows = await db.getAllAsync<TestCard>(
    `SELECT c.id, c.note_id, c.template_ord FROM cards c JOIN notes n ON n.id = c.note_id
     WHERE ${parts.join(' AND ')}`,
    params,
  );
  // je Notiz hoechstens eine Karte (zufaellig welche), dann mischen und kuerzen
  const byNote = new Map<string, TestCard>();
  for (const card of shuffle(rows, random)) if (!byNote.has(card.note_id)) byNote.set(card.note_id, card);
  const picked = shuffle([...byNote.values()], random);
  return options.count === null ? picked : picked.slice(0, options.count);
}

export type TestAnswer = { logId: string; cardId: string; known: boolean };

/**
 * Testantwort speichern: nur ein Eintrag in review_logs (is_test = 1), Karte unveraendert.
 * source: 'test' (Testmodus) oder 'game:<id>' (Spiel), siehe review_logs.source.
 */
export async function recordTestAnswer(
  ctx: DataContext,
  cardId: string,
  known: boolean,
  durationMs: number,
  source: string = 'test',
): Promise<TestAnswer> {
  const card = await ctx.db.getFirstAsync<{
    state: number;
    due_at: number;
    last_review_at: number | null;
    stability: number;
    stability_fast: number;
    difficulty: number;
    scheduled_days: number;
    learning_step: number;
  }>(
    `SELECT state, due_at, last_review_at, stability, stability_fast, difficulty, scheduled_days, learning_step
     FROM cards WHERE id = ?`,
    [cardId],
  );
  if (!card) throw new Error('card not found');
  const now = ctx.now();
  const logId = ctx.newId();
  await saveRows(
    ctx.db,
    [
      {
        table: 'review_logs',
        row: {
          id: logId,
          organization_id: ctx.organizationId,
          card_id: cardId,
          rating: known ? 3 : 1,
          ...card,
          reviewed_at: now,
          duration_ms: Math.max(0, Math.min(Math.round(durationMs), 86_400_000)),
          is_test: 1,
          source,
          created_at: null,
        },
      },
    ],
    now,
  );
  return { logId, cardId, known };
}

/** true = rueckgaengig gemacht; false = schon gesendet. */
export async function undoTestAnswer(db: LocalDb, answer: TestAnswer): Promise<boolean> {
  return writeTransaction(db, async () => {
    const pending = await db.getFirstAsync<{ n: number }>(
      "SELECT count(*) AS n FROM sync_outbox WHERE table_name = 'review_logs' AND row_id = ?",
      [answer.logId],
    );
    if (!pending || pending.n === 0) return false;
    await db.runAsync("DELETE FROM sync_outbox WHERE table_name = 'review_logs' AND row_id = ?", [answer.logId]);
    await db.runAsync('DELETE FROM review_logs WHERE id = ? AND is_test = 1', [answer.logId]);
    return true;
  });
}

/**
 * "Nicht gewusste neu lernen": echte Antwort "Nochmal" je schon gelernter Karte (Lernoptionen ihres Buches
 * bzw. Decks). Neue Karten bleiben unveraendert. Liefert die Zahl der geaenderten Karten.
 */
export async function relearnCards(ctx: DataContext, cardIds: string[]): Promise<number> {
  const configs = new Map(
    (await ctx.db.getAllAsync<DeckConfig & { id: string }>('SELECT * FROM deck_configs', [])).map((c) => [c.id, c]),
  );
  let count = 0;
  for (const cardId of cardIds) {
    const card: StudyCard | null = await loadStudyCardById(ctx.db, cardId);
    if (!card || card.state === 0) continue;
    const config = (card.config_id && configs.get(card.config_id)) || null;
    await answerCard(ctx.db, {
      card,
      rating: 1,
      now: ctx.now(),
      durationMs: 0,
      config: schedulerConfigOf(config ?? DEFAULT_CONFIG),
      newId: ctx.newId,
      organizationId: ctx.organizationId,
    });
    count++;
  }
  return count;
}
