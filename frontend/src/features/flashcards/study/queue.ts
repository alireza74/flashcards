// Welche Karten kommen in eine Lernsitzung, und in welcher Reihenfolge?
//
// loadStudyCards (Datenbank):
//   - Lernkarten (Lernen / Neu lernen) mit Termin bis "jetzt + 20 min"
//   - Wiederholungen mit Termin bis Ende des Lerntags (4 Uhr; aeltere Lerntage zuerst, je Tag gemischt:
//     sortReviews) und neue Karten (Reihenfolge je Buch: der Reihe
//     nach oder gemischt, Niveau-Filter des Buches), jeweils begrenzt durch die Tageslimits
//   - nur Decks, die nach den Bibliotheksregeln mitlernen (Schreibtisch, aufgeschlagen: study/library-scope.ts)
//   - Gegenrichtung: hatte eine andere Karte derselben Notiz heute schon eine Antwort, bleibt diese
//     Karte (neu oder Wiederholung) bis morgen liegen; je Notiz hoechstens eine neue/Wiederholungskarte
//   - Karten ungelesener Lektionen bleiben draussen (study/lesson-lock.ts)
//   - optional nur die Karten einer Lektion (Knopf "Karten lernen" auf dem Lesebildschirm)
//
// Tageslimits (neu pro Tag, Wiederholungen pro Tag):
//   - In einem Buch begrenzt nur das Buch (Buch-Einstellungen), egal ob vom Kapitel oder Regal aus gelernt.
//   - Ausserhalb eines Buches (alte Bereiche) gilt je Deck:
//   - Ein Deck begrenzt sich selbst und alle seine Unterdecks zusammen ("Vokabeln" 20 = alle Lektionen zusammen).
//   - Ausnahme oberstes Deck (Bereich, z. B. "Spanisch"): begrenzt nur Karten, die direkt in ihm liegen.
//     Ein Bereich hat so kein Gesamtlimit - die Summe ergibt sich aus seinen Decks (20 + 10 + 5 = 35).
//   - Eine Karte kommt nur, wenn ALLE Decks, die sie begrenzen, noch Platz haben.
//   - Heute schon gelernte Karten zaehlen mit, egal von wo aus gelernt wurde.
//   - Optional ein Gesamtlimit neuer Karten ueber alle Decks (Lerneinstellungen, abgeglichen:
//     data/study-settings.ts); heute schon gelernte neue Karten aller Decks zaehlen mit.
//
// Catch-up mode (improvement 30, study_settings.catch_up_until; CatchUp below): while overdue reviews (due before
// today) exist, no new cards; reviews due today come first and as usual; of the overdue ones only today's share
// of the backlog (backlog at the start of the day / remaining days), oldest study day first.
//
// Lernoptionen fuer Termine und Antwortknoepfe: in einem Buch die des Buches (Buch-Einstellungen), auch fuer
// Karten in Kapiteln und Abschnitten mit eigener config_id; ausserhalb eines Buches die des Decks
// (effectiveConfigId). StudyCard.config_id enthaelt schon diese Lernoptionen.
//
// StudySession (ohne Datenbank, testbar): liefert die naechste Karte und nimmt Antworten entgegen.

import type { LocalDb } from '../db/local-db-types';
import { unlockedCardSql } from './lesson-lock';
import {
  activeDeckIds,
  alternateByBook,
  bookOf,
  DECK_NODE_COLUMNS,
  deckTree,
  levelFilterSql,
  limitingDecks,
  parseLevelFilter,
  sortNewCards,
  type DeckNode,
  type DeckTree,
  type DeskOrder,
  type NewCardOrder,
} from './library-scope';
import type { CardState } from './scheduler';
import { startOfNextStudyDay, startOfStudyDay } from './study-day';

export const LEARN_AHEAD_MS = 20 * 60 * 1000;

export type StudyCard = CardState & {
  id: string;
  note_id: string;
  template_ord: number;
  deck_id: string;
  /** Lernoptionen, die fuer die Karte gelten (effectiveConfigId), nicht unbedingt die ihres Decks */
  config_id: string | null;
};

export type DeckConfig = {
  desired_retention: number;
  learning_steps: string;
  relearning_steps: string;
  new_per_day: number;
  reviews_per_day: number;
  answer_buttons: number;
  maximum_interval: number;
};

export type StudyLoad = {
  learning: StudyCard[];
  queue: StudyCard[];
  /** Lernoptionen des Startdecks (Rueckfall, wenn eine Karte keine eigenen hat) */
  config: DeckConfig;
  /** Lernoptionen je config_id - fuer die Termine gelten die des Decks der Karte */
  configs: Record<string, DeckConfig>;
};

const CARD_COLUMNS = `c.id, c.note_id, c.template_ord, c.deck_id, c.state, c.due_at, c.last_review_at, c.stability,
  c.stability_fast, c.difficulty, c.scheduled_days, c.learning_step, c.reps, c.lapses, d.config_id`;

export const DEFAULT_CONFIG: DeckConfig = {
  desired_retention: 0.9,
  learning_steps: '["1m","10m"]',
  relearning_steps: '["10m"]',
  new_per_day: 20,
  reviews_per_day: 200,
  answer_buttons: 2,
  maximum_interval: 36500,
};

function inList(ids: string[]): string {
  return ids.map(() => '?').join(', ');
}

/** Lernoptionen, die fuer ein Deck gelten: in einem Buch die des Buches, sonst die eigenen. */
export function effectiveConfigId(deckId: string, tree: DeckTree): string | null {
  const book = bookOf(deckId, tree);
  return (book !== null ? tree.get(book)?.config_id : null) ?? tree.get(deckId)?.config_id ?? null;
}

function applyEffectiveConfig<T extends StudyCard>(cards: T[], tree: DeckTree): T[] {
  for (const card of cards) card.config_id = effectiveConfigId(card.deck_id, tree);
  return cards;
}

/** Lernoptionen fuer die Sitzung: die des Startdecks (bzw. seines Buches), sonst die ersten der Organisation. */
function configOf(rows: ConfigRow[], deckId: string | null, tree: DeckTree): DeckConfig {
  const configId = deckId ? effectiveConfigId(deckId, tree) : null;
  const own = configId ? rows.find((row) => row.id === configId) : undefined;
  if (own) return own;
  // first of the organization (oldest), as before with ORDER BY created_at LIMIT 1
  let first: ConfigRow | undefined;
  for (const row of rows) if (!first || row.created_at < first.created_at) first = row;
  return first ?? DEFAULT_CONFIG;
}

/** Eine Karte mit allem, was Termine und Sitzung brauchen (z. B. fuer den Testmodus). */
export async function loadStudyCardById(
  db: LocalDb,
  cardId: string,
  tree?: DeckTree,
): Promise<StudyCard | null> {
  const card = await db.getFirstAsync<StudyCard>(
    `SELECT ${CARD_COLUMNS} FROM cards c JOIN decks d ON d.id = c.deck_id WHERE c.id = ? AND c.deleted_at IS NULL`,
    [cardId],
  );
  if (!card) return null;
  card.config_id = effectiveConfigId(card.deck_id, tree ?? (await loadDeckTree(db)));
  return card;
}

/** Mischt neue Karten gleichmaessig zwischen die Wiederholungen. */
export function interleave(reviews: StudyCard[], fresh: StudyCard[]): StudyCard[] {
  if (fresh.length === 0) return [...reviews];
  if (reviews.length === 0) return [...fresh];
  const result: StudyCard[] = [];
  const step = (reviews.length + fresh.length) / fresh.length;
  let nextFreshAt = step / 2;
  let r = 0;
  let f = 0;
  for (let i = 0; r < reviews.length || f < fresh.length; i++) {
    if (f < fresh.length && (i >= nextFreshAt || r >= reviews.length)) {
      result.push(fresh[f++]);
      nextFreshAt += step;
    } else {
      result.push(reviews[r++]);
    }
  }
  return result;
}

export { limitingDecks };

type LimitCounter = {
  take(deckId: string): boolean;
  /** noch freier Platz fuer Karten dieses Decks (kleinster Wert der begrenzenden Decks) */
  room(deckId: string): number;
};

/** Zaehler: Platz je begrenzendem Deck = Limit minus heute schon gelernt (ueber alle Unterdecks). */
function limitCounter(
  tree: DeckTree,
  limitOf: (deckId: string) => number,
  usedByDeck: Map<string, number>,
): LimitCounter {
  const used = new Map<string, number>();
  for (const [deckId, count] of usedByDeck)
    for (const limiting of limitingDecks(deckId, tree)) used.set(limiting, (used.get(limiting) ?? 0) + count);
  const left = new Map<string, number>();
  const leftOf = (id: string) => {
    if (!left.has(id)) left.set(id, Math.max(0, limitOf(id) - (used.get(id) ?? 0)));
    return left.get(id)!;
  };
  return {
    room(deckId) {
      const chain = limitingDecks(deckId, tree);
      return chain.length === 0 ? 0 : Math.min(...chain.map(leftOf));
    },
    take(deckId) {
      const chain = limitingDecks(deckId, tree);
      if (chain.length === 0 || chain.some((id) => leftOf(id) <= 0)) return false;
      for (const id of chain) left.set(id, leftOf(id) - 1);
      return true;
    },
  };
}

/** Gesamtlimit neuer Karten (0 = keins) zusaetzlich zu den Limits je Deck. */
function withTotalLimit(limit: LimitCounter, total: number, usedToday: number): LimitCounter {
  if (total <= 0) return limit;
  let left = Math.max(0, total - usedToday);
  return {
    room(deckId) {
      return Math.min(left, limit.room(deckId));
    },
    take(deckId) {
      if (left <= 0 || !limit.take(deckId)) return false;
      left--;
      return true;
    },
  };
}

export type StudyFilter = {
  /** nur Karten der Notizen dieser Lektion */
  lessonId?: string;
  /** neue Karten mehrerer Buecher: Buch fuer Buch (Standard) oder abwechselnd je eine Karte */
  deskOrder?: DeskOrder;
  /**
   * Gesamtlimit neuer Karten pro Tag ueber alle Decks; fehlt oder 0 = keins. Die Bildschirme lesen die
   * Einstellung des Geraets (data/new-total-limit.ts) und geben sie hier mit.
   */
  newTotalLimit?: number;
};

/** All decks of the organization (not deleted) as a tree for the library rules. */
export async function loadDeckTree(db: LocalDb): Promise<DeckTree> {
  return deckTree(
    await db.getAllAsync<DeckNode>(`SELECT ${DECK_NODE_COLUMNS} FROM decks WHERE deleted_at IS NULL`, []),
  );
}

type ConfigRow = DeckConfig & {
  id: string;
  created_at: number;
  new_card_order: NewCardOrder | null;
  level_filter: string | null;
};
type AnsweredRow = { note_id: string; card_id: string };
type UsedRow = { deck_id: string; reviews: number; fresh: number };
type NewCandidate = StudyCard & { created_at: number };

/**
 * Everything loadStudyCards reads that does not depend on the requested decks (improvement 15). The desk and the
 * book page count many decks at one moment: they load this once (loadStudySnapshot) and pass it to every count
 * instead of reading deck tree, learning options and today's history again for each deck. Valid only for the
 * `now` it was loaded with and as long as nothing is written in between (one query function run).
 */
export type StudySnapshot = {
  now: number;
  tree: DeckTree;
  configRows: ConfigRow[];
  /** notes with a card answered today (for the sibling rule) */
  answeredToday: AnsweredRow[];
  /** learned today per deck (daily limits) */
  usedRows: UsedRow[];
  /** new-card candidates per deck (without lesson filter): rows of the largest limit read so far */
  newCards: Map<string, { limit: number; rows: NewCandidate[] }>;
  /** catch-up mode with overdue reviews left; null = off, ended or nothing overdue */
  catchUp: CatchUp | null;
};

/**
 * Catch-up mode (improvement 30): the backlog of overdue reviews is spread over the days until `until`.
 * Today's share = ceil((overdue now + overdue answered today) / remaining study days); the backlog at the start of
 * the day is rebuilt from today's answers, so the share stays the same during the day.
 */
export type CatchUp = {
  /** end of the mode (start of a study day) */
  until: number;
  /** overdue reviews now (due before today) in decks that take part in "everything" */
  overdue: number;
  /** overdue reviews answered today (review_logs.due_at = due before the answer) */
  doneToday: number;
  /** today's share of the backlog */
  quota: number;
  /** overdue reviews still allowed today */
  left: number;
};

const DAY_MS = 86_400_000;

/** Study days left until the end of the mode, today included (at least 1). */
export function catchUpDaysLeft(until: number, now: number): number {
  return Math.max(1, Math.round((until - startOfStudyDay(now)) / DAY_MS));
}

/** Overdue reviews (due before today) in decks that take part in "everything" (desk, not paused). */
export async function countOverdueReviews(db: LocalDb, now: number, tree: DeckTree): Promise<number> {
  const deckIds = activeDeckIds([...tree.keys()], null, tree);
  if (deckIds.length === 0) return 0;
  const row = await db.getFirstAsync<{ n: number }>(
    `SELECT count(*) AS n FROM cards c
     WHERE c.deleted_at IS NULL AND c.suspended = 0 AND c.state = 2 AND c.due_at < ?
       AND c.deck_id IN (${inList(deckIds)}) AND ${unlockedCardSql('c')}`,
    [startOfStudyDay(now), ...deckIds],
  );
  return row?.n ?? 0;
}

/** Catch-up state for `now`; null = mode off or ended, or nothing overdue. */
export async function loadCatchUp(db: LocalDb, now: number, tree: DeckTree): Promise<CatchUp | null> {
  const setting = await db.getFirstAsync<{ catch_up_until: number | null }>(
    'SELECT catch_up_until FROM study_settings WHERE deleted_at IS NULL ORDER BY updated_at DESC LIMIT 1',
    [],
  );
  const until = setting?.catch_up_until ?? null;
  const dayStart = startOfStudyDay(now);
  if (until === null || until <= dayStart) return null;
  const overdue = await countOverdueReviews(db, now, tree);
  if (overdue === 0) return null;
  const done = await db.getFirstAsync<{ n: number }>(
    `SELECT count(DISTINCT card_id) AS n FROM review_logs
     WHERE is_test = 0 AND state = 2 AND reviewed_at >= ? AND due_at < ?`,
    [dayStart, dayStart],
  );
  const doneToday = done?.n ?? 0;
  const quota = Math.ceil((overdue + doneToday) / catchUpDaysLeft(until, now));
  return { until, overdue, doneToday, quota, left: Math.max(0, quota - doneToday) };
}

export async function loadStudySnapshot(db: LocalDb, now: number): Promise<StudySnapshot> {
  const dayStart = startOfStudyDay(now);
  const tree = await loadDeckTree(db);
  return {
    now,
    tree,
    configRows: await db.getAllAsync<ConfigRow>('SELECT * FROM deck_configs WHERE deleted_at IS NULL', []),
    // Notizen, von denen heute schon eine Karte beantwortet wurde (fuer die Gegenrichtung)
    answeredToday: await db.getAllAsync<AnsweredRow>(
      `SELECT DISTINCT c.note_id, r.card_id FROM review_logs r JOIN cards c ON c.id = r.card_id
       WHERE r.is_test = 0 AND r.reviewed_at >= ?`,
      [dayStart],
    ),
    // Heute schon gelernt, je Deck (in ALLEN Decks - Limits gelten unabhaengig vom Startdeck)
    usedRows: await db.getAllAsync<UsedRow>(
      `SELECT c.deck_id, coalesce(sum(r.state = 2), 0) AS reviews,
              count(DISTINCT CASE WHEN r.state = 0 THEN r.card_id END) AS fresh
       FROM review_logs r JOIN cards c ON c.id = r.card_id
       WHERE r.is_test = 0 AND r.reviewed_at >= ?
       GROUP BY c.deck_id`,
      [dayStart],
    ),
    newCards: new Map(),
    catchUp: await loadCatchUp(db, now, tree),
  };
}

/**
 * startDeckId: deck the session starts at (null = everything, also a shelf on the start page).
 * Decks that do not take part (desk, closed) are left out here.
 * snapshot: shared data of the same `now` (loadStudySnapshot); without it everything is read here.
 */
export async function loadStudyCards(
  db: LocalDb,
  requestedDeckIds: string[],
  startDeckId: string | null,
  now: number,
  filter: StudyFilter = {},
  snapshot?: StudySnapshot,
): Promise<StudyLoad> {
  if (snapshot && snapshot.now !== now) throw new Error('study snapshot of another moment');
  // Deckbaum fuer Bibliotheksregeln, Tageslimits und Lernoptionen je Buch
  const shared = snapshot ?? (await loadStudySnapshot(db, now));
  const { tree, configRows, answeredToday, usedRows } = shared;
  const config = configOf(configRows, startDeckId, tree);
  const configs: Record<string, DeckConfig> = Object.fromEntries(configRows.map((row) => [row.id, row]));
  const deckIds = activeDeckIds(requestedDeckIds, startDeckId, tree);
  if (deckIds.length === 0) return { learning: [], queue: [], config, configs };
  const decks = inList(deckIds);
  // Freigeschaltet (Lektion gelesen) und optional nur eine Lektion
  const lessonSql = filter.lessonId
    ? 'AND c.note_id IN (SELECT id FROM notes WHERE lesson_id = ? AND deleted_at IS NULL)'
    : '';
  const lessonParams = filter.lessonId ? [filter.lessonId] : [];
  const available = `AND ${unlockedCardSql('c')} ${lessonSql}`;
  const base = `FROM cards c JOIN decks d ON d.id = c.deck_id
    WHERE c.deleted_at IS NULL AND c.suspended = 0 AND c.deck_id IN (${decks}) ${available}`;

  const configRowOf = (deckId: string) => {
    const configId = tree.get(deckId)?.config_id;
    return configId ? configRows.find((row) => row.id === configId) : undefined;
  };
  const deckConfig = new Map([...tree.keys()].map((id) => [id, configRowOf(id) ?? DEFAULT_CONFIG]));
  // Buch-Einstellungen: Reihenfolge und Niveau-Filter neuer Karten
  const orderOfBook = (bookId: string): NewCardOrder =>
    configRowOf(bookId)?.new_card_order === 'mixed' ? 'mixed' : 'sequential';
  const levelsOfDeck = (deckId: string) => {
    const book = bookOf(deckId, tree);
    return book === null ? null : parseLevelFilter(configRowOf(book)?.level_filter);
  };

  const answeredCardIds = new Set(answeredToday.map((a) => a.card_id));
  const answeredNoteIds = new Set(answeredToday.map((a) => a.note_id));
  const isBuriedSibling = (card: StudyCard) => answeredNoteIds.has(card.note_id) && !answeredCardIds.has(card.id);

  const learning = applyEffectiveConfig(
    await db.getAllAsync<StudyCard>(
      `SELECT ${CARD_COLUMNS} ${base} AND c.state IN (1, 3) AND c.due_at <= ? ORDER BY c.due_at`,
      [...deckIds, ...lessonParams, now + LEARN_AHEAD_MS],
    ),
    tree,
  );

  const reviewLimit = limitCounter(
    tree,
    (id) => deckConfig.get(id)?.reviews_per_day ?? DEFAULT_CONFIG.reviews_per_day,
    new Map(usedRows.map((r) => [r.deck_id, r.reviews])),
  );
  const deckNewLimit = limitCounter(
    tree,
    (id) => deckConfig.get(id)?.new_per_day ?? DEFAULT_CONFIG.new_per_day,
    new Map(usedRows.map((r) => [r.deck_id, r.fresh])),
  );
  const newLimit = withTotalLimit(
    deckNewLimit,
    filter.newTotalLimit ?? 0,
    usedRows.reduce((sum, r) => sum + r.fresh, 0),
  );

  const usedNotes = new Set(learning.map((c) => c.note_id));
  const dayStart = startOfStudyDay(now);
  // catch-up mode: overdue reviews only up to today's share of the backlog
  const catchUp = shared.catchUp;
  let overdueLeft = catchUp ? catchUp.left : Number.POSITIVE_INFINITY;
  const isOverdue = (card: StudyCard) => card.due_at < dayStart;
  const pick = (cards: StudyCard[], limit: LimitCounter) => {
    const picked: StudyCard[] = [];
    for (const card of cards) {
      if (isBuriedSibling(card) || usedNotes.has(card.note_id)) continue;
      if (card.state === 2 && isOverdue(card) && overdueLeft <= 0) continue;
      if (!limit.take(card.deck_id)) continue;
      if (card.state === 2 && isOverdue(card)) overdueLeft--;
      usedNotes.add(card.note_id);
      picked.push(card);
    }
    return picked;
  };

  const reviewCandidates = sortReviews(
    applyEffectiveConfig(
      await db.getAllAsync<StudyCard>(
        `SELECT ${CARD_COLUMNS} ${base} AND c.state = 2 AND c.due_at < ? ORDER BY c.due_at`,
        [...deckIds, ...lessonParams, startOfNextStudyDay(now)],
      ),
      tree,
    ),
    dayStart,
  );
  // catch-up mode: today's reviews before the overdue ones, so the backlog does not grow
  const reviews = pick(
    catchUp
      ? [...reviewCandidates.filter((c) => !isOverdue(c)), ...reviewCandidates.filter(isOverdue)]
      : reviewCandidates,
    reviewLimit,
  );

  // Neue Karten: je Deck nur so viele laden, wie heute hoechstens drankommen koennen - nicht alle
  // (bei 6000 neuen Karten sonst bei jeder Zaehlung alle). Reserve: Gegenrichtung derselben Notiz
  // (je Notiz nur eine Karte) und heute schon beantwortete Notizen (bis morgen liegen gelassen).
  const readNewCards = async (deckId: string, limit: number): Promise<NewCandidate[]> => {
    const book = bookOf(deckId, tree);
    const order = book === null ? 'sequential' : orderOfBook(book);
    const levels = levelFilterSql('c', levelsOfDeck(deckId));
    return db.getAllAsync<NewCandidate>(
      `SELECT ${CARD_COLUMNS}, c.created_at FROM cards c JOIN decks d ON d.id = c.deck_id
       WHERE c.deleted_at IS NULL AND c.suspended = 0 AND c.deck_id = ? AND c.state = 0 ${available} ${levels.sql}
       ORDER BY ${order === 'mixed' ? 'c.id' : 'c.created_at, c.template_ord, c.id'} LIMIT ?`,
      [deckId, ...lessonParams, ...levels.params, limit],
    );
  };
  // Same deck, same moment, same order: a shorter limit is a prefix of a longer one, so the snapshot keeps the
  // longest read per deck (only without lesson filter, which changes the rows).
  const newCardsOf = async (deckId: string, limit: number): Promise<NewCandidate[]> => {
    if (!snapshot || filter.lessonId) return readNewCards(deckId, limit);
    const cached = snapshot.newCards.get(deckId);
    const complete = cached !== undefined && (cached.limit >= limit || cached.rows.length < cached.limit);
    if (!complete) {
      snapshot.newCards.set(deckId, { limit, rows: await readNewCards(deckId, limit) });
    }
    return snapshot.newCards.get(deckId)!.rows.slice(0, limit).map((row) => ({ ...row }));
  };
  const newCandidates: NewCandidate[] = [];
  // catch-up mode: no new cards while overdue reviews are left
  for (const deckId of catchUp ? [] : deckIds) {
    const room = newLimit.room(deckId);
    if (room <= 0) continue;
    const rows = await newCardsOf(deckId, room * 2 + answeredNoteIds.size + usedNotes.size);
    newCandidates.push(...applyEffectiveConfig(rows, tree));
  }
  // Reihenfolge ueber alle Decks: je Buch nach Gliederung (der Reihe nach) oder gemischt
  const picked = pick(sortNewCards(newCandidates, tree, orderOfBook), newLimit);
  const fresh = filter.deskOrder === 'alternate' ? alternateByBook(picked, tree) : picked;

  return { learning, queue: interleave(reviews, fresh), config, configs };
}

/**
 * Review order "due date, then random" (Anki default, manual "Review Sort Order"; improvement 18): older study
 * days first, within one study day mixed. The mix is fixed for the day (hash of card id and day), so counts and
 * the session pick the same cards under daily limits.
 */
export function sortReviews<T extends { id: string; due_at: number }>(cards: T[], today: number): T[] {
  const keyed = cards.map((card) => ({ card, day: startOfStudyDay(card.due_at), mix: dayHash(card.id, today) }));
  keyed.sort((a, b) => a.day - b.day || a.mix - b.mix || (a.card.id < b.card.id ? -1 : 1));
  return keyed.map((entry) => entry.card);
}

/** FNV-1a hash of card id and day (32 bit). */
function dayHash(id: string, day: number): number {
  let hash = 0x811c9dc5;
  for (const char of `${id}:${day}`) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}

/** Ablauf einer Sitzung im Speicher. */
export class StudySession {
  private learning: StudyCard[];
  private queue: StudyCard[];

  constructor(load: Pick<StudyLoad, 'learning' | 'queue'>) {
    this.learning = [...load.learning].sort((a, b) => a.due_at - b.due_at);
    this.queue = [...load.queue];
  }

  /** Karten, die in dieser Sitzung noch sicher drankommen (fuer die Fortschrittsleiste). */
  get remaining(): number {
    return this.learning.length + this.queue.length;
  }

  /**
   * Naechste Karte: faellige Lernkarte vor allem anderen; dann Wiederholungen/neue; ist nichts mehr da,
   * eine Lernkarte bis zu 20 Minuten frueher. null = fertig.
   */
  next(now: number): StudyCard | null {
    const firstLearning = this.learning[0];
    if (firstLearning && firstLearning.due_at <= now) return this.take(firstLearning);
    const queued = this.queue.shift();
    if (queued) return queued;
    if (firstLearning && firstLearning.due_at <= now + LEARN_AHEAD_MS) return this.take(firstLearning);
    return null;
  }

  /** Nach der Antwort: Lernkarte mit Termin noch in dieser Sitzung wieder einreihen. */
  answered(card: StudyCard, now: number): void {
    if ((card.state === 1 || card.state === 3) && card.due_at <= now + LEARN_AHEAD_MS) {
      this.learning.push(card);
      this.learning.sort((a, b) => a.due_at - b.due_at);
    }
  }

  /** Rueckgaengig: die Karte kommt als naechste wieder dran (eingereihte Wiederholung vorher entfernen). */
  undo(card: StudyCard): void {
    this.learning = this.learning.filter((c) => c.id !== card.id);
    this.queue.unshift(card);
  }

  /** Card put on the shelf (data/shelf.ts): it does not come back in this session. */
  remove(cardId: string): void {
    this.learning = this.learning.filter((c) => c.id !== cardId);
    this.queue = this.queue.filter((c) => c.id !== cardId);
  }

  private take(card: StudyCard): StudyCard {
    this.learning = this.learning.filter((c) => c !== card);
    return card;
  }
}
