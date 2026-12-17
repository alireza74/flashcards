// Decks: lesen, anlegen, umbenennen, loeschen (Loeschmarker fuer das ganze Teilbaum).

import type { LocalDb } from '../db/local-db-types';
import { DEFAULT_CONFIG } from '../study/queue';
import { markDeleted, saveRow } from '../sync/local-write';
import type { LocalRow } from '../sync/table-specs';
import type { DataContext } from './context';
import { deleteLesson } from './lessons';

export type DeckKind = 'general' | 'vocabulary' | 'phrases' | 'grammar';

export type Deck = {
  id: string;
  parent_id: string | null;
  name: string;
  kind: DeckKind;
  lang: string | null;
  config_id: string | null;
  position: number;
  /** library level (department, shelf, book, chapter, section); null = not sorted in yet */
  tier: DeckTier | null;
  /** book lies on the desk (1) or in the shelf (0) */
  on_desk: number;
  /** chapter/section open (1) or closed (0) */
  is_open: number;
  /** start of the pause in ms (set with is_open 0, improvement 18); null = open or paused before 17.12.2026 */
  paused_at: number | null;
};

export type DeckTier = 'department' | 'shelf' | 'book' | 'chapter' | 'section';

const DECK_COLUMNS = 'id, parent_id, name, kind, lang, config_id, position, tier, on_desk, is_open, paused_at';

export async function listChildDecks(db: LocalDb, parentId: string | null): Promise<Deck[]> {
  return db.getAllAsync<Deck>(
    `SELECT ${DECK_COLUMNS} FROM decks
     WHERE deleted_at IS NULL AND ${parentId === null ? 'parent_id IS NULL' : 'parent_id = ?'}
     ORDER BY position, name COLLATE NOCASE`,
    parentId === null ? [] : [parentId],
  );
}

export async function getDeck(db: LocalDb, id: string): Promise<Deck | null> {
  return db.getFirstAsync<Deck>(`SELECT ${DECK_COLUMNS} FROM decks WHERE id = ? AND deleted_at IS NULL`, [id]);
}

/** Pfad vom obersten Deck bis zu diesem, z. B. ["Englisch", "Vokabeln"]. */
export async function getDeckPath(db: LocalDb, id: string): Promise<string[]> {
  const rows = await db.getAllAsync<{ name: string }>(
    `WITH RECURSIVE up(id, parent_id, name, depth) AS (
       SELECT id, parent_id, name, 0 FROM decks WHERE id = ?
       UNION ALL
       SELECT d.id, d.parent_id, d.name, up.depth + 1 FROM decks d JOIN up ON d.id = up.parent_id
     )
     SELECT name FROM up ORDER BY depth DESC`,
    [id],
  );
  return rows.map((row) => row.name);
}

/** IDs des Decks und aller Unterdecks (beliebig tief, ohne geloeschte). */
export async function getDeckTreeIds(db: LocalDb, id: string): Promise<string[]> {
  const rows = await db.getAllAsync<{ id: string }>(
    `WITH RECURSIVE down(id) AS (
       SELECT id FROM decks WHERE id = ? AND deleted_at IS NULL
       UNION ALL
       SELECT d.id FROM decks d JOIN down ON d.parent_id = down.id WHERE d.deleted_at IS NULL
     )
     SELECT id FROM down`,
    [id],
  );
  return rows.map((row) => row.id);
}

/** Neue Lernoptionen anlegen (Standardwerte, einzelne Werte ueberschreibbar). */
export async function createConfig(
  ctx: DataContext,
  name: string,
  values: Partial<Pick<LocalRow, 'new_per_day' | 'reviews_per_day'>> = {},
): Promise<string> {
  const id = ctx.newId();
  await saveRow(
    ctx.db,
    'deck_configs',
    {
      id,
      organization_id: ctx.organizationId,
      name,
      ...DEFAULT_CONFIG,
      new_card_order: 'sequential',
      level_filter: null,
      require_reading: 1,
      ...values,
      created_at: null,
      updated_at: null,
      deleted_at: null,
    },
    ctx.now(),
  );
  return id;
}

/** Standard-Lernoptionen der Organisation; beim ersten Aufruf anlegen. */
export async function ensureDefaultConfig(ctx: DataContext, name: string): Promise<string> {
  const existing = await ctx.db.getFirstAsync<{ id: string }>(
    'SELECT id FROM deck_configs WHERE deleted_at IS NULL ORDER BY created_at LIMIT 1',
    [],
  );
  return existing ? existing.id : createConfig(ctx, name);
}

export type NewDeck = {
  name: string;
  parentId: string | null;
  kind: DeckKind;
  lang: string | null;
};

const TIER_BELOW: Record<DeckTier, DeckTier> = {
  department: 'shelf',
  shelf: 'book',
  book: 'chapter',
  chapter: 'section',
  section: 'section',
};

/** Level of a new deck below the given parent; null if the parent is not sorted in (or top level). */
export async function tierBelow(db: LocalDb, parentId: string | null): Promise<DeckTier | null> {
  if (parentId === null) return null;
  const parent = await db.getFirstAsync<{ tier: DeckTier | null }>('SELECT tier FROM decks WHERE id = ?', [parentId]);
  return parent?.tier ? TIER_BELOW[parent.tier] : null;
}

export async function createDeck(ctx: DataContext, deck: NewDeck, configId: string | null): Promise<string> {
  const id = ctx.newId();
  const siblings = await listChildDecks(ctx.db, deck.parentId);
  const row: LocalRow = {
    id,
    organization_id: ctx.organizationId,
    parent_id: deck.parentId,
    name: deck.name.trim(),
    kind: deck.kind,
    lang: deck.lang,
    config_id: configId,
    position: siblings.length,
    tier: await tierBelow(ctx.db, deck.parentId),
    on_desk: 0,
    is_open: 1,
    paused_at: null,
    created_at: null,
    updated_at: null,
    deleted_at: null,
  };
  await saveRow(ctx.db, 'decks', row, ctx.now());
  return id;
}

export async function renameDeck(ctx: DataContext, id: string, name: string): Promise<void> {
  const row = await ctx.db.getFirstAsync<LocalRow>('SELECT * FROM decks WHERE id = ?', [id]);
  if (!row) throw new Error('deck not found');
  await saveRow(ctx.db, 'decks', { ...row, name: name.trim() }, ctx.now());
}

/** All decks of the organization (not deleted), sorted like listChildDecks. */
export async function listAllDecks(db: LocalDb): Promise<Deck[]> {
  return db.getAllAsync<Deck>(
    `SELECT ${DECK_COLUMNS} FROM decks WHERE deleted_at IS NULL ORDER BY position, name COLLATE NOCASE`,
    [],
  );
}

/** Library switches: book on the desk (on_desk), chapter/section open (is_open). */
export async function setDeckFlag(
  ctx: DataContext,
  id: string,
  flag: 'on_desk' | 'is_open',
  on: boolean,
): Promise<void> {
  const row = await ctx.db.getFirstAsync<LocalRow>('SELECT * FROM decks WHERE id = ? AND deleted_at IS NULL', [id]);
  if (!row) throw new Error('deck not found');
  const value = on ? 1 : 0;
  if (row[flag] === value) return;
  const now = ctx.now();
  const next: LocalRow = { ...row, [flag]: value };
  if (flag === 'is_open') next.paused_at = pausedAtFor(row, value, now);
  await saveRow(ctx.db, 'decks', next, now);
}

/**
 * State of a book (Navigation building block 3): learning = on the desk and open, paused = on the desk and
 * closed (is_open 0 on the book), shelf = not on the desk (is_open set back to 1). Both flags in one write.
 */
export async function setBookState(
  ctx: DataContext,
  id: string,
  state: 'learning' | 'paused' | 'shelf',
): Promise<void> {
  const row = await ctx.db.getFirstAsync<LocalRow>('SELECT * FROM decks WHERE id = ? AND deleted_at IS NULL', [id]);
  if (!row) throw new Error('deck not found');
  const onDesk = state === 'shelf' ? 0 : 1;
  const isOpen = state === 'paused' ? 0 : 1;
  if (row.on_desk === onDesk && row.is_open === isOpen) return;
  const now = ctx.now();
  const pausedAt = pausedAtFor(row, isOpen, now);
  await saveRow(ctx.db, 'decks', { ...row, on_desk: onDesk, is_open: isOpen, paused_at: pausedAt }, now);
}

/** paused_at for a new is_open value: set when it closes, kept while closed, cleared when it opens. */
function pausedAtFor(row: LocalRow, isOpen: number, now: number): number | null {
  if (isOpen === 1) return null;
  return row.is_open === 0 && row.paused_at !== null && row.paused_at !== undefined ? Number(row.paused_at) : now;
}

/** Deck mit allen Unterdecks, Notizen und Karten als geloescht markieren. */
export async function deleteDeckTree(ctx: DataContext, id: string): Promise<void> {
  const deckIds = await getDeckTreeIds(ctx.db, id);
  if (deckIds.length === 0) return;
  const marks = deckIds.map(() => '?').join(', ');
  const now = ctx.now();

  // Lektionen der Bereiche mit ihren Notizen und Karten - auch wenn diese in anderen Bereichen liegen
  const lessons = await ctx.db.getAllAsync<{ id: string }>(
    `SELECT id FROM lessons WHERE deleted_at IS NULL AND deck_id IN (${marks})`,
    deckIds,
  );
  for (const lesson of lessons) await deleteLesson(ctx, lesson.id);

  const cards = await ctx.db.getAllAsync<{ id: string }>(
    `SELECT id FROM cards WHERE deleted_at IS NULL AND deck_id IN (${marks})`,
    deckIds,
  );
  const notes = await ctx.db.getAllAsync<{ id: string }>(
    `SELECT id FROM notes WHERE deleted_at IS NULL AND deck_id IN (${marks})`,
    deckIds,
  );
  for (const card of cards) await markDeleted(ctx.db, 'cards', card.id, now);
  for (const note of notes) await markDeleted(ctx.db, 'notes', note.id, now);
  // Unterdecks zuerst (umgekehrte Reihenfolge des Baums)
  for (const deckId of [...deckIds].reverse()) await markDeleted(ctx.db, 'decks', deckId, now);
}
