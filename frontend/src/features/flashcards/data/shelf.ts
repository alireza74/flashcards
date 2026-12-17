// Shelf ("Ablage", 17.12.2026, like Anki "suspend"): a card taken out of studying.
//
// A shelved card has cards.suspended = 1, so every study, count and statistics query already leaves it out.
// shelf_bin: 1 = komplett unnoetig, 2 = koennte sinnvoll sein, 3 = sinnvoll. shelf_seen_at orders a bin (oldest
// first); looking at a card while browsing sets it to now, so the card moves to the end of its bin.
// Taking a card back: suspended = 0, bin and seen time cleared. The FSRS state is never touched here and nothing is
// written to review_logs. All changes go through saveRow (synced, newer change wins).
// A card with suspended = 1 but no bin (e.g. from an older app) counts as bin 2.

import type { LocalDb } from '../db/local-db-types';
import { richTextToPlain } from '../study/rich-text';
import { saveRow } from '../sync/local-write';
import type { LocalRow } from '../sync/table-specs';
import type { DataContext } from './context';
import { getNoteTypeFields, type NoteTypeField } from './notes';

export type ShelfBin = 1 | 2 | 3;
export const SHELF_BINS: readonly ShelfBin[] = [1, 2, 3];
export const DEFAULT_SHELF_BIN: ShelfBin = 2;

export function isShelfBin(value: unknown): value is ShelfBin {
  return value === 1 || value === 2 || value === 3;
}

const BIN_SQL = `COALESCE(c.shelf_bin, ${DEFAULT_SHELF_BIN})`;
const SHELVED_SQL = 'c.deleted_at IS NULL AND c.suspended = 1';

async function updateCard(ctx: DataContext, cardId: string, change: (row: LocalRow) => LocalRow): Promise<void> {
  const row = await ctx.db.getFirstAsync<LocalRow>('SELECT * FROM cards WHERE id = ?', [cardId]);
  if (!row) throw new Error('card not found');
  await saveRow(ctx.db, 'cards', change(row), ctx.now());
}

/** Take a card out of studying and put it into a bin (at the end of the bin). */
export async function shelveCard(ctx: DataContext, cardId: string, bin: ShelfBin): Promise<void> {
  const now = ctx.now();
  await updateCard(ctx, cardId, (row) => ({ ...row, suspended: 1, shelf_bin: bin, shelf_seen_at: now }));
}

/** Move a shelved card to another bin (at the end of that bin). */
export async function setShelfBin(ctx: DataContext, cardId: string, bin: ShelfBin): Promise<void> {
  const now = ctx.now();
  await updateCard(ctx, cardId, (row) => ({ ...row, shelf_bin: bin, shelf_seen_at: now }));
}

/** Back into studying; the learning state is as before shelving (an overdue card is due at once). */
export async function unshelveCard(ctx: DataContext, cardId: string): Promise<void> {
  await updateCard(ctx, cardId, (row) => ({ ...row, suspended: 0, shelf_bin: null, shelf_seen_at: null }));
}

/** Card looked at while browsing a bin: it moves to the end of the bin. */
export async function markShelfSeen(ctx: DataContext, cardId: string): Promise<void> {
  const now = ctx.now();
  await updateCard(ctx, cardId, (row) => ({ ...row, shelf_seen_at: now }));
}

export type ShelfCounts = Record<ShelfBin, number>;

export async function countShelf(db: LocalDb): Promise<ShelfCounts> {
  const rows = await db.getAllAsync<{ bin: number; n: number }>(
    `SELECT ${BIN_SQL} AS bin, count(*) AS n FROM cards c WHERE ${SHELVED_SQL} GROUP BY bin`,
    [],
  );
  const counts: ShelfCounts = { 1: 0, 2: 0, 3: 0 };
  for (const row of rows) if (isShelfBin(row.bin)) counts[row.bin] = row.n;
  return counts;
}

export type ShelfItem = {
  cardId: string;
  noteId: string;
  /** first field of the note, plain text */
  title: string;
  /** deck name and card template, e.g. "Kapitel 3 - Wort vorne" */
  subtitle: string;
};

/** Cards of one bin in browsing order: least recently seen first. */
export async function listShelf(db: LocalDb, bin: ShelfBin): Promise<ShelfItem[]> {
  const rows = await db.getAllAsync<{
    card_id: string;
    note_id: string;
    fields: string;
    note_type_id: string;
    deck_name: string | null;
    template_name: string | null;
  }>(
    `SELECT c.id AS card_id, c.note_id, n.fields, n.note_type_id, d.name AS deck_name, t.name AS template_name
     FROM cards c
     JOIN notes n ON n.id = c.note_id
     LEFT JOIN decks d ON d.id = c.deck_id
     LEFT JOIN card_templates t ON t.note_type_id = n.note_type_id AND t.ord = c.template_ord
     WHERE ${SHELVED_SQL} AND n.deleted_at IS NULL AND ${BIN_SQL} = ?
     ORDER BY COALESCE(c.shelf_seen_at, 0), c.id`,
    [bin],
  );
  const fieldCache = new Map<string, NoteTypeField[]>();
  const items: ShelfItem[] = [];
  for (const row of rows) {
    if (!fieldCache.has(row.note_type_id)) fieldCache.set(row.note_type_id, await getNoteTypeFields(db, row.note_type_id));
    const order = fieldCache.get(row.note_type_id)!;
    const fields = JSON.parse(row.fields) as Record<string, string>;
    items.push({
      cardId: row.card_id,
      noteId: row.note_id,
      title: richTextToPlain(fields[order[0]?.field_key ?? ''] ?? ''),
      subtitle: [row.deck_name, row.template_name].filter(Boolean).join(' - '),
    });
  }
  return items;
}
