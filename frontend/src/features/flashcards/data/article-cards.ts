// Article cards (improvement 14): vocabulary template "Artikel" (ord 2) asks only the article of a noun
// ("Pest" -> "die Pest"). The article game rates this card fully, so a wrong article no longer touches the
// card "Wort -> Bedeutung".
//
// Unlike the other templates the card exists only for a fitting noun (same rule as the game,
// study/games/article-game.ts): exactly one article, one capitalised word, not plural-only, and the noun does not
// appear with another article among all vocabulary notes. syncArticleCards brings every vocabulary note in line:
// - fitting, no card: create a new card (id derived from the note id, see articleCardId)
// - fitting, card deleted: restore it (learning state kept)
// - not fitting (any more), card present: mark it deleted
// Called after creating/editing a note, after an import and after a sync that pulled rows (covers existing nouns,
// notes sent with cards:send and notes from other devices).
//
// The derived id lets two devices create the same card offline without breaking the server rule
// unique (note_id, template_ord). An existing card is found by (note_id, template_ord), whatever its id.

import type { LocalDb } from '../db/local-db-types';
import { ARTICLE_TEMPLATE_ORD, SYSTEM_NOTE_TYPE_IDS } from '../db/system-note-types';
import { ambiguousNouns, nounOf } from '../study/games/article-game';
import { saveRows } from '../sync/local-write';
import type { SyncedTable } from '../db/schema';
import type { LocalRow } from '../sync/table-specs';
import type { DataContext } from './context';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// XOR masks for the last 12 hex digits of the note id (two halves of 24 bits): one-to-one, so no two notes get
// the same card id
const ID_MASKS = [0xa271c1, 0xe5a271];

/** Id of the article card of a note: the note id with the last group changed (non-UUID test ids: suffix). */
export function articleCardId(noteId: string): string {
  if (!UUID.test(noteId)) return `${noteId}-article`;
  const last = ID_MASKS.map((mask, i) => {
    const part = parseInt(noteId.slice(24 + i * 6, 30 + i * 6), 16);
    return (part ^ mask).toString(16).padStart(6, '0');
  });
  return `${noteId.slice(0, 24)}${last.join('')}`.toLowerCase();
}

function parseFields(json: string | null): Record<string, string> {
  try {
    return JSON.parse(json ?? '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

/** true: the note gets an article card (rule of the article game). */
export function fitsArticleCard(fields: Record<string, string>, ambiguous: Set<string>): boolean {
  const found = nounOf(fields);
  return found !== null && !found.pluralOnly && !ambiguous.has(found.noun);
}

export type ArticleCardChanges = { created: number; restored: number; deleted: number };

/** Create, restore or delete article cards so that exactly the fitting nouns have one. */
export async function syncArticleCards(
  ctx: Pick<DataContext, 'db' | 'organizationId' | 'now'>,
): Promise<ArticleCardChanges> {
  const changes: ArticleCardChanges = { created: 0, restored: 0, deleted: 0 };
  if (!(await hasArticleTemplate(ctx.db))) return changes;
  const notes = await ctx.db.getAllAsync<{ id: string; fields: string | null; deck_id: string }>(
    `SELECT n.id, n.fields,
            COALESCE((SELECT c.deck_id FROM cards c WHERE c.note_id = n.id AND c.deleted_at IS NULL
                      ORDER BY c.template_ord LIMIT 1), n.deck_id) AS deck_id
     FROM notes n WHERE n.deleted_at IS NULL AND n.note_type_id = ?`,
    [SYSTEM_NOTE_TYPE_IDS.vocabulary],
  );
  const fieldsOf = new Map(notes.map((n) => [n.id, parseFields(n.fields)]));
  const ambiguous = ambiguousNouns([...fieldsOf.values()]);
  const existing = await ctx.db.getAllAsync<LocalRow>(
    `SELECT c.* FROM cards c JOIN notes n ON n.id = c.note_id
     WHERE c.template_ord = ? AND n.note_type_id = ? AND n.deleted_at IS NULL`,
    [ARTICLE_TEMPLATE_ORD, SYSTEM_NOTE_TYPE_IDS.vocabulary],
  );
  const cardOf = new Map(existing.map((row) => [String(row.note_id), row]));

  const now = ctx.now();
  const items: { table: SyncedTable; row: LocalRow }[] = [];
  for (const note of notes) {
    const fits = fitsArticleCard(fieldsOf.get(note.id)!, ambiguous);
    const card = cardOf.get(note.id);
    if (fits && !card) {
      changes.created++;
      items.push({ table: 'cards', row: newArticleCard(ctx, note.id, note.deck_id, now) });
    } else if (fits && card && card.deleted_at !== null) {
      changes.restored++;
      items.push({ table: 'cards', row: { ...card, deleted_at: null } });
    } else if (!fits && card && card.deleted_at === null) {
      changes.deleted++;
      items.push({ table: 'cards', row: { ...card, deleted_at: now } });
    }
  }
  if (items.length > 0) await saveRows(ctx.db, items, now);
  return changes;
}

/** false until the template came with migration 13 (or from the server). */
async function hasArticleTemplate(db: LocalDb): Promise<boolean> {
  const row = await db.getFirstAsync<{ found: number }>(
    'SELECT 1 AS found FROM card_templates WHERE note_type_id = ? AND ord = ? AND deleted_at IS NULL',
    [SYSTEM_NOTE_TYPE_IDS.vocabulary, ARTICLE_TEMPLATE_ORD],
  );
  return row !== null;
}

function newArticleCard(ctx: Pick<DataContext, 'organizationId'>, noteId: string, deckId: string, now: number): LocalRow {
  return {
    id: articleCardId(noteId),
    organization_id: ctx.organizationId,
    note_id: noteId,
    template_ord: ARTICLE_TEMPLATE_ORD,
    deck_id: deckId,
    state: 0,
    due_at: now,
    last_review_at: null,
    stability: 0,
    stability_fast: 0,
    difficulty: 0,
    scheduled_days: 0,
    learning_step: 0,
    reps: 0,
    lapses: 0,
    suspended: 0,
    fsrs_model: 'fsrs-7',
    created_at: null,
    updated_at: null,
    deleted_at: null,
  };
}
