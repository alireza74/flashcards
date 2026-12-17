// Games from vocabulary cards (/games?deck=<id>): selection -> game -> result. Rules: study/games/game.ts.
// Feedback: right = pressed button green briefly; wrong = pressed button red and the right one green, then
// the next word. Wrong answers count as "Nochmal" when learning; inside the game the card is not repeated.
// Keyboard in the browser: 1 / 2 / 3 = first / second / third button.

import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/core/auth/auth-provider';
import { reportError } from '@/core/monitoring/error-sink';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { ChipSelect } from '@/shared/ui/chip-select';
import { FormMessage } from '@/shared/ui/form-message';
import { BackButton } from '@/shared/ui/header-buttons';
import { Screen } from '@/shared/ui/screen';
import { LoadingState } from '@/shared/ui/states';
import { radius, spacing, usePalette } from '@/shared/ui/theme';

import { useBoxColors } from '../components/box-bar';
import { ProgressRing } from '../components/progress-ring';
import type { DataContext } from '../data/context';
import { getDeck } from '../data/decks';
import { LEVELS, type Level } from '../data/notes';
import { localQueryKey, useDataContext, useLocalQuery } from '../data/use-local-data';
import {
  GAMES,
  getGame,
  pickGameQuestions,
  recordGameAnswer,
  type GameAnswer,
  type GameHistory,
  type GameId,
  type GameOptions,
  type GameQuestion,
} from '../study/games/game';
import type { TestScope } from '../study/test-mode';
import { beginSyncPause, requestSync } from '../sync/sync-triggers';

const ALL = 'all';
const COUNTS = ['10', '20', '50', ALL] as const;
type CountChoice = (typeof COUNTS)[number];
type LevelChoice = Level | typeof ALL;

// One choice instead of two combinable filters (learning state x game history), so no contradictory mix.
const SELECTIONS = {
  mixed: { scope: 'all', history: 'all' },
  unplayed: { scope: 'all', history: 'unplayed' },
  wrong: { scope: 'all', history: 'wrong' },
  learned: { scope: 'learned', history: 'all' },
  new: { scope: 'new', history: 'all' },
} as const satisfies Record<string, { scope: TestScope; history: GameHistory }>;
type Selection = keyof typeof SELECTIONS;
const SELECTION_KEYS = Object.keys(SELECTIONS) as Selection[];

const RIGHT_DELAY_MS = 300;
const WRONG_DELAY_MS = 800;

type Phase =
  | { kind: 'setup'; message: string | null }
  | { kind: 'run'; questions: GameQuestion[] }
  | { kind: 'result'; answers: GameAnswer[] };

export function GameScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { deck: deckId } = useLocalSearchParams<{ deck: string }>();
  const context = useDataContext();
  const deck = useLocalQuery(['deck-only', deckId], (db) => getDeck(db, deckId));
  const queryClient = useQueryClient();
  const { session } = useAuth();

  const [phase, setPhase] = useState<Phase>({ kind: 'setup', message: null });
  const [gameId, setGameId] = useState<GameId>('articles');
  const [count, setCount] = useState<CountChoice>('20');
  const [selection, setSelection] = useState<Selection>('mixed');
  const [level, setLevel] = useState<LevelChoice>(ALL);
  const { scope, history } = SELECTIONS[selection];

  const options: Omit<GameOptions, 'deckId'> = {
    count: count === ALL ? null : Number(count),
    scope,
    level: level === ALL ? null : level,
    history,
  };
  const matching = useLocalQuery(
    ['game-matching', deckId, gameId, scope, level, history],
    async (db) =>
      (
        await pickGameQuestions(db, getGame(gameId), {
          deckId,
          ...options,
          count: null,
        })
      ).length,
    phase.kind === 'setup',
  );

  // On leaving: reload views and send the answers
  useEffect(() => {
    const endSyncPause = beginSyncPause();
    return () => {
      void queryClient.invalidateQueries({
        queryKey: localQueryKey(session?.user.id),
      });
      endSyncPause();
      requestSync();
    };
  }, [queryClient, session?.user.id]);

  const ctx = context.data;
  if (!ctx || !deck.data) {
    return (
      <Screen title={t('flashcards.games.title')} headerLeft={<BackButton />}>
        <LoadingState />
      </Screen>
    );
  }

  async function start() {
    const questions = await pickGameQuestions(ctx!.db, getGame(gameId), {
      deckId,
      ...options,
    });
    if (questions.length === 0) {
      setPhase({ kind: 'setup', message: t('flashcards.games.noCards') });
      return;
    }
    setPhase({ kind: 'run', questions });
  }

  if (phase.kind === 'run') {
    return (
      <GameRun
        key={phase.questions.map((q) => q.cardId).join(',')}
        ctx={ctx}
        gameId={gameId}
        questions={phase.questions}
        onFinish={(answers) => setPhase({ kind: 'result', answers })}
      />
    );
  }
  if (phase.kind === 'result') {
    return (
      <GameResult
        answers={phase.answers}
        onNewGame={() => setPhase({ kind: 'setup', message: null })}
        onDone={() => router.back()}
      />
    );
  }

  return (
    <Screen
      title={t('flashcards.games.title')}
      headerLeft={<BackButton />}
      footer={<Button title={t('flashcards.games.start')} onPress={() => void start()} />}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <AppText tone="secondary">{t('flashcards.games.intro', { name: deck.data.name })}</AppText>
        <ChipSelect<GameId>
          label={t('flashcards.games.game')}
          value={gameId}
          onChange={setGameId}
          options={GAMES.map((game) => ({
            value: game.id,
            label: t(`flashcards.games.${game.id}.name`),
          }))}
        />
        <AppText variant="caption" tone="secondary">
          {t(`flashcards.games.${gameId}.hint`)}
        </AppText>
        <ChipSelect<CountChoice>
          label={t('flashcards.test.count')}
          value={count}
          onChange={setCount}
          options={COUNTS.map((value) => ({
            value,
            label: value === ALL ? t('flashcards.browse.all') : value,
          }))}
        />
        <ChipSelect<Selection>
          label={t('flashcards.games.selection')}
          value={selection}
          onChange={setSelection}
          options={SELECTION_KEYS.map((value) => ({
            value,
            label: t(`flashcards.games.selections.${value}`),
          }))}
        />
        <ChipSelect<LevelChoice>
          label={t('flashcards.note.level')}
          value={level}
          onChange={setLevel}
          options={[
            { value: ALL, label: t('flashcards.browse.all') },
            ...LEVELS.map((value) => ({ value, label: value })),
          ]}
        />
        {matching.data !== undefined ? (
          <AppText variant="label">{t('flashcards.games.matching', { count: matching.data })}</AppText>
        ) : null}
        <AppText variant="caption" tone="secondary">
          {t(`flashcards.games.${gameId}.effect`)}
        </AppText>
        {phase.message ? <FormMessage tone="info" text={phase.message} /> : null}
      </ScrollView>
    </Screen>
  );
}

function GameRun({
  ctx,
  gameId,
  questions,
  onFinish,
}: {
  ctx: DataContext;
  gameId: GameId;
  questions: GameQuestion[];
  onFinish: (answers: GameAnswer[]) => void;
}) {
  const { t } = useTranslation();
  const palette = usePalette();
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [answers, setAnswers] = useState<GameAnswer[]>([]);
  const [shownAt, setShownAt] = useState(() => Date.now());
  const [message, setMessage] = useState<string | null>(null);
  const mounted = useRef(true);
  const current = questions[index];

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  async function choose(option: string) {
    if (!current || chosen !== null) return;
    setChosen(option);
    setMessage(null);
    const right = option === current.correct;
    const wait = new Promise((resolve) => setTimeout(resolve, right ? RIGHT_DELAY_MS : WRONG_DELAY_MS));
    let answer: GameAnswer = { question: current, chosen: option, right, relearned: false };
    try {
      const [saved] = await Promise.all([recordGameAnswer(ctx, getGame(gameId), current, option, Date.now() - shownAt), wait]);
      answer = saved;
    } catch (error) {
      reportError(error, { context: { source: 'flashcards game answer' } });
      await wait;
      if (mounted.current) setMessage(t('common.error'));
    }
    if (!mounted.current) return;
    const next = [...answers, answer];
    setAnswers(next);
    if (index + 1 >= questions.length) {
      onFinish(next);
      return;
    }
    setIndex(index + 1);
    setChosen(null);
    setShownAt(Date.now());
  }

  const handlers = useRef({ choose, options: current?.options ?? [] });
  useEffect(() => {
    handlers.current = { choose, options: current?.options ?? [] };
  });
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const onKey = (event: KeyboardEvent) => {
      const position = Number(event.key);
      const option = Number.isInteger(position) ? handlers.current.options[position - 1] : undefined;
      if (option) void handlers.current.choose(option);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const done = answers.length;
  return (
    <Screen title={t('flashcards.games.title')} headerLeft={<BackButton />}>
      <View style={[styles.progressTrack, { backgroundColor: palette.surface }]}>
        <View style={[styles.progressFill, { backgroundColor: palette.primary, flex: done / questions.length }]} />
        <View style={{ flex: 1 - done / questions.length }} />
      </View>
      <AppText variant="caption" tone="secondary">
        {t('flashcards.test.progress', {
          done: index + 1,
          total: questions.length,
        })}
      </AppText>
      <View style={styles.promptBox}>
        <Text style={[styles.prompt, { color: palette.text }]}>{current?.prompt}</Text>
      </View>
      <View style={styles.optionRow}>
        {current?.options.map((option) => {
          const showRight = chosen !== null && option === current.correct;
          const showWrong = chosen === option && option !== current.correct;
          return (
            <Pressable
              key={option}
              role="button"
              aria-label={option}
              onPress={() => void choose(option)}
              disabled={chosen !== null}
              style={({ pressed }) => [
                styles.option,
                {
                  borderColor: showRight ? palette.success : showWrong ? palette.danger : palette.border,
                  backgroundColor: showRight
                    ? palette.successSurface
                    : showWrong
                      ? palette.dangerSurface
                      : palette.surface,
                },
                pressed && chosen === null ? styles.pressed : null,
              ]}
            >
              <Text
                style={[
                  styles.optionText,
                  {
                    color: showRight ? palette.success : showWrong ? palette.danger : palette.text,
                  },
                ]}
              >
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {message ? <FormMessage tone="error" text={message} /> : null}
    </Screen>
  );
}

function GameResult({
  answers,
  onNewGame,
  onDone,
}: {
  answers: GameAnswer[];
  onNewGame: () => void;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const palette = usePalette();
  const boxColors = useBoxColors();
  const right = answers.filter((a) => a.right).length;
  const wrong = answers.filter((a) => !a.right);
  const relearnedCount = wrong.filter((a) => a.relearned).length;
  const percent = answers.length ? Math.round((right / answers.length) * 100) : 0;
  const score = t('flashcards.games.score', {
    right,
    total: answers.length,
    percent,
  });

  return (
    <Screen
      title={t('flashcards.test.resultTitle')}
      footer={
        <View style={styles.footer}>
          <Button title={t('flashcards.games.newGame')} onPress={onNewGame} />
          <Button variant="link" title={t('flashcards.study.finish')} onPress={onDone} />
        </View>
      }
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.resultHero}>
          <ProgressRing
            ratio={answers.length ? right / answers.length : 0}
            color={percent >= 80 ? boxColors.mature : palette.primary}
            label={score}
          >
            <AppText style={[styles.percent, { color: palette.text }]}>{`${percent} %`}</AppText>
          </ProgressRing>
          <AppText variant="heading">{score}</AppText>
        </View>
        {wrong.length > 0 ? (
          <View style={styles.wrongList}>
            <AppText variant="heading">{t('flashcards.games.wrongTitle')}</AppText>
            {relearnedCount > 0 ? (
              <AppText variant="caption" tone="secondary">
                {t('flashcards.games.wrongToLearning', { count: relearnedCount })}
              </AppText>
            ) : null}
            {wrong.map((answer) => (
              <View key={answer.question.cardId} style={[styles.wrongRow, { borderColor: palette.border }]}>
                <AppText variant="label">{answer.question.solution}</AppText>
                <AppText variant="caption" tone="secondary">
                  {t('flashcards.games.chosen', { chosen: answer.chosen })}
                </AppText>
              </View>
            ))}
          </View>
        ) : (
          <AppText tone="secondary">{t('flashcards.games.allRight')}</AppText>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingBottom: spacing.lg },
  footer: { gap: spacing.sm },
  progressTrack: {
    flexDirection: 'row',
    height: 6,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  progressFill: { height: 6 },
  promptBox: {
    flex: 1,
    minHeight: 200,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  prompt: {
    fontSize: 36,
    fontWeight: '700',
    lineHeight: 44,
    textAlign: 'center',
  },
  optionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
  option: {
    flex: 1,
    minHeight: 56,
    borderWidth: 2,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: { fontSize: 20, fontWeight: '600' },
  pressed: { opacity: 0.7 },
  resultHero: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  percent: { fontSize: 36, fontWeight: '700', lineHeight: 44 },
  wrongList: { gap: spacing.sm },
  wrongRow: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
});
