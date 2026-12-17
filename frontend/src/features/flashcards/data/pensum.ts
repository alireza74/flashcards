// Lernpensum: Tageslimits (neu pro Tag, Wiederholungen pro Tag) je Deck lesen und aendern.
//
// Was ein Limit begrenzt, steht in study/queue.ts (Kopfkommentar "Tageslimits"):
//   - ein Deck sich selbst und seine Unterdecks zusammen,
//   - ein oberstes Deck (Bereich) nur die Karten direkt darin.
// Darum zeigt die Seite fuer einen Bereich je Unterdeck eine Zeile (plus den Bereich selbst, falls direkt
// Karten darin liegen) und fuer jedes andere Deck genau eine Zeile.
// Bibliothek: in einem Buch begrenzt nur das Buch -> fuer Buch, Kapitel und Abschnitt eine Zeile fuer das Buch,
// fuer Abteilung und Regal eine Zeile je Buch darin. "Wartend" ohne zugeklappte Kapitel/Abschnitte und mit
// dem Niveau-Filter des Buches.
//
// Aendern: Teilt sich das Deck seine Lernoptionen mit anderen Decks, bekommt es eine eigene Kopie -
// die anderen Decks bleiben unveraendert.

import type { LocalDb } from '../db/local-db-types';
import { unlockedCardSql } from '../study/lesson-lock';
import {
  activeDeckIds,
  bookOf,
  deckOutline,
  levelFilterSql,
  parseLevelFilter,
  type DeckTree,
} from '../study/library-scope';
import { DEFAULT_CONFIG, loadDeckTree } from '../study/queue';
import { saveRows } from '../sync/local-write';
import type { LocalRow } from '../sync/table-specs';
import type { DataContext } from './context';
import { getDeck, getDeckTreeIds, listChildDecks, type Deck } from './decks';

export type PensumRow = {
  deckId: string;
  name: string;
  newPerDay: number;
  reviewsPerDay: number;
  /** neue Karten, die noch warten (im Bereich der Zeile; ohne Karten ungelesener Lektionen) */
  waitingNew: number;
  /** Zeile fuer die Karten DIREKT im Bereich (nicht in seinen Unterdecks) */
  direct: boolean;
};

/** Hoechstens so viele neue Karten kommen pro Tag: je Zeile Limit, aber nicht mehr als wartende. */
export function possibleNewPerDay(rows: { newPerDay: number; waitingNew: number }[]): number {
  return rows.reduce((sum, row) => sum + Math.min(row.newPerDay, row.waitingNew), 0);
}

export type Limits = { newPerDay: number; reviewsPerDay: number };

export const MAX_PER_DAY = 9999;

async function countNew(db: LocalDb, deckIds: string[], levels: string[] | null = null): Promise<number> {
  if (deckIds.length === 0) return 0;
  const levelFilter = levelFilterSql('cards', levels);
  const row = await db.getFirstAsync<{ n: number }>(
    `SELECT count(*) AS n FROM cards
     WHERE deleted_at IS NULL AND suspended = 0 AND state = 0 AND ${unlockedCardSql('cards')}
       AND deck_id IN (${deckIds.map(() => '?').join(', ')}) ${levelFilter.sql}`,
    [...deckIds, ...levelFilter.params],
  );
  return row?.n ?? 0;
}

async function limitsOf(db: LocalDb, deck: Deck): Promise<Limits> {
  const config = deck.config_id
    ? await db.getFirstAsync<{ new_per_day: number; reviews_per_day: number }>(
        'SELECT new_per_day, reviews_per_day FROM deck_configs WHERE id = ? AND deleted_at IS NULL',
        [deck.config_id],
      )
    : null;
  return {
    newPerDay: config?.new_per_day ?? DEFAULT_CONFIG.new_per_day,
    reviewsPerDay: config?.reviews_per_day ?? DEFAULT_CONFIG.reviews_per_day,
  };
}

/** Row of a book: its limits, new cards waiting in its open chapters/sections under its level filter. */
async function bookRow(db: LocalDb, book: Deck, tree: DeckTree): Promise<PensumRow> {
  const levels = book.config_id
    ? await db.getFirstAsync<{ level_filter: string | null }>(
        'SELECT level_filter FROM deck_configs WHERE id = ? AND deleted_at IS NULL',
        [book.config_id],
      )
    : null;
  const deckIds = activeDeckIds(await getDeckTreeIds(db, book.id), book.id, tree);
  return {
    deckId: book.id,
    name: book.name,
    ...(await limitsOf(db, book)),
    waitingNew: await countNew(db, deckIds, parseLevelFilter(levels?.level_filter)),
    direct: false,
  };
}

export async function getPensum(db: LocalDb, deckId: string): Promise<PensumRow[]> {
  const deck = await getDeck(db, deckId);
  if (!deck) return [];
  const tree = await loadDeckTree(db);

  // Bibliothek: Buch, Kapitel, Abschnitt -> Zeile des Buches
  const ownBook = bookOf(deck.id, tree);
  if (ownBook !== null) {
    const book = await getDeck(db, ownBook);
    return book ? [await bookRow(db, book, tree)] : [];
  }
  // Abteilung, Regal -> eine Zeile je Buch darin (in der Reihenfolge der Gliederung)
  const subtree = new Set(await getDeckTreeIds(db, deck.id));
  const books = [...tree.values()]
    .filter((node) => node.tier === 'book' && subtree.has(node.id))
    .sort((a, b) => {
      const outlineA = deckOutline(a.id, tree);
      const outlineB = deckOutline(b.id, tree);
      for (let i = 0; i < Math.min(outlineA.length, outlineB.length); i++)
        if (outlineA[i] !== outlineB[i]) return outlineA[i] - outlineB[i];
      return outlineA.length - outlineB.length;
    });
  if (books.length > 0) {
    const rows: PensumRow[] = [];
    for (const node of books) {
      const book = await getDeck(db, node.id);
      if (book) rows.push(await bookRow(db, book, tree));
    }
    return rows;
  }

  const children = await listChildDecks(db, deckId);

  if (deck.parent_id !== null || children.length === 0) {
    return [
      {
        deckId: deck.id,
        name: deck.name,
        ...(await limitsOf(db, deck)),
        waitingNew: await countNew(db, await getDeckTreeIds(db, deck.id)),
        direct: false,
      },
    ];
  }

  const rows: PensumRow[] = [];
  const direct = await db.getFirstAsync<{ n: number }>(
    'SELECT count(*) AS n FROM cards WHERE deleted_at IS NULL AND deck_id = ?',
    [deck.id],
  );
  if ((direct?.n ?? 0) > 0) {
    rows.push({
      deckId: deck.id,
      name: deck.name,
      ...(await limitsOf(db, deck)),
      waitingNew: await countNew(db, [deck.id]),
      direct: true,
    });
  }
  for (const child of children) {
    rows.push({
      deckId: child.id,
      name: child.name,
      ...(await limitsOf(db, child)),
      waitingNew: await countNew(db, await getDeckTreeIds(db, child.id)),
      direct: false,
    });
  }
  return rows;
}

function clamp(value: number): number {
  return Math.min(MAX_PER_DAY, Math.max(0, Math.round(Number.isFinite(value) ? value : 0)));
}

/** Tageslimits eines Decks setzen (bei geteilten Lernoptionen mit eigener Kopie). */
export async function setDeckLimits(ctx: DataContext, deckId: string, limits: Limits): Promise<void> {
  await setDeckConfig(ctx, deckId, {
    new_per_day: clamp(limits.newPerDay),
    reviews_per_day: clamp(limits.reviewsPerDay),
  });
}

export type DeckConfigValues = Partial<
  Pick<
    LocalRow,
    | 'new_per_day'
    | 'reviews_per_day'
    | 'new_card_order'
    | 'level_filter'
    | 'desired_retention'
    | 'learning_steps'
    | 'relearning_steps'
    | 'answer_buttons'
  >
>;

/** Change config values of a deck (with an own copy when the config is shared with other decks). */
export async function setDeckConfig(ctx: DataContext, deckId: string, values: DeckConfigValues): Promise<void> {
  const deck = await ctx.db.getFirstAsync<LocalRow>('SELECT * FROM decks WHERE id = ? AND deleted_at IS NULL', [
    deckId,
  ]);
  if (!deck) throw new Error('deck not found');

  const configId = deck.config_id as string | null;
  const config = configId
    ? await ctx.db.getFirstAsync<LocalRow>('SELECT * FROM deck_configs WHERE id = ? AND deleted_at IS NULL', [configId])
    : null;
  const shared = configId
    ? await ctx.db.getFirstAsync<{ n: number }>(
        'SELECT count(*) AS n FROM decks WHERE config_id = ? AND id <> ? AND deleted_at IS NULL',
        [configId, deckId],
      )
    : null;

  if (config && (shared?.n ?? 0) === 0) {
    if (Object.entries(values).every(([key, value]) => config[key] === value)) return;
    await saveRows(ctx.db, [{ table: 'deck_configs', row: { ...config, ...values } }], ctx.now());
    return;
  }

  // eigene Kopie anlegen und dem Deck zuordnen - beides in einer Transaktion
  const newConfig: LocalRow = {
    id: ctx.newId(),
    organization_id: ctx.organizationId,
    name: String(deck.name),
    desired_retention: config?.desired_retention ?? DEFAULT_CONFIG.desired_retention,
    learning_steps: config?.learning_steps ?? DEFAULT_CONFIG.learning_steps,
    relearning_steps: config?.relearning_steps ?? DEFAULT_CONFIG.relearning_steps,
    answer_buttons: config?.answer_buttons ?? DEFAULT_CONFIG.answer_buttons,
    maximum_interval: config?.maximum_interval ?? DEFAULT_CONFIG.maximum_interval,
    new_per_day: config?.new_per_day ?? DEFAULT_CONFIG.new_per_day,
    reviews_per_day: config?.reviews_per_day ?? DEFAULT_CONFIG.reviews_per_day,
    new_card_order: config?.new_card_order ?? 'sequential',
    level_filter: config?.level_filter ?? null,
    require_reading: config?.require_reading ?? 1,
    ...values,
    created_at: null,
    updated_at: null,
    deleted_at: null,
  };
  await saveRows(
    ctx.db,
    [
      { table: 'deck_configs', row: newConfig },
      { table: 'decks', row: { ...deck, config_id: newConfig.id } },
    ],
    ctx.now(),
  );
}
