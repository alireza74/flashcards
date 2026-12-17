// Zaehlungen fuer "Heute" und die Kartei-Box.
//
// Kartei-Box (aus FSRS-Zustand, state: 0 neu, 1 lernen, 2 wiederholen, 3 neu lernen):
//   Neu       state 0
//   Lernen    state 1 oder 3
//   Jung      state 2 und Abstand < 21 Tage
//   Gefestigt state 2 und Abstand >= 21 Tage   ("gelernt")

import type { LocalDb } from '../db/local-db-types';
import { activeDeckIds } from '../study/library-scope';
import { LEARN_AHEAD_MS, loadDeckTree, loadStudyCards, type StudySnapshot } from '../study/queue';
import { startOfNextStudyDay, startOfStudyDay } from '../study/study-day';
import { getDeckTreeIds } from './decks';

export const MATURE_DAYS = 21;

export type BoxCounts = {
  new: number;
  learning: number;
  young: number;
  mature: number;
  total: number;
};

export type DeckCounts = BoxCounts & {
  /** faellig: Lernkarten bis jetzt + 20 min, Wiederholungen bis Ende des Lerntags (wie die Lernsitzung) */
  due: number;
  /** neue Karten, die heute noch drankommen (begrenzt durch das Tageslimit) */
  newToday: number;
};

function inList(ids: string[]): string {
  return ids.map(() => '?').join(', ');
}

async function countsForDecks(
  db: LocalDb,
  deckIds: string[],
  now: number,
  startDeckId: string | null,
  newTotalLimit: number,
  snapshot?: StudySnapshot,
): Promise<DeckCounts> {
  const empty: DeckCounts = { new: 0, learning: 0, young: 0, mature: 0, total: 0, due: 0, newToday: 0 };
  if (deckIds.length === 0) return empty;

  const row = await db.getFirstAsync<BoxCounts>(
    `SELECT
       coalesce(sum(state = 0), 0) AS new,
       coalesce(sum(state IN (1, 3)), 0) AS learning,
       coalesce(sum(state = 2 AND scheduled_days < ${MATURE_DAYS}), 0) AS young,
       coalesce(sum(state = 2 AND scheduled_days >= ${MATURE_DAYS}), 0) AS mature,
       count(*) AS total
     FROM cards
     WHERE deleted_at IS NULL AND suspended = 0 AND deck_id IN (${inList(deckIds)})`,
    deckIds,
  );

  // Faellig und neu heute: dieselbe Auswahl wie die Lernsitzung (Tageslimits, Gegenrichtung bis morgen)
  const load = await loadStudyCards(db, deckIds, startDeckId, now, { newTotalLimit }, snapshot);
  const newToday = load.queue.filter((card) => card.state === 0).length;
  return { ...empty, ...row, due: load.learning.length + load.queue.length - newToday, newToday };
}

/**
 * Zaehlungen fuer ein Deck einschliesslich aller Unterdecks. newTotalLimit: Gesamtlimit neuer Karten
 * (data/new-total-limit.ts, 0 = keins), damit "neu heute" zur Lernsitzung passt.
 * snapshot: shared study data of the same `now` when many decks are counted at once (improvement 15);
 * deckIds: the deck tree ids when the caller already has them.
 */
export async function getDeckCounts(
  db: LocalDb,
  deckId: string,
  now: number,
  newTotalLimit = 0,
  snapshot?: StudySnapshot,
  deckIds?: string[],
): Promise<DeckCounts> {
  return countsForDecks(db, deckIds ?? (await getDeckTreeIds(db, deckId)), now, deckId, newTotalLimit, snapshot);
}

/** Zaehlungen ueber alle Decks (Startseite "Heute") or only the given decks (study mode of a shelf). */
export async function getTodayCounts(
  db: LocalDb,
  now: number,
  deckIds?: string[],
  newTotalLimit = 0,
  snapshot?: StudySnapshot,
): Promise<DeckCounts> {
  const ids =
    deckIds ??
    (await db.getAllAsync<{ id: string }>('SELECT id FROM decks WHERE deleted_at IS NULL', [])).map((r) => r.id);
  return countsForDecks(db, ids, now, null, newTotalLimit, snapshot);
}

export type TodayProgress = {
  /** heute schon beantwortete Karten (jede Karte einmal gezaehlt, ohne Testmodus) */
  done: number;
  /** jetzt noch offen: faellig + neue fuer heute (wie die Lernsitzung) */
  open: number;
  /** Lernkarten, die heute spaeter noch einmal kommen (nach dem 20-Minuten-Fenster) */
  comingBack: number;
  /** 0..1 fuer den Ring */
  ratio: number;
  /** nothing = heute nichts zu tun, open = noch offen, done = alles fuer heute geschafft */
  status: 'nothing' | 'open' | 'done';
};

/**
 * Fortschritt fuer den Ring: alle Decks (Startseite) oder nur die angegebenen (Bereich mit Unterdecks).
 * totals muss zu denselben Decks gehoeren (getTodayCounts bzw. getDeckCounts).
 * startDeckId: Startdeck wie bei den Zaehlungen (null = alles oder Regal) - "kommt noch einmal" zaehlt nur
 * Decks, die nach den Bibliotheksregeln mitlernen (Schreibtisch, aufgeschlagen).
 * snapshot: shared study data (only its deck tree is used here).
 */
export async function getTodayProgress(
  db: LocalDb,
  now: number,
  totals: DeckCounts,
  deckIds?: string[],
  startDeckId: string | null = null,
  snapshot?: StudySnapshot,
): Promise<TodayProgress> {
  const dayStart = startOfStudyDay(now);
  const deckFilter = deckIds ? `AND c.deck_id IN (${inList(deckIds) || 'NULL'})` : '';
  const doneRow = await db.getFirstAsync<{ n: number }>(
    `SELECT count(DISTINCT r.card_id) AS n FROM review_logs r JOIN cards c ON c.id = r.card_id
     WHERE r.is_test = 0 AND r.reviewed_at >= ? ${deckFilter}`,
    [dayStart, ...(deckIds ?? [])],
  );
  const tree = snapshot?.tree ?? (await loadDeckTree(db));
  const activeIds = activeDeckIds(deckIds ?? [...tree.keys()], startDeckId, tree);
  const laterRow = await db.getFirstAsync<{ n: number }>(
    `SELECT count(*) AS n FROM cards c JOIN decks d ON d.id = c.deck_id
     WHERE c.deleted_at IS NULL AND d.deleted_at IS NULL AND c.suspended = 0 AND c.state IN (1, 3)
       AND c.due_at > ? AND c.due_at < ? AND c.deck_id IN (${inList(activeIds) || 'NULL'})`,
    [now + LEARN_AHEAD_MS, startOfNextStudyDay(now), ...activeIds],
  );
  const done = doneRow?.n ?? 0;
  const open = totals.due + totals.newToday;
  const status = open > 0 ? 'open' : done > 0 ? 'done' : 'nothing';
  return {
    done,
    open,
    comingBack: laterRow?.n ?? 0,
    ratio: done + open === 0 ? 0 : done / (done + open),
    status,
  };
}

/**
 * "x overdue since the pause" (desk, improvement 18): cards of the deck tree in learning or review whose due date
 * lies between the start of the pause and now. Without daily limits: it says how much piled up, not what a
 * session would take today.
 */
export async function countDueSincePause(db: LocalDb, deckId: string, pausedAt: number, now: number): Promise<number> {
  const deckIds = await getDeckTreeIds(db, deckId);
  if (deckIds.length === 0) return 0;
  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT count(*) AS count FROM cards
     WHERE deleted_at IS NULL AND suspended = 0 AND state IN (1, 2, 3) AND due_at >= ? AND due_at <= ?
       AND deck_id IN (${inList(deckIds)})`,
    [pausedAt, now, ...deckIds],
  );
  return row?.count ?? 0;
}
