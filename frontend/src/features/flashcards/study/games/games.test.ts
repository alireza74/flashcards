/**
 * @jest-environment node
 */
// Games: article rule, selection of the article card, answers (article game: full rating; practice games:
// test entry, wrong learned card "Nochmal").

import { createArea } from '../../data/areas';
import type { DataContext } from '../../data/context';
import { listChildDecks } from '../../data/decks';
import { createNote } from '../../data/notes';
import { ARTICLE_TEMPLATE_ORD, SYSTEM_NOTE_TYPE_IDS } from '../../db/system-note-types';
import { createMigratedTestDb, type TestDb } from '../../test-helpers/node-local-db';
import { ambiguousNouns, articleGame, nounOf } from './article-game';
import { hasVocabularyCards, pickGameQuestions, recordGameAnswer, type Game, type GameHistory } from './game';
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
  it('alte Notizen: Artikel + ein Nomen, sonst nichts', () => {
    expect(nounOf({ word: 'die Pest' })).toEqual({ article: 'die', noun: 'Pest', pluralOnly: false });
    expect(nounOf({ word: ' das  <b>Kraftwerk</b> ' })).toMatchObject({ article: 'das', noun: 'Kraftwerk' });
    expect(nounOf({ word: 'die E-Mail' })).toMatchObject({ article: 'die', noun: 'E-Mail' });
    expect(nounOf({ word: 'der Ärger' })).toMatchObject({ article: 'der', noun: 'Ärger' });
    expect(nounOf({ word: 'die Frist einhalten' })).toBeNull();
    expect(nounOf({ word: 'das soziale Umfeld' })).toBeNull();
    expect(nounOf({ word: 'abbuchen' })).toBeNull();
    expect(nounOf({ word: 'die laufen' })).toBeNull();
    expect(nounOf({ word: 'der/die Angestellte' })).toBeNull();
  });

  it('alte Notizen: Nur-Plural bei "(Plural)" und "(nur Plural)", nicht bei "(ohne Plural)"', () => {
    expect(nounOf({ word: 'die Beschwerden', meaning: '- die Beschwerden (Plural): درد *Seit wann?*' })?.pluralOnly).toBe(true);
    expect(nounOf({ word: 'die Klamotten', meaning: '- (nur Plural, umgangssprachlich): لباس' })?.pluralOnly).toBe(true);
    expect(nounOf({ word: 'der Rost', meaning: '- (ohne Plural): زنگ‌زدگی *Rost.*' })?.pluralOnly).toBe(false);
    expect(nounOf({ word: 'die Abbuchung', meaning: '- die Abbuchung, die Abbuchungen: برداشت' })?.pluralOnly).toBe(false);
  });

  it('neue Felder: Artikel, Wortart, Plural', () => {
    expect(nounOf({ article: 'die', word: 'Filiale', word_class: 'noun', sense1_translation: 'x' })).toEqual({
      article: 'die',
      noun: 'Filiale',
      pluralOnly: false,
    });
    expect(nounOf({ article: 'die', word: 'Wechseljahre', plural: 'nur Plural' })?.pluralOnly).toBe(true);
    expect(nounOf({ article: 'der/das', word: 'Teil', word_class: 'noun' })).toBeNull();
    expect(nounOf({ word: 'Zeit lassen', word_class: 'phrase' })).toBeNull();
    // neue Felder gelten, auch wenn word noch alt aussieht
    expect(nounOf({ word: 'blasen', word_class: 'verb', meaning: '' })).toBeNull();
  });

  it('Woerter mit mehreren Artikeln sind mehrdeutig', () => {
    const all: Record<string, string>[] = [{ word: 'der See' }, { article: 'die', word: 'See' }, { word: 'die Pest' }, { word: 'die Pest' }];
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

describe('Spiele - Buch mit Vokabeln', () => {
  it('erkennt Vokabelkarten im Deck und in Unterdecks, nicht in anderen Karten', async () => {
    const { ctx, rootId, vocabularyId } = await setup();
    expect(await hasVocabularyCards(ctx.db, rootId)).toBe(false);
    await createNote(ctx, {
      deckId: vocabularyId,
      noteTypeId: SYSTEM_NOTE_TYPE_IDS.basic,
      fields: { front: 'f', back: 'b' },
      level: null,
      lang: 'de',
    });
    expect(await hasVocabularyCards(ctx.db, rootId)).toBe(false);
    await word(ctx, vocabularyId, 'die Pest');
    expect(await hasVocabularyCards(ctx.db, rootId)).toBe(true);
    expect(await hasVocabularyCards(ctx.db, vocabularyId)).toBe(true);
  });
});

describe('Spiele - Auswahl und Antworten', () => {
  it('nur Artikel-Karten passender Vokabeln, Anzahl, Mehrdeutigkeit ueber alle Decks', async () => {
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
      expect(card?.template_ord).toBe(ARTICLE_TEMPLATE_ORD);
    }
    expect(await pickGameQuestions(ctx.db, articleGame, { ...base, count: 2 })).toHaveLength(2);
    expect(
      await pickGameQuestions(ctx.db, articleGame, {
        ...base,
        scope: 'learned',
      }),
    ).toHaveLength(0);
  });

  it('Artikel-Spiel: volle Bewertung der Artikel-Karte, Bedeutungskarte bleibt unveraendert', async () => {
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

    const right = await recordGameAnswer(ctx, articleGame, pest, 'die', 1000);
    expect(right).toMatchObject({ right: true, relearned: false });
    const wrong = await recordGameAnswer(ctx, articleGame, kraftwerk, 'der', 1000);
    expect(wrong).toMatchObject({ right: false, relearned: true });

    const logs = await ctx.db.getAllAsync<{ card_id: string; rating: number; is_test: number; source: string | null }>(
      'SELECT card_id, rating, is_test, source FROM review_logs ORDER BY id',
      [],
    );
    expect(logs).toEqual([
      { card_id: pest.cardId, rating: 3, is_test: 0, source: 'game:articles' },
      { card_id: kraftwerk.cardId, rating: 1, is_test: 0, source: 'game:articles' },
    ]);
    const cards = await ctx.db.getAllAsync<{ id: string; template_ord: number; state: number; reps: number }>(
      'SELECT id, template_ord, state, reps FROM cards WHERE deleted_at IS NULL',
      [],
    );
    for (const card of cards) {
      if (card.id === pest.cardId || card.id === kraftwerk.cardId) {
        expect(card.template_ord).toBe(ARTICLE_TEMPLATE_ORD);
        expect(card.state).toBe(1); // new -> learning
        expect(card.reps).toBe(1);
      } else {
        expect(card).toMatchObject({ state: 0, reps: 0 }); // meaning cards untouched
      }
    }
  });

  it('Uebungsspiel (rating practice): Testeintrag, bei gelernter Karte zusaetzlich Nochmal', async () => {
    const { ctx, rootId, vocabularyId } = await setup();
    const practice: Game = { ...articleGame, templateOrd: 0, rating: 'practice' };
    await word(ctx, vocabularyId, 'die Pest');
    await word(ctx, vocabularyId, 'das Kraftwerk');
    await word(ctx, vocabularyId, 'der Kreislauf');
    const questions = await pickGameQuestions(ctx.db, practice, {
      deckId: rootId,
      count: null,
      scope: 'all',
      level: null,
    });
    const pest = questions.find((q) => q.prompt === 'Pest')!;
    const kraftwerk = questions.find((q) => q.prompt === 'Kraftwerk')!;
    const kreislauf = questions.find((q) => q.prompt === 'Kreislauf')!;
    // Kreislauf already learned (review card); Kraftwerk stays new
    await ctx.db.runAsync(
      'UPDATE cards SET state = 2, scheduled_days = 30, stability = 30, stability_fast = 30, difficulty = 5, reps = 4, last_review_at = ?, due_at = ? WHERE id = ?',
      [NOW - 30 * 86_400_000, NOW + 5 * 86_400_000, kreislauf.cardId],
    );

    expect((await recordGameAnswer(ctx, practice, pest, 'die', 1000)).right).toBe(true);
    expect(await recordGameAnswer(ctx, practice, kraftwerk, 'der', 1000)).toMatchObject({ right: false, relearned: false });
    expect(await recordGameAnswer(ctx, practice, kreislauf, 'die', 1000)).toMatchObject({ right: false, relearned: true });

    const logs = await ctx.db.getAllAsync<{ card_id: string; rating: number; is_test: number; source: string | null }>(
      'SELECT card_id, rating, is_test, source FROM review_logs ORDER BY id',
      [],
    );
    expect(logs).toEqual([
      { card_id: pest.cardId, rating: 3, is_test: 1, source: 'game:articles' },
      { card_id: kraftwerk.cardId, rating: 1, is_test: 1, source: 'game:articles' },
      { card_id: kreislauf.cardId, rating: 1, is_test: 1, source: 'game:articles' },
      { card_id: kreislauf.cardId, rating: 1, is_test: 0, source: null },
    ]);
    const states = await ctx.db.getAllAsync<{ id: string; state: number }>(
      'SELECT id, state FROM cards WHERE id IN (?, ?, ?)',
      [pest.cardId, kraftwerk.cardId, kreislauf.cardId],
    );
    expect(states.find((c) => c.id === pest.cardId)?.state).toBe(0);
    expect(states.find((c) => c.id === kraftwerk.cardId)?.state).toBe(0);
    expect(states.find((c) => c.id === kreislauf.cardId)?.state).toBe(3);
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
    await recordGameAnswer(ctx, articleGame, byPrompt('Pest'), 'die', 1000);
    await recordGameAnswer(ctx, articleGame, byPrompt('Kraftwerk'), 'der', 1000);
    // a test answer is not a game answer
    await recordTestAnswer(ctx, byPrompt('Kreislauf').cardId, false, 1000);

    expect(await prompts('all')).toEqual(['Kraftwerk', 'Kreislauf', 'Pest']);
    expect(await prompts('unplayed')).toEqual(['Kreislauf']);
    expect(await prompts('played')).toEqual(['Kraftwerk', 'Pest']);
    expect(await prompts('wrong')).toEqual(['Kraftwerk']);

    // right again later: no longer "last answer wrong"
    const later = ctx.now() + 60_000;
    await recordGameAnswer({ ...ctx, now: () => later }, articleGame, byPrompt('Kraftwerk'), 'das', 1000);
    expect(await prompts('wrong')).toEqual([]);
  });
});
