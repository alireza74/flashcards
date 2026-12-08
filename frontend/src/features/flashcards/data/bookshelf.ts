// Library user interface (docs/Karteikarten-Wissen.md section 4a, building block 4): desk on the start page,
// library levels, outline of a book with progress, bookmark "continue at ..." and book settings.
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

/** Books on the desk, grouped by shelf; shelves in library order (department, shelf). */
export async function listDesk(db: LocalDb): Promise<DeskGroup[]> {
  const decks = await listAllDecks(db);
  const byId = new Map(decks.map((deck) => [deck.id, deck]));
  const books = decks
    .filter((deck) => deck.tier === 'book' && deck.on_desk === 1)
    .sort((a, b) => compareKeys(outlineKey(a, byId), outlineKey(b, byId)));
  return groupByShelf(books, decks);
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
  lesson: { id: string; read: boolean } | null;
};

type CardCountRow = { deck_id: string; total: number; learned: number; fresh: number };
type LessonRow = { id: string; deck_id: string; read_at: number | null };

/** Outline below rootId (depth first, sorted by position), with progress per entry. */
export async function getOutline(db: LocalDb, rootId: string): Promise<OutlineEntry[]> {
  const decks = await listAllDecks(db);
  const counts = await db.getAllAsync<CardCountRow>(
    `SELECT deck_id, count(*) AS total, coalesce(sum(state <> 0), 0) AS learned, coalesce(sum(state = 0), 0) AS fresh
     FROM cards WHERE deleted_at IS NULL AND suspended = 0 GROUP BY deck_id`,
    [],
  );
  const lessons = await db.getAllAsync<LessonRow>(
    'SELECT id, deck_id, read_at FROM lessons WHERE deleted_at IS NULL',
    [],
  );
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
        lesson: lesson ? { id: lesson.id, read: lesson.read_at !== null } : null,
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

// ---------- book settings ----------

export type BookSettings = {
  newPerDay: number;
  reviewsPerDay: number;
  newCardOrder: NewCardOrder;
  /** null = all levels */
  levelFilter: string[] | null;
};

type ConfigRow = {
  new_per_day: number;
  reviews_per_day: number;
  new_card_order: string | null;
  level_filter: string | null;
};

export async function getBookSettings(db: LocalDb, book: Deck): Promise<BookSettings> {
  const config = book.config_id
    ? await db.getFirstAsync<ConfigRow>(
        `SELECT new_per_day, reviews_per_day, new_card_order, level_filter FROM deck_configs
         WHERE id = ? AND deleted_at IS NULL`,
        [book.config_id],
      )
    : null;
  return {
    newPerDay: config?.new_per_day ?? DEFAULT_CONFIG.new_per_day,
    reviewsPerDay: config?.reviews_per_day ?? DEFAULT_CONFIG.reviews_per_day,
    newCardOrder: config?.new_card_order === 'mixed' ? 'mixed' : 'sequential',
    levelFilter: parseLevelFilter(config?.level_filter),
  };
}

/** Stored text of a level filter: null when all levels are chosen, otherwise JSON in the order of LEVELS. */
export function levelFilterText(levels: string[] | null): string | null {
  if (levels === null) return null;
  const chosen = LEVELS.filter((level) => levels.includes(level));
  return chosen.length === LEVELS.length ? null : JSON.stringify(chosen);
}

/** Saves the book settings (own config copy when shared, like the study load page). */
export async function setBookSettings(ctx: DataContext, bookId: string, settings: BookSettings): Promise<void> {
  await setDeckConfig(ctx, bookId, {
    new_per_day: Math.min(MAX_PER_DAY, Math.max(0, Math.round(settings.newPerDay))),
    new_card_order: settings.newCardOrder,
    level_filter: levelFilterText(settings.levelFilter),
  });
}
