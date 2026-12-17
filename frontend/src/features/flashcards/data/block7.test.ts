/**
 * @jest-environment node
 */
// Block 7: own article card per noun (improvement 14): template, creation rule, existing notes, test mode.

import { LOCAL_DB_MIGRATIONS } from '../db/schema';
import { ARTICLE_TEMPLATE_ORD, SYSTEM_NOTE_TYPE_IDS } from '../db/system-note-types';
import { pickTestCards } from '../study/test-mode';
import { createMigratedTestDb, type TestDb } from '../test-helpers/node-local-db';
import { cardRow, vocabularyNoteRow } from '../test-helpers/rows';
import { upsertLocalRow } from '../sync/local-write';
import { createArea } from './areas';
import { articleCardId, syncArticleCards } from './article-cards';
import type { DataContext } from './context';
import { listChildDecks } from './decks';
import { createNote, deleteNote, updateNote } from './notes';

const NOW = new Date(2026, 11, 17, 12, 0, 0).getTime();

async function setup() {
  let counter = 0;
  const ctx: DataContext & { db: TestDb } = {
    db: await createMigratedTestDb(),
    organizationId: 'org-1',
    newId: () => `id-${String(++counter).padStart(5, '0')}`,
    now: () => NOW,
  };
  const rootId = await createArea(ctx, {
    kind: 'language',
    name: 'Deutsch',
    lang: 'de',
    subdeckNames: { vocabulary: 'Vokabeln' },
    defaultConfigName: 'Standard',
  });
  const deckId = (await listChildDecks(ctx.db, rootId)).find((d) => d.kind === 'vocabulary')!.id;
  return { ctx, rootId, deckId };
}

function vocabulary(ctx: DataContext, deckId: string, fields: Record<string, string>) {
  return createNote(ctx, { deckId, noteTypeId: SYSTEM_NOTE_TYPE_IDS.vocabulary, fields, level: 'B1', lang: 'de' });
}

type CardInfo = { id: string; template_ord: number; deleted_at: number | null; state: number; reps: number };

function cardsOf(db: TestDb, noteId: string): Promise<CardInfo[]> {
  return db.getAllAsync<CardInfo>(
    'SELECT id, template_ord, deleted_at, state, reps FROM cards WHERE note_id = ? ORDER BY template_ord',
    [noteId],
  );
}

describe('Block 7 - Vorlage Artikel', () => {
  it('Migration 13 legt die Vorlage an, gleich wie die Server-Migration', async () => {
    const { ctx } = await setup();
    const row = await ctx.db.getFirstAsync<{ id: string; name: string; front_template: string; back_template: string }>(
      'SELECT id, name, front_template, back_template FROM card_templates WHERE note_type_id = ? AND ord = ?',
      [SYSTEM_NOTE_TYPE_IDS.vocabulary, ARTICLE_TEMPLATE_ORD],
    );
    expect(row).toEqual({
      id: '00000000-0000-4000-8000-000000000307',
      name: 'Artikel',
      front_template: '{{word}}',
      back_template: '{{article}} {{word}}',
    });
    expect(LOCAL_DB_MIGRATIONS.length).toBeGreaterThanOrEqual(13);
    // migration 1 does not insert it (shipped migrations unchanged)
    expect(LOCAL_DB_MIGRATIONS[0]).not.toContain('000000000307');

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require('node:fs') as { readFileSync(path: string, encoding: string): string };
    const sql = fs.readFileSync(
      `${__dirname}/../../../../../backend/supabase/migrations/20261217100000_vocabulary_article_template.sql`,
      'utf8',
    );
    expect(sql).toContain(
      `('00000000-0000-4000-8000-000000000307', null, '${SYSTEM_NOTE_TYPE_IDS.vocabulary}', 2, 'Artikel', '{{word}}', '{{article}} {{word}}')`,
    );
  });

  it('Karten-ID aus der Notiz-ID: fest, gueltige UUID, je Notiz verschieden', () => {
    const a = articleCardId('3f2b8c4e-1d2a-4b7c-9e0f-0123456789ab');
    expect(a).toBe(articleCardId('3F2B8C4E-1D2A-4B7C-9E0F-0123456789AB'));
    expect(a).toMatch(/^3f2b8c4e-1d2a-4b7c-9e0f-[0-9a-f]{12}$/);
    expect(a).not.toBe('3f2b8c4e-1d2a-4b7c-9e0f-0123456789ab');
    expect(articleCardId('3f2b8c4e-1d2a-4b7c-9e0f-0123456789ac')).not.toBe(a);
  });
});

describe('Block 7 - Artikel-Karte nur fuer passende Nomen', () => {
  it('neue Notizen: Nomen bekommt drei Karten, sonst zwei', async () => {
    const { ctx, deckId } = await setup();
    const noun = await vocabulary(ctx, deckId, { article: 'die', word: 'Pest', word_class: 'noun' });
    const verb = await vocabulary(ctx, deckId, { word: 'abbuchen', word_class: 'verb' });
    const pluralOnly = await vocabulary(ctx, deckId, { article: 'die', word: 'Leute', plural: 'nur Plural' });
    const legacy = await vocabulary(ctx, deckId, { word: 'das Kraftwerk', meaning: 'x' });
    expect((await cardsOf(ctx.db, noun)).map((c) => c.template_ord)).toEqual([0, 1, 2]);
    expect((await cardsOf(ctx.db, noun))[2].id).toBe(articleCardId(noun));
    expect((await cardsOf(ctx.db, verb)).map((c) => c.template_ord)).toEqual([0, 1]);
    expect((await cardsOf(ctx.db, pluralOnly)).map((c) => c.template_ord)).toEqual([0, 1]);
    expect((await cardsOf(ctx.db, legacy)).map((c) => c.template_ord)).toEqual([0, 1, 2]);
    // other note types: one card per template as before
    const basic = await createNote(ctx, {
      deckId,
      noteTypeId: SYSTEM_NOTE_TYPE_IDS.basicReverse,
      fields: { front: 'f', back: 'b' },
      level: null,
      lang: 'de',
    });
    expect((await cardsOf(ctx.db, basic)).map((c) => c.template_ord)).toEqual([0, 1]);
  });

  it('Aendern: kein Nomen mehr = Karte geloescht; wieder Nomen = dieselbe Karte mit Lernstand zurueck', async () => {
    const { ctx, deckId } = await setup();
    const id = await vocabulary(ctx, deckId, { article: 'die', word: 'Pest', word_class: 'noun' });
    const articleId = articleCardId(id);
    await ctx.db.runAsync('UPDATE cards SET state = 2, reps = 5 WHERE id = ?', [articleId]);

    await updateNote(ctx, id, { fields: { word: 'pesten', word_class: 'verb' }, level: 'B1' });
    expect((await cardsOf(ctx.db, id))[2]).toMatchObject({ id: articleId, deleted_at: NOW });

    await updateNote(ctx, id, { fields: { article: 'die', word: 'Pest', word_class: 'noun' }, level: 'B1' });
    expect((await cardsOf(ctx.db, id))[2]).toMatchObject({ id: articleId, deleted_at: null, state: 2, reps: 5 });
  });

  it('Nomen mit zwei Artikeln: keine Karte; nach Loeschen des anderen wieder eindeutig', async () => {
    const { ctx, deckId } = await setup();
    const masculine = await vocabulary(ctx, deckId, { word: 'der See', meaning: 'lake' });
    expect((await cardsOf(ctx.db, masculine)).map((c) => c.template_ord)).toEqual([0, 1, 2]);
    const feminine = await vocabulary(ctx, deckId, { article: 'die', word: 'See', word_class: 'noun' });
    expect((await cardsOf(ctx.db, feminine)).map((c) => c.template_ord)).toEqual([0, 1]);
    expect((await cardsOf(ctx.db, masculine))[2].deleted_at).toBe(NOW);

    await deleteNote(ctx, feminine);
    expect((await cardsOf(ctx.db, masculine))[2].deleted_at).toBeNull();
  });

  it('vorhandene Notizen (z. B. cards:send, nur Karte 0): Karte im Deck der vorhandenen Karte, einmalig', async () => {
    const { ctx, rootId, deckId } = await setup();
    await upsertLocalRow(ctx.db, 'notes', { ...vocabularyNoteRow('n-1', 'org-1', deckId, 'die Pest'), created_at: 1, updated_at: 1 });
    await upsertLocalRow(ctx.db, 'cards', { ...cardRow('c-1', 'org-1', 'n-1', rootId), created_at: 1, updated_at: 1 });
    await upsertLocalRow(ctx.db, 'notes', { ...vocabularyNoteRow('n-2', 'org-1', deckId, 'gehen'), created_at: 1, updated_at: 1 });

    expect(await syncArticleCards(ctx)).toEqual({ created: 1, restored: 0, deleted: 0 });
    const card = await ctx.db.getFirstAsync<{ id: string; deck_id: string; state: number }>(
      'SELECT id, deck_id, state FROM cards WHERE note_id = ? AND template_ord = ?',
      ['n-1', ARTICLE_TEMPLATE_ORD],
    );
    expect(card).toEqual({ id: articleCardId('n-1'), deck_id: rootId, state: 0 });
    const outbox = await ctx.db.getFirstAsync<{ n: number }>(
      "SELECT count(*) AS n FROM sync_outbox WHERE table_name = 'cards' AND row_id = ?",
      [articleCardId('n-1')],
    );
    expect(outbox?.n).toBe(1);
    expect(await syncArticleCards(ctx)).toEqual({ created: 0, restored: 0, deleted: 0 });
  });

  it('vorhandene Artikel-Karte mit anderer ID (alte App) wird genutzt, keine zweite angelegt', async () => {
    const { ctx, deckId } = await setup();
    await upsertLocalRow(ctx.db, 'notes', { ...vocabularyNoteRow('n-1', 'org-1', deckId, 'die Pest'), created_at: 1, updated_at: 1 });
    await upsertLocalRow(ctx.db, 'cards', {
      ...cardRow('other-id', 'org-1', 'n-1', deckId),
      template_ord: ARTICLE_TEMPLATE_ORD,
      created_at: 1,
      updated_at: 1,
    });
    expect(await syncArticleCards(ctx)).toEqual({ created: 0, restored: 0, deleted: 0 });
  });

  it('Test nimmt keine Artikel-Karten', async () => {
    const { ctx, rootId, deckId } = await setup();
    await vocabulary(ctx, deckId, { article: 'die', word: 'Pest', word_class: 'noun' });
    const cards = await pickTestCards(
      ctx.db,
      { deckId: rootId, count: null, scope: 'all', level: null, direction: 'cards' },
      () => 0.5,
      NOW,
    );
    expect(cards).toHaveLength(1);
    expect(cards[0].template_ord).not.toBe(ARTICLE_TEMPLATE_ORD);
  });
});
