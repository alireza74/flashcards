// Setup "Was moechtest du lernen?" (screens/setup-screen.tsx): creates shelf and book in a department
// (createSetupBook). Since 17.12.2026 there is one model only: the library (improvement 35).
// createArea (area without library level) has no entry in the app any more; the tests still use it as a
// fixture for decks outside the library, which the app keeps showing for old data.

import { saveRow } from '../sync/local-write';
import type { DataContext } from './context';
import { createConfig, createDeck, ensureDefaultConfig, setBookState, type DeckKind } from './decks';

export type SetupBookInput = {
  /** existing department, or position in departmentNames when the library has no departments yet */
  department: { id: string } | { index: number };
  /** names of the fixed departments in the app language; used only when none exist */
  departmentNames: string[];
  /** existing shelf of the department, or the name of a new one */
  shelf: { id: string } | { name: string };
  bookName: string;
};

/** Creates the fixed departments (only when none exist), the shelf if new and the book; the book goes on the desk. */
export async function createSetupBook(ctx: DataContext, input: SetupBookInput): Promise<string> {
  let departmentId: string;
  if ('id' in input.department) {
    departmentId = input.department.id;
  } else {
    const existing = await ctx.db.getFirstAsync<{ id: string }>(
      "SELECT id FROM decks WHERE parent_id IS NULL AND tier = 'department' AND deleted_at IS NULL LIMIT 1",
      [],
    );
    if (existing) throw new Error('departments exist already');
    const ids: string[] = [];
    for (const [position, name] of input.departmentNames.entries()) {
      const id = ctx.newId();
      await saveRow(
        ctx.db,
        'decks',
        {
          id,
          organization_id: ctx.organizationId,
          parent_id: null,
          name,
          kind: 'general',
          lang: null,
          config_id: null,
          position,
          tier: 'department',
          on_desk: 0,
          is_open: 1,
          paused_at: null,
          created_at: null,
          updated_at: null,
          deleted_at: null,
        },
        ctx.now(),
      );
      ids.push(id);
    }
    const chosen = ids[input.department.index];
    if (!chosen) throw new Error('department index out of range');
    departmentId = chosen;
  }
  const shelfId =
    'id' in input.shelf
      ? input.shelf.id
      : await createDeck(ctx, { name: input.shelf.name, parentId: departmentId, kind: 'general', lang: null }, null);
  const bookId = await createDeck(ctx, { name: input.bookName, parentId: shelfId, kind: 'general', lang: null }, null);
  await setBookState(ctx, bookId, 'learning');
  return bookId;
}

export type AreaKind = 'language' | 'subject' | 'exam' | 'free';

/** Sprachen zur Auswahl (BCP 47). Anzeigename kommt aus den Texten flashcards.languages.<code>. */
export const AREA_LANGUAGES = ['de', 'en', 'fa', 'fr', 'es', 'it', 'tr', 'ar'] as const;

/** Unterdecks eines Sprachbereichs; Namen kommen aus den Texten flashcards.deckKinds.<kind>. */
export const LANGUAGE_SUBDECKS: DeckKind[] = ['vocabulary', 'phrases', 'grammar'];

/** Vorgabe "neu pro Tag" je Unterdeck eines Sprachbereichs (eigene Lernoptionen je Unterdeck). */
export const LANGUAGE_NEW_PER_DAY: Partial<Record<DeckKind, number>> = { vocabulary: 20, grammar: 10, phrases: 5 };

export type AreaInput = {
  kind: AreaKind;
  /** Anzeigename des Bereichs (z. B. "Englisch", "Mathe") */
  name: string;
  /** nur bei Sprache */
  lang: string | null;
  /** Namen der Unterdecks in der aktuellen Sprache der App (nur bei Sprache) */
  subdeckNames?: Partial<Record<DeckKind, string>>;
  /** Name der Standard-Lernoptionen, falls sie angelegt werden */
  defaultConfigName: string;
};

/** Legt den Bereich an und liefert die ID des obersten Decks. */
export async function createArea(ctx: DataContext, input: AreaInput): Promise<string> {
  const configId = await ensureDefaultConfig(ctx, input.defaultConfigName);
  const rootId = await createDeck(
    ctx,
    {
      name: input.name,
      parentId: null,
      kind: 'general',
      lang: input.kind === 'language' ? input.lang : null,
    },
    configId,
  );
  if (input.kind === 'language') {
    for (const kind of LANGUAGE_SUBDECKS) {
      const name = input.subdeckNames?.[kind] ?? kind;
      const subdeckConfigId = await createConfig(ctx, `${input.name} › ${name}`, {
        new_per_day: LANGUAGE_NEW_PER_DAY[kind] ?? 20,
      });
      await createDeck(
        ctx,
        {
          name,
          parentId: rootId,
          kind,
          lang: input.lang,
        },
        subdeckConfigId,
      );
    }
  }
  return rootId;
}
