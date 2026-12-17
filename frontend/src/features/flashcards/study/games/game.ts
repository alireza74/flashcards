// Games built from vocabulary cards (route /games?deck=<id>, screens/game-screen.tsx).
//
// Rule (improvement 14): a game changes only the card whose knowledge it asks.
// Frame shared by every game:
// - Selection: deck with subdecks, notes of type Vokabel, the card of the game's template (Game.templateOrd),
//   optional scope (learned / box) and level, random order, requested count.
// - Each game is a small rule (Game.questions): which notes fit, what is shown, the answer buttons and the
//   correct answer. Notes that do not fit are skipped.
// - Answers, by Game.rating:
//   - 'full': the game asks everything the card asks (article game, its own card "Artikel", data/article-cards.ts).
//     A real answer like in learning: right = "Gut", wrong = "Nochmal" (is_test = 0, source 'game:<id>'); it counts
//     as learning, also for new cards.
//   - 'practice': like the test mode a review_logs entry with is_test = 1 (card unchanged) and source
//     'game:<id>'. A wrong answer on an already learned card is additionally a real answer "Nochmal"
//     (relearnCards); new cards stay new (no daily new limit used).
//   Inside the game the card is not asked again. Cards of unread lessons are left out (study/lesson-lock.ts).
// - History filter: cards of this game not played yet / played / last answer wrong (review_logs.source).

import { getDeckTreeIds } from '../../data/decks';
import type { DataContext } from '../../data/context';
import type { Level } from '../../data/notes';
import type { LocalDb, SqlValue } from '../../db/local-db-types';
import { SYSTEM_NOTE_TYPE_IDS } from '../../db/system-note-types';
import { unlockedCardSql } from '../lesson-lock';
import { DEFAULT_CONFIG, loadStudyCardById, type DeckConfig } from '../queue';
import { answerCard, schedulerConfigOf } from '../review';
import { recordTestAnswer, relearnCards, SCOPE_CONDITIONS, shuffle, type TestScope } from '../test-mode';
import { articleGame } from './article-game';

export type GameId = 'articles';

export type Fields = Record<string, string>;

/** A vocabulary note offered to a game: its card of the game's template and its fields. */
export type GameNote = { cardId: string; noteId: string; fields: Fields };

export type GameQuestion = {
  cardId: string;
  noteId: string;
  /** Text shown large, e.g. "Pest". */
  prompt: string;
  /** Answer buttons in display order, e.g. ["der", "die", "das"]. */
  options: string[];
  correct: string;
  /** Full solution for the result list, e.g. "die Pest". */
  solution: string;
};

export type Game = {
  id: GameId;
  /** template of the vocabulary card the game asks (and rates) */
  templateOrd: number;
  /** 'full' = real answer Gut/Nochmal on that card; 'practice' = test entry, wrong learned card "Nochmal" */
  rating: 'full' | 'practice';
  /**
   * Questions for the selected notes. `allVocabulary` holds the fields of every vocabulary note of the user
   * (all decks), for rules that must look beyond the selection (e.g. the same word with two articles).
   */
  questions: (notes: GameNote[], allVocabulary: Fields[]) => GameQuestion[];
};

export const GAMES: Game[] = [articleGame];

export function getGame(id: GameId): Game {
  const game = GAMES.find((g) => g.id === id);
  if (!game) throw new Error(`unknown game ${id}`);
  return game;
}

/** Game history of a card: all / never played / played / last answer in this game was wrong. */
export type GameHistory = 'all' | 'unplayed' | 'played' | 'wrong';

export const GAME_HISTORIES: GameHistory[] = ['all', 'unplayed', 'played', 'wrong'];

/** review_logs.source of a game's answers. */
export function gameSource(id: GameId): string {
  return `game:${id}`;
}

const HISTORY_CONDITIONS: Record<GameHistory, string | null> = {
  all: null,
  unplayed: 'NOT EXISTS (SELECT 1 FROM review_logs r WHERE r.card_id = c.id AND r.source = ?)',
  played: 'EXISTS (SELECT 1 FROM review_logs r WHERE r.card_id = c.id AND r.source = ?)',
  wrong: `(SELECT r.rating FROM review_logs r WHERE r.card_id = c.id AND r.source = ?
           ORDER BY r.reviewed_at DESC, r.id DESC LIMIT 1) = 1`,
};

export type GameOptions = {
  deckId: string;
  /** null = all fitting notes */
  count: number | null;
  scope: TestScope;
  level: Level | null;
  /** Missing = all */
  history?: GameHistory;
};

function parseFields(json: string | null): Fields {
  try {
    return JSON.parse(json ?? '{}') as Fields;
  } catch {
    return {};
  }
}

/** True if the deck or one of its subdecks holds a vocabulary card (the book page shows "Spielen" only then). */
export async function hasVocabularyCards(db: LocalDb, deckId: string): Promise<boolean> {
  const deckIds = await getDeckTreeIds(db, deckId);
  if (deckIds.length === 0) return false;
  const row = await db.getFirstAsync<{ found: number }>(
    `SELECT 1 AS found FROM cards c JOIN notes n ON n.id = c.note_id
     WHERE c.deleted_at IS NULL AND n.deleted_at IS NULL AND n.note_type_id = ?
       AND c.deck_id IN (${deckIds.map(() => '?').join(', ')})
     LIMIT 1`,
    [SYSTEM_NOTE_TYPE_IDS.vocabulary, ...deckIds],
  );
  return row !== null;
}

/** All questions of the game for the selection, shuffled; count applies after the rule filtered. */
export async function pickGameQuestions(
  db: LocalDb,
  game: Game,
  options: GameOptions,
  random: () => number = Math.random,
): Promise<GameQuestion[]> {
  const deckIds = await getDeckTreeIds(db, options.deckId);
  if (deckIds.length === 0) return [];
  const parts = [
    'c.deleted_at IS NULL',
    'c.suspended = 0',
    'c.template_ord = ?',
    'n.deleted_at IS NULL',
    'n.note_type_id = ?',
    `c.deck_id IN (${deckIds.map(() => '?').join(', ')})`,
    unlockedCardSql('c'),
  ];
  const params: SqlValue[] = [game.templateOrd, SYSTEM_NOTE_TYPE_IDS.vocabulary, ...deckIds];
  const scope = SCOPE_CONDITIONS[options.scope];
  if (scope) parts.push(scope);
  if (options.level) {
    parts.push('n.level = ?');
    params.push(options.level);
  }
  const history = HISTORY_CONDITIONS[options.history ?? 'all'];
  if (history) {
    parts.push(history);
    params.push(gameSource(game.id));
  }
  const rows = await db.getAllAsync<{
    card_id: string;
    note_id: string;
    fields: string;
  }>(
    `SELECT c.id AS card_id, c.note_id, n.fields FROM cards c JOIN notes n ON n.id = c.note_id
     WHERE ${parts.join(' AND ')}`,
    params,
  );
  const all = await db.getAllAsync<{ fields: string }>(
    'SELECT fields FROM notes WHERE deleted_at IS NULL AND note_type_id = ?',
    [SYSTEM_NOTE_TYPE_IDS.vocabulary],
  );
  const notes = rows.map((r) => ({
    cardId: r.card_id,
    noteId: r.note_id,
    fields: parseFields(r.fields),
  }));
  const questions = shuffle(
    game.questions(
      notes,
      all.map((r) => parseFields(r.fields)),
    ),
    random,
  );
  return options.count === null ? questions : questions.slice(0, options.count);
}

export type GameAnswer = {
  question: GameQuestion;
  chosen: string;
  right: boolean;
  /** wrong answer that set the card to "Nochmal" (full rating: always; practice: only learned cards) */
  relearned: boolean;
};

/** Save one answer according to the game's rating (see top of file). */
export async function recordGameAnswer(
  ctx: DataContext,
  game: Game,
  question: GameQuestion,
  chosen: string,
  durationMs: number,
): Promise<GameAnswer> {
  const right = chosen === question.correct;
  if (game.rating === 'full') {
    await rateCard(ctx, question.cardId, right, durationMs, gameSource(game.id));
    return { question, chosen, right, relearned: !right };
  }
  await recordTestAnswer(ctx, question.cardId, right, durationMs, gameSource(game.id));
  const relearned = right ? false : (await relearnCards(ctx, [question.cardId])) > 0;
  return { question, chosen, right, relearned };
}

/** Real answer "Gut" or "Nochmal" with the learning options of the card's book or deck (like learning). */
async function rateCard(ctx: DataContext, cardId: string, right: boolean, durationMs: number, source: string) {
  const card = await loadStudyCardById(ctx.db, cardId);
  if (!card) throw new Error('card not found');
  const config = card.config_id
    ? await ctx.db.getFirstAsync<DeckConfig>('SELECT * FROM deck_configs WHERE id = ?', [card.config_id])
    : null;
  await answerCard(ctx.db, {
    card,
    rating: right ? 3 : 1,
    now: ctx.now(),
    durationMs,
    source,
    config: schedulerConfigOf(config ?? DEFAULT_CONFIG),
    newId: ctx.newId,
    organizationId: ctx.organizationId,
  });
}
