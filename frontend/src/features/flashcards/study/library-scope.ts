// Library rules for studying (docs/Karteikarten-Wissen.md section 4a, building block 3).
//
// Which decks take part (activeDeckIds):
//   - Desk: when studying everything, a department or a shelf, only books on the desk count
//     (decks.on_desk). Starting a book, chapter or section directly studies it even if it is in the shelf.
//     Decks outside any book (not sorted in) always count.
//   - Closed chapter/section (decks.is_open = 0): paused - no due, learning or new cards. Exception: the
//     start deck itself and everything above it (starting a closed chapter directly studies it).
//
// Which decks limit a card per day (limitingDecks):
//   - Inside a book: only the book (its settings are the book settings).
//   - Outside a book (old areas): a deck limits itself and its subdecks; a top-level deck only its direct cards.
//
// Order of new cards (newCardOrderKey): sequential = book outline (positions of chapter, section, ...),
// then creation; mixed = card id (random UUIDs: a fixed shuffle - every day the next cards).
//
// Desk order (alternateByBook): new cards of several books book by book (default) or in turns, one card per
// book (e.g. SAP TM, German, SAP TM, ...). Only the order changes, not which cards come.

import type { DeckTier } from '../data/decks';

export type DeckNode = {
  id: string;
  parent_id: string | null;
  tier: DeckTier | null;
  on_desk: number;
  is_open: number;
  position: number;
  config_id: string | null;
};

export type DeckTree = Map<string, DeckNode>;

export const DECK_NODE_COLUMNS = 'id, parent_id, tier, on_desk, is_open, position, config_id';

export function deckTree(rows: DeckNode[]): DeckTree {
  return new Map(rows.map((row) => [row.id, row]));
}

/** Deck itself and its ancestors, from the deck upwards (stops at unknown decks and cycles). */
function chainUp(deckId: string, tree: DeckTree): DeckNode[] {
  const chain: DeckNode[] = [];
  const seen = new Set<string>();
  let current = tree.get(deckId);
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    chain.push(current);
    current = current.parent_id === null ? undefined : tree.get(current.parent_id);
  }
  return chain;
}

/** The book a deck belongs to (the deck itself or an ancestor); null outside any book. */
export function bookOf(deckId: string, tree: DeckTree): string | null {
  return chainUp(deckId, tree).find((deck) => deck.tier === 'book')?.id ?? null;
}

/** Decks of deckIds that take part in studying from startDeckId (null = everything). */
export function activeDeckIds(deckIds: string[], startDeckId: string | null, tree: DeckTree): string[] {
  const deskApplies = startDeckId === null || bookOf(startDeckId, tree) === null;
  return deckIds.filter((deckId) => {
    for (const deck of chainUp(deckId, tree)) {
      if (deck.id === startDeckId) break;
      if (deck.is_open === 0) return false;
    }
    if (!deskApplies) return true;
    const book = bookOf(deckId, tree);
    return book === null || tree.get(book)!.on_desk === 1;
  });
}

/** Decks whose daily limit limits a card of this deck (see header). */
export function limitingDecks(deckId: string, tree: DeckTree): string[] {
  if (!tree.has(deckId)) return [];
  const book = bookOf(deckId, tree);
  if (book !== null) return [book];
  const chain = chainUp(deckId, tree);
  if (chain.length === 1) return [deckId];
  return chain.filter((deck) => deck.parent_id !== null).map((deck) => deck.id);
}

/** Positions from the top-level deck down to this deck (book outline). */
export function deckOutline(deckId: string, tree: DeckTree): number[] {
  return chainUp(deckId, tree)
    .map((deck) => deck.position)
    .reverse();
}

export type NewCardOrder = 'sequential' | 'mixed';

export type NewCardSortable = { id: string; deck_id: string; created_at: number; template_ord: number };

function compareNumbers(a: number[], b: number[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
}

/**
 * Sorts new cards: grouped by book (outline of the book), within a book by its order setting.
 * orderOfBook: order setting of a book id (decks outside books: sequential).
 */
export function sortNewCards<T extends NewCardSortable>(
  cards: T[],
  tree: DeckTree,
  orderOfBook: (bookId: string) => NewCardOrder,
): T[] {
  const info = new Map<string, { book: string | null; outline: number[]; bookOutline: number[] }>();
  const infoOf = (deckId: string) => {
    if (!info.has(deckId)) {
      const book = bookOf(deckId, tree);
      info.set(deckId, {
        book,
        outline: deckOutline(deckId, tree),
        bookOutline: book === null ? [] : deckOutline(book, tree),
      });
    }
    return info.get(deckId)!;
  };
  const byId = (a: T, b: T) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  return [...cards].sort((a, b) => {
    const ia = infoOf(a.deck_id);
    const ib = infoOf(b.deck_id);
    if (ia.book !== null && ia.book === ib.book && orderOfBook(ia.book) === 'mixed') return byId(a, b);
    const outlineA = ia.book !== null && orderOfBook(ia.book) === 'mixed' ? ia.bookOutline : ia.outline;
    const outlineB = ib.book !== null && orderOfBook(ib.book) === 'mixed' ? ib.bookOutline : ib.outline;
    return (
      compareNumbers(outlineA, outlineB) ||
      (ia.book ?? '').localeCompare(ib.book ?? '') ||
      a.created_at - b.created_at ||
      a.template_ord - b.template_ord ||
      byId(a, b)
    );
  });
}

/** Level filter of a book (deck_configs.level_filter, JSON text); null = all levels. */
export function parseLevelFilter(value: string | null | undefined): string[] | null {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : null;
  } catch {
    return null;
  }
}

/** SQL condition for new cards under a level filter (alias of cards); cards without level stay free. */
export function levelFilterSql(alias: string, levels: string[] | null): { sql: string; params: string[] } {
  if (levels === null) return { sql: '', params: [] };
  if (levels.length === 0)
    return {
      sql: `AND ${alias}.note_id IN (SELECT id FROM notes WHERE level IS NULL)`,
      params: [],
    };
  return {
    sql: `AND ${alias}.note_id IN (SELECT id FROM notes WHERE level IS NULL OR level IN (${levels.map(() => '?').join(', ')}))`,
    params: levels,
  };
}

export type DeskOrder = 'sequential' | 'alternate';

/** New cards in turns, one per book (decks outside books form one group); order within a book is kept. */
export function alternateByBook<T extends { deck_id: string }>(cards: T[], tree: DeckTree): T[] {
  const groups = new Map<string, T[]>();
  for (const card of cards) {
    const key = bookOf(card.deck_id, tree) ?? '';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(card);
  }
  const lists = [...groups.values()];
  const result: T[] = [];
  for (let i = 0; result.length < cards.length; i++)
    for (const list of lists) if (i < list.length) result.push(list[i]);
  return result;
}
