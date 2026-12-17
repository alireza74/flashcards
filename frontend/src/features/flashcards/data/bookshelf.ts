// Library user interface (docs/Karteikarten-Wissen.md section 4a, building block 4): desk on the start page,
// library levels, outline of a book with progress, bookmark "continue at ..." and book settings.
// Navigation (section 4b): book states (building block 3), outline as a path (building block 4).
// The study rules themselves live in study/library-scope.ts; this file only reads and sets fields.

import type { LocalDb } from '../db/local-db-types';
import { parseLevelFilter, type NewCardOrder } from '../study/library-scope';
import { DEFAULT_CONFIG } from '../study/queue';
import type { DataContext } from './context';
import { listAllDecks, type Deck } from './decks';
import { LEVELS } from './notes';
import { MAX_PER_DAY, setDeckConfig } from './pensum';

// ---------- desk ----------

export type DeskGroup = { shelf: Deck | null; books: Deck[] };

/** Groups books by their shelf (parent), in the order of the given decks (shelves first appearance). */
export function groupByShelf(books: Deck[], decks: Deck[]): DeskGroup[] {
  const byId = new Map(decks.map((deck) => [deck.id, deck]));
  const groups = new Map<string, DeskGroup>();
  for (const book of books) {
    const parent = book.parent_id === null ? undefined : byId.get(book.parent_id);
    const shelf = parent?.tier === 'shelf' ? parent : null;
    const key = shelf?.id ?? '';
    if (!groups.has(key)) groups.set(key, { shelf, books: [] });
    groups.get(key)!.books.push(book);
  }
  const shelfRank = (group: DeskGroup) => (group.shelf ? outlineKey(group.shelf, byId) : [Infinity]);
  return [...groups.values()].sort((a, b) => compareKeys(shelfRank(a), shelfRank(b)));
}

/**
 * State of a book (Navigation building block 3, docs/Karteikarten-Wissen.md 4b). "Finished" is not a state but
 * a mark from the outline (bookProgress): reviews of a finished book go on in its state.
 */
export type BookState = 'learning' | 'paused' | 'shelf';

export function bookStateOf(book: Pick<Deck, 'on_desk' | 'is_open'>): BookState {
  if (book.on_desk !== 1) return 'shelf';
  return book.is_open === 0 ? 'paused' : 'learning';
}

export type Desk = {
  /** books being learned, grouped by shelf */
  groups: DeskGroup[];
  /** paused books (on the desk, closed), in library order */
  paused: Deck[];
};

/** Books on the desk: learning ones grouped by shelf (library order), paused ones apart. */
export async function listDesk(db: LocalDb): Promise<Desk> {
  const decks = await listAllDecks(db);
  const byId = new Map(decks.map((deck) => [deck.id, deck]));
  const books = decks
    .filter((deck) => deck.tier === 'book' && deck.on_desk === 1)
    .sort((a, b) => compareKeys(outlineKey(a, byId), outlineKey(b, byId)));
  return {
    groups: groupByShelf(
      books.filter((book) => bookStateOf(book) === 'learning'),
      decks,
    ),
    paused: books.filter((book) => bookStateOf(book) === 'paused'),
  };
}

/** Top-level decks outside the library (no level yet, e.g. from setup or Anki import). */
export function unsortedTopDecks(decks: Deck[]): Deck[] {
  return decks.filter((deck) => deck.parent_id === null && deck.tier === null);
}

function outlineKey(deck: Deck, byId: Map<string, Deck>): number[] {
  const key: number[] = [];
  const seen = new Set<string>();
  let current: Deck | undefined = deck;
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    key.unshift(current.position);
    current = current.parent_id === null ? undefined : byId.get(current.parent_id);
  }
  return key;
}

function compareKeys(a: number[], b: number[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
}

// ---------- outline with progress ----------

export type OutlineEntry = {
  deck: Deck;
  /** 0 = direct child of the outline root */
  depth: number;
  /** cards in this deck and below (not suspended) */
  total: number;
  /** of those learned at least once (state <> 0) */
  learned: number;
  /** new cards directly in this deck */
  directNew: number;
  /** all cards learned at least once */
  finished: boolean;
  /** paused because this deck or a deck between it and the root is closed */
  paused: boolean;
  /** lesson of the section (at most one per section) */
  lesson: { id: string; title: string; read: boolean } | null;
};

type CardCountRow = { deck_id: string; total: number; learned: number; fresh: number };
type LessonRow = { id: string; deck_id: string; title: string; read_at: number | null };

/** What getOutline reads: all decks, card counts per deck, all lessons. */
export type OutlineData = { decks: Deck[]; counts: CardCountRow[]; lessons: LessonRow[] };

/**
 * Reads the outline data once, for screens that build several outlines (desk: one per book, improvement 45).
 * decks: the caller's list of all decks, when it already has it.
 */
export async function loadOutlineData(db: LocalDb, decks?: Deck[]): Promise<OutlineData> {
  return {
    decks: decks ?? (await listAllDecks(db)),
    counts: await db.getAllAsync<CardCountRow>(
      `SELECT deck_id, count(*) AS total, coalesce(sum(state <> 0), 0) AS learned, coalesce(sum(state = 0), 0) AS fresh
       FROM cards WHERE deleted_at IS NULL AND suspended = 0 GROUP BY deck_id`,
      [],
    ),
    lessons: await db.getAllAsync<LessonRow>('SELECT id, deck_id, title, read_at FROM lessons WHERE deleted_at IS NULL', []),
  };
}

/** Outline below rootId (depth first, sorted by position), with progress per entry. data: from loadOutlineData. */
export async function getOutline(db: LocalDb, rootId: string, data?: OutlineData): Promise<OutlineEntry[]> {
  const { decks, counts, lessons } = data ?? (await loadOutlineData(db));
  return buildOutline(rootId, decks, counts, lessons);
}

export function buildOutline(
  rootId: string,
  decks: Deck[],
  counts: CardCountRow[],
  lessons: LessonRow[],
): OutlineEntry[] {
  const children = new Map<string, Deck[]>();
  for (const deck of decks) {
    if (deck.parent_id === null) continue;
    if (!children.has(deck.parent_id)) children.set(deck.parent_id, []);
    children.get(deck.parent_id)!.push(deck);
  }
  const countOf = new Map(counts.map((row) => [row.deck_id, row]));
  const lessonOf = new Map(lessons.map((row) => [row.deck_id, row]));

  const entries: OutlineEntry[] = [];
  const visit = (parentId: string, depth: number, parentPaused: boolean, seen: Set<string>) => {
    for (const deck of children.get(parentId) ?? []) {
      if (seen.has(deck.id)) continue;
      seen.add(deck.id);
      const own = countOf.get(deck.id);
      const lesson = lessonOf.get(deck.id);
      const paused = parentPaused || deck.is_open === 0;
      const entry: OutlineEntry = {
        deck,
        depth,
        total: own?.total ?? 0,
        learned: own?.learned ?? 0,
        directNew: own?.fresh ?? 0,
        finished: false,
        paused,
        lesson: lesson ? { id: lesson.id, title: lesson.title, read: lesson.read_at !== null } : null,
      };
      entries.push(entry);
      const firstChild = entries.length;
      visit(deck.id, depth + 1, paused, seen);
      for (const child of entries.slice(firstChild)) {
        if (child.depth !== depth + 1) continue;
        entry.total += child.total;
        entry.learned += child.learned;
      }
      entry.finished = entry.total > 0 && entry.learned === entry.total;
    }
  };
  visit(rootId, 0, false, new Set([rootId]));
  return entries;
}

/**
 * Bookmark "continue at ...": the first entry of the outline (sequential order) that still has new cards
 * and is not paused. null for mixed order or when nothing is left.
 */
export function bookmarkOf(outline: OutlineEntry[], order: NewCardOrder): OutlineEntry | null {
  if (order === 'mixed') return null;
  return outline.find((entry) => entry.directNew > 0 && !entry.paused) ?? null;
}

/**
 * Next lesson of a book (desk, improvement 36): the first unread lesson in outline order outside paused
 * chapters and sections. Its cards stay locked until it is read (study/lesson-lock.ts).
 */
export function nextLessonOf(outline: OutlineEntry[]): { id: string; title: string } | null {
  const entry = outline.find((item) => item.lesson !== null && !item.lesson.read && !item.paused);
  return entry?.lesson ? { id: entry.lesson.id, title: entry.lesson.title } : null;
}

/** Progress of the whole outline root (e.g. a book): finished when all its cards were learned at least once. */
export function bookProgress(outline: OutlineEntry[]): { learned: number; total: number; finished: boolean } {
  let learned = 0;
  let total = 0;
  for (const entry of outline)
    if (entry.depth === 0) {
      learned += entry.learned;
      total += entry.total;
    }
  return { learned, total, finished: total > 0 && learned === total };
}

// ---------- outline as a path (Navigation building block 4) ----------

/** A top entry of the outline (chapter on a book page, section on a chapter page) with everything below it. */
export type OutlineGroup = {
  entry: OutlineEntry;
  /** entries below (depth >= 1), outline order */
  children: OutlineEntry[];
  /** direct children (depth 1) and how many of them are finished */
  parts: number;
  finishedParts: number;
  /** the bookmark is this entry or below it */
  hasBookmark: boolean;
};

export function groupOutline(outline: OutlineEntry[], bookmarkId: string | null): OutlineGroup[] {
  const groups: OutlineGroup[] = [];
  for (const entry of outline) {
    if (entry.depth === 0) {
      groups.push({
        entry,
        children: [],
        parts: 0,
        finishedParts: 0,
        hasBookmark: entry.deck.id === bookmarkId,
      });
      continue;
    }
    const group = groups[groups.length - 1];
    if (!group) continue;
    group.children.push(entry);
    if (entry.depth === 1) {
      group.parts++;
      if (entry.finished) group.finishedParts++;
    }
    if (entry.deck.id === bookmarkId) group.hasBookmark = true;
  }
  return groups;
}

/**
 * Folds finished parts: entries of one level (minDepth) that are finished, with everything below them, are
 * hidden; returns the visible entries and how many finished parts were folded.
 */
export function foldFinished(entries: OutlineEntry[], minDepth: number): { visible: OutlineEntry[]; folded: number } {
  const visible: OutlineEntry[] = [];
  let folded = 0;
  let hiding = false;
  for (const entry of entries) {
    if (entry.depth === minDepth) {
      hiding = entry.finished;
      if (hiding) folded++;
    }
    if (!hiding) visible.push(entry);
  }
  return { visible, folded };
}

// ---------- book settings ----------

export type BookSettings = {
  newPerDay: number;
  reviewsPerDay: number;
  newCardOrder: NewCardOrder;
  /** null = all levels */
  levelFilter: string[] | null;
  // advanced (FSRS), apply to every card of the book (study/queue.ts effectiveConfigId)
  /** desired retention in percent, RETENTION_MIN..RETENTION_MAX */
  retentionPercent: number;
  /** learning steps as typed, e.g. "1m 10m" (parseSteps) */
  learningSteps: string;
  relearningSteps: string;
  /** 3 = Nochmal/Gewusst/Einfach, 4 = with Schwer (deck_configs.answer_buttons 2 / 4) */
  buttonCount: 3 | 4;
};

/** Range of the desired retention: like Anki's deck options (0.70 to 0.99). */
export const RETENTION_MIN = 70;
export const RETENTION_MAX = 99;

type ConfigRow = {
  new_per_day: number;
  reviews_per_day: number;
  new_card_order: string | null;
  level_filter: string | null;
  desired_retention: number;
  learning_steps: string;
  relearning_steps: string;
  answer_buttons: number;
};

/**
 * Typed steps -> stored list, e.g. "1m 10m" -> ["1m", "10m"]; units m, h, d (as ts-fsrs).
 * null if a step is invalid or none is given.
 */
export function parseSteps(text: string): string[] | null {
  const steps = text.split(/[\s,;]+/).filter(Boolean);
  if (steps.length === 0) return null;
  return steps.every((step) => /^\d+[mhd]$/.test(step) && parseInt(step, 10) > 0) ? steps : null;
}

/** Stored list -> text for the input ("1m 10m"). */
export function stepsText(stored: string | null | undefined): string {
  try {
    const steps: unknown = JSON.parse(stored ?? '');
    if (Array.isArray(steps)) return steps.filter((step) => typeof step === 'string').join(' ');
  } catch {
    // fall through to empty
  }
  return '';
}

export function clampRetention(percent: number): number {
  return Math.min(RETENTION_MAX, Math.max(RETENTION_MIN, Math.round(Number.isFinite(percent) ? percent : 90)));
}

export async function getBookSettings(db: LocalDb, book: Deck): Promise<BookSettings> {
  const config = book.config_id
    ? await db.getFirstAsync<ConfigRow>(
        `SELECT new_per_day, reviews_per_day, new_card_order, level_filter, desired_retention, learning_steps,
                relearning_steps, answer_buttons
         FROM deck_configs WHERE id = ? AND deleted_at IS NULL`,
        [book.config_id],
      )
    : null;
  return {
    newPerDay: config?.new_per_day ?? DEFAULT_CONFIG.new_per_day,
    reviewsPerDay: config?.reviews_per_day ?? DEFAULT_CONFIG.reviews_per_day,
    newCardOrder: config?.new_card_order === 'mixed' ? 'mixed' : 'sequential',
    levelFilter: parseLevelFilter(config?.level_filter),
    retentionPercent: Math.round((config?.desired_retention ?? DEFAULT_CONFIG.desired_retention) * 100),
    learningSteps: stepsText(config?.learning_steps ?? DEFAULT_CONFIG.learning_steps),
    relearningSteps: stepsText(config?.relearning_steps ?? DEFAULT_CONFIG.relearning_steps),
    buttonCount: (config?.answer_buttons ?? DEFAULT_CONFIG.answer_buttons) === 4 ? 4 : 3,
  };
}

/** True when a note below the deck (deck itself included) has a level; only then the level filter makes sense. */
export async function hasLevelNotes(db: LocalDb, deckId: string): Promise<boolean> {
  const row = await db.getFirstAsync<{ found: number }>(
    `WITH RECURSIVE tree(id) AS (
       SELECT ? UNION ALL SELECT d.id FROM decks d JOIN tree ON d.parent_id = tree.id WHERE d.deleted_at IS NULL
     )
     SELECT 1 AS found FROM notes WHERE deleted_at IS NULL AND level IS NOT NULL
       AND deck_id IN (SELECT id FROM tree) LIMIT 1`,
    [deckId],
  );
  return Boolean(row);
}

/** Stored text of a level filter: null when all levels are chosen, otherwise JSON in the order of LEVELS. */
export function levelFilterText(levels: string[] | null): string | null {
  if (levels === null) return null;
  const chosen = LEVELS.filter((level) => levels.includes(level));
  return chosen.length === LEVELS.length ? null : JSON.stringify(chosen);
}

/** Saves the book settings (own config copy when shared, like the study load page). Throws on invalid steps. */
export async function setBookSettings(ctx: DataContext, bookId: string, settings: BookSettings): Promise<void> {
  const learningSteps = parseSteps(settings.learningSteps);
  const relearningSteps = parseSteps(settings.relearningSteps);
  if (!learningSteps || !relearningSteps) throw new Error('invalid learning steps');
  await setDeckConfig(ctx, bookId, {
    desired_retention: clampRetention(settings.retentionPercent) / 100,
    learning_steps: JSON.stringify(learningSteps),
    relearning_steps: JSON.stringify(relearningSteps),
    answer_buttons: settings.buttonCount === 4 ? 4 : 2,
    new_per_day: Math.min(MAX_PER_DAY, Math.max(0, Math.round(settings.newPerDay))),
    reviews_per_day: Math.min(MAX_PER_DAY, Math.max(0, Math.round(settings.reviewsPerDay))),
    new_card_order: settings.newCardOrder,
    level_filter: levelFilterText(settings.levelFilter),
  });
}
