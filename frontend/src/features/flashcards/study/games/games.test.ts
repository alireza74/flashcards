/**
 * @jest-environment node
 */
// Games: article rule, selection, answers (wrong = "Nochmal" when learning).

import { createArea } from '../../data/areas';
import type { DataContext } from '../../data/context';
import { listChildDecks } from '../../data/decks';
import { createNote } from '../../data/notes';
import { SYSTEM_NOTE_TYPE_IDS } from '../../db/system-note-types';
import { createMigratedTestDb, type TestDb } from '../../test-helpers/node-local-db';
import { ambiguousNouns, articleGame, isPluralOnly, splitArticle } from './article-game';
import { pickGameQuestions, recordGameAnswer, type GameHistory } from './game';
import { recordTestAnswer } from '../test-mode';

const NOW = new Date(2026, 11, 10, 12, 0, 0).getTime();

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
  const vocabularyId = (await listChildDecks(ctx.db, rootId)).find((d) => d.kind === 'vocabulary')!.id;
  return { ctx, rootId, vocabularyId };
}

async function word(ctx: DataContext, deckId: string, text: string, meaning = 'm') {
  await createNote(ctx, {
    deckId,
    noteTypeId: SYSTEM_NOTE_TYPE_IDS.vocabulary,
    fields: { word: text, meaning, example: '' },
    level: 'C1',
    lang: 'de',
  });
}

describe('Artikel-Regel', () => {
  it('erkennt Artikel + ein Nomen, sonst nichts', () => {
    expect(splitArticle('die Pest')).toEqual({ article: 'die', noun: 'Pest' });
    expect(splitArticle(' das  <b>Kraftwerk</b> ')).toEqual({
      article: 'das',
      noun: 'Kraftwerk',
    });
    expect(splitArticle('die E-Mail')).toEqual({
      article: 'die',
      noun: 'E-Mail',
    });
    expect(splitArticle('der Ärger')).toEqual({
      article: 'der',
      noun: 'Ärger',
    });
    expect(splitArticle('die Frist einhalten')).toBeNull();
    expect(splitArticle('das soziale Umfeld')).toBeNull();
    expect(splitArticle('abbuchen')).toBeNull();
    expect(splitArticle('die laufen')).toBeNull();
  });

  it('Nur-Plural nur bei "(Plural)", nicht bei "(ohne Plural)"', () => {
    expect(isPluralOnly('- die Beschwerden (Plural): درد *Seit wann?*')).toBe(true);
    expect(isPluralOnly('- (ohne Plural): زنگ‌زدگی *Rost.*')).toBe(false);
    expect(isPluralOnly('- die Abbuchung, die Abbuchungen: برداشت')).toBe(false);
  });

  it('Woerter mit mehreren Artikeln sind mehrdeutig', () => {
    const all = [{ word: 'der See' }, { word: 'die See' }, { word: 'die Pest' }, { word: 'die Pest' }];
    expect([...ambiguousNouns(all)]).toEqual(['See']);
    const questions = articleGame.questions(
      [
        { cardId: 'c1', noteId: 'n1', fields: { word: 'die See' } },
        { cardId: 'c2', noteId: 'n2', fields: { word: 'die Pest' } },
        {
          cardId: 'c3',
          noteId: 'n3',
          fields: {
            word: 'die Wechseljahre',
            meaning: '- die Wechseljahre (Plural): x',
          },
        },
      ],
      all,
    );
    expect(questions).toEqual([
      {
        cardId: 'c2',
        noteId: 'n2',
        prompt: 'Pest',
        options: ['der', 'die', 'das'],
        correct: 'die',
        solution: 'die Pest',
      },
    ]);
  });
});

describe('Spiele - Auswahl und Antworten', () => {
  it('nur Vorwaertskarten passender Vokabeln, Anzahl, Mehrdeutigkeit ueber alle Decks', async () => {
    const { ctx, rootId, vocabularyId } = await setup();
    await word(ctx, vocabularyId, 'die Pest');
    await word(ctx, vocabularyId, 'das Kraftwerk');
    await word(ctx, vocabularyId, 'der Kreislauf');
    await word(ctx, vocabularyId, 'abbuchen');
    await word(ctx, vocabularyId, 'die See');
    const otherId = await createArea(ctx, {
      kind: 'language',
      name: 'Anderes',
      lang: 'de',
      subdeckNames: { vocabulary: 'Vokabeln' },
      defaultConfigName: 'Standard',
    });
    const otherVocabularyId = (await listChildDecks(ctx.db, otherId)).find((d) => d.kind === 'vocabulary')!.id;
    await word(ctx, otherVocabularyId, 'der See');

    const base = {
      deckId: rootId,
      count: null,
      scope: 'all' as const,
      level: null,
    };
    const questions = await pickGameQuestions(ctx.db, articleGame, base);
    expect(questions.map((q) => q.prompt).sort()).toEqual(['Kraftwerk', 'Kreislauf', 'Pest']);
    for (const q of questions) {
      const card = await ctx.db.getFirstAsync<{ template_ord: number }>('SELECT template_ord FROM cards WHERE id = ?', [
        q.cardId,
      ]);
      expect(card?.template_ord).toBe(0);
    }
    expect(await pickGameQuestions(ctx.db, articleGame, { ...base, count: 2 })).toHaveLength(2);
    expect(
      await pickGameQuestions(ctx.db, articleGame, {
        ...base,
        scope: 'learned',
      }),
    ).toHaveLength(0);
  });

  it('richtig: nur Testeintrag; falsch: Testeintrag und echte Antwort Nochmal', async () => {
    const { ctx, rootId, vocabularyId } = await setup();
    await word(ctx, vocabularyId, 'die Pest');
    await word(ctx, vocabularyId, 'das Kraftwerk');
    const questions = await pickGameQuestions(ctx.db, articleGame, {
      deckId: rootId,
      count: null,
      scope: 'all',
      level: null,
    });
    const pest = questions.find((q) => q.prompt === 'Pest')!;
    const kraftwerk = questions.find((q) => q.prompt === 'Kraftwerk')!;

    const right = await recordGameAnswer(ctx, 'articles', pest, 'die', 1000);
    expect(right.right).toBe(true);
    const wrong = await recordGameAnswer(ctx, 'articles', kraftwerk, 'der', 1000);
    expect(wrong.right).toBe(false);

    const logs = await ctx.db.getAllAsync<{
      card_id: string;
      rating: number;
      is_test: number;
      source: string | null;
    }>('SELECT card_id, rating, is_test, source FROM review_logs ORDER BY id', []);
    expect(logs).toEqual([
      { card_id: pest.cardId, rating: 3, is_test: 1, source: 'game:articles' },
      { card_id: kraftwerk.cardId, rating: 1, is_test: 1, source: 'game:articles' },
      { card_id: kraftwerk.cardId, rating: 1, is_test: 0, source: null },
    ]);
    const states = await ctx.db.getAllAsync<{ id: string; state: number }>(
      'SELECT id, state FROM cards WHERE id IN (?, ?)',
      [pest.cardId, kraftwerk.cardId],
    );
    expect(states.find((c) => c.id === pest.cardId)?.state).toBe(0); // unchanged
    expect(states.find((c) => c.id === kraftwerk.cardId)?.state).not.toBe(0); // now in learning
  });

  it('Spielverlauf: noch nicht gespielt / schon gespielt / zuletzt falsch', async () => {
    const { ctx, rootId, vocabularyId } = await setup();
    await word(ctx, vocabularyId, 'die Pest');
    await word(ctx, vocabularyId, 'das Kraftwerk');
    await word(ctx, vocabularyId, 'der Kreislauf');
    const prompts = async (history: GameHistory) =>
      (
        await pickGameQuestions(ctx.db, articleGame, {
          deckId: rootId,
          count: null,
          scope: 'all',
          level: null,
          history,
        })
      )
        .map((q) => q.prompt)
        .sort();
    const all = await pickGameQuestions(ctx.db, articleGame, {
      deckId: rootId,
      count: null,
      scope: 'all',
      level: null,
    });
    const byPrompt = (prompt: string) => all.find((q) => q.prompt === prompt)!;

    expect(await prompts('unplayed')).toEqual(['Kraftwerk', 'Kreislauf', 'Pest']);
    await recordGameAnswer(ctx, 'articles', byPrompt('Pest'), 'die', 1000);
    await recordGameAnswer(ctx, 'articles', byPrompt('Kraftwerk'), 'der', 1000);
    // a test answer is not a game answer
    await recordTestAnswer(ctx, byPrompt('Kreislauf').cardId, false, 1000);

    expect(await prompts('all')).toEqual(['Kraftwerk', 'Kreislauf', 'Pest']);
    expect(await prompts('unplayed')).toEqual(['Kreislauf']);
    expect(await prompts('played')).toEqual(['Kraftwerk', 'Pest']);
    expect(await prompts('wrong')).toEqual(['Kraftwerk']);

    // right again later: no longer "last answer wrong"
    const later = ctx.now() + 60_000;
    await recordGameAnswer({ ...ctx, now: () => later }, 'articles', byPrompt('Kraftwerk'), 'das', 1000);
    expect(await prompts('wrong')).toEqual([]);
  });
});
