// Startseite "Heute" = Schreibtisch, Tab "Schreibtisch" (Bibliothek Baustein 4, docs/Karteikarten-Wissen.md 4a
// "Bedienung"; Navigation 10.12.2026): Fortschrittsring ueber alles (Buecher auf dem Schreibtisch + Bereiche ohne
// Ebene, Tipp -> Tab Statistik), Knopf "Alles lernen", darunter die Buecher auf dem Schreibtisch nach Regal:
// je Regal "<Regal> lernen", je Buch "Lernen". "+" im Kopf (Karte, Buch, Bereich).
// Moved away: lessons and areas without library -> library tab; order sequential/alternate -> learning settings
// (data/desk-order.ts, read again whenever the tab gets focus). Areas without library still count and get their
// day marks here. Without decks: straight to setup "Was moechtest du lernen?".
// Book states (Navigation building block 3, Karteikarten-Wissen.md 4b): paused books in a folded group
// "Pausiert (n)" at the bottom, each with "x overdue since the pause" (due reviews of the book now; the start of
// the pause is not stored) and "Weiterlernen" (state back to learning).

import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { FormMessage } from '@/shared/ui/form-message';
import { ListRow } from '@/shared/ui/list-row';
import { Screen } from '@/shared/ui/screen';
import { ErrorState, LoadingState } from '@/shared/ui/states';
import { spacing, usePalette } from '@/shared/ui/theme';

import { CreateMenu } from '../components/create-menu';
import { SyncNotice } from '../components/sync-notice';
import {
  bookmarkOf,
  bookProgress,
  getBookSettings,
  getOutline,
  listDesk,
  nextLessonOf,
  unsortedTopDecks,
} from '../data/bookshelf';
import { getDeckTreeIds, listAllDecks, setBookState, type Deck } from '../data/decks';
import { loadDeskOrder } from '../data/desk-order';
import { getDeckCounts, getTodayCounts, getTodayProgress, type DeckCounts, type TodayProgress } from '../data/stats';
import { ProgressRing } from '../components/progress-ring';
import { useBoxColors } from '../components/box-bar';
import { markDayDone } from '../data/statistics';
import { useDataContext, useLocalMutation, useLocalQuery } from '../data/use-local-data';
import type { LocalDb } from '../db/local-db-types';
import type { DeskOrder } from '../study/library-scope';
import { useSyncStatus } from '../sync/sync-status';

type DeckLine = {
  deck: Deck;
  counts: DeckCounts;
  progress: TodayProgress;
  bookmark: string | null;
  finished: boolean;
  /** first unread lesson of the book (improvement 36) */
  nextLesson: { id: string; title: string } | null;
};

/** Counts and ring of one deck; the day-done mark feeds the 7-day bar of its statistics. */
async function deckLine(db: LocalDb, deck: Deck, now: number, withBookmark: boolean): Promise<DeckLine> {
  const counts = await getDeckCounts(db, deck.id, now);
  const progress = await getTodayProgress(db, now, counts, await getDeckTreeIds(db, deck.id), deck.id);
  if (progress.status === 'done') await markDayDone(db, now, deck.id);
  let bookmark: string | null = null;
  let finished = false;
  let nextLesson: DeckLine['nextLesson'] = null;
  if (withBookmark) {
    const settings = await getBookSettings(db, deck);
    const outline = await getOutline(db, deck.id);
    bookmark = bookmarkOf(outline, settings.newCardOrder)?.deck.name ?? null;
    finished = bookProgress(outline).finished;
    nextLesson = nextLessonOf(outline);
  }
  return { deck, counts, progress, bookmark, finished, nextLesson };
}

export function TodayScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const palette = usePalette();
  const boxColors = useBoxColors();

  const context = useDataContext();
  const syncStatus = useSyncStatus();
  // null = not read from the device yet
  const [deskOrder, setDeskOrder] = useState<DeskOrder | null>(null);
  useFocusEffect(
    useCallback(() => {
      void loadDeskOrder().then(setDeskOrder);
    }, []),
  );
  const [showPaused, setShowPaused] = useState(false);
  const resume = useLocalMutation((ctx, bookId: string) => setBookState(ctx, bookId, 'learning'));

  const overview = useLocalQuery(['today'], async (db) => {
    const now = Date.now();
    const decks = await listAllDecks(db);
    const totals = await getTodayCounts(db, now);
    const progress = await getTodayProgress(db, now, totals);
    if (progress.status === 'done') await markDayDone(db, now, null); // fuer die 7-Tage-Leiste der Statistik

    const desk = await listDesk(db);
    const shelves = [];
    for (const group of desk.groups) {
      const books = [];
      for (const book of group.books) books.push(await deckLine(db, book, now, true));
      shelves.push({ shelf: group.shelf ? await deckLine(db, group.shelf, now, false) : null, books });
    }
    // areas without library are listed in the library tab; here only their day marks
    for (const deck of unsortedTopDecks(decks)) await deckLine(db, deck, now, false);
    // paused books: counted as if started directly (the book itself is the start deck)
    const paused = [];
    for (const book of desk.paused) paused.push({ deck: book, overdue: (await getDeckCounts(db, book.id, now)).due });
    return { deckCount: decks.length, totals, progress, shelves, paused };
  });

  /** Study a deck (null = everything); several books follow the desk order. */
  function study(deckId: string | null) {
    const params: Record<string, string> = {};
    if (deckId) params.deck = deckId;
    if (deskOrder === 'alternate') params.order = 'alternate';
    router.push({ pathname: '/study', params });
  }

  if (overview.isPending || context.isPending || deskOrder === null) {
    return (
      <Screen headerAction={<CreateMenu />} inTab>
        <LoadingState />
      </Screen>
    );
  }
  if (overview.isError) {
    return (
      <Screen headerAction={<CreateMenu />} inTab>
        <ErrorState message={t('flashcards.today.loadError')} onRetry={() => overview.refetch()} error={overview.error} />
      </Screen>
    );
  }
  if (!context.data) {
    return (
      <Screen title={t('flashcards.today.title')} headerAction={<CreateMenu />} inTab>
        <FormMessage tone="info" text={t('flashcards.today.noOrganization')} />
      </Screen>
    );
  }
  if (overview.data.deckCount === 0) {
    // Empty only locally until the first sync has pulled the areas: wait, otherwise setup creates duplicates.
    // Offline or failed sync: setup is allowed (first start without network).
    if (syncStatus.lastSyncedAt === null && syncStatus.phase !== 'offline' && syncStatus.phase !== 'error') {
      return (
        <Screen headerAction={<CreateMenu />} inTab>
          <LoadingState />
        </Screen>
      );
    }
    return <Redirect href="/setup" />;
  }

  const { totals, progress, shelves, paused } = overview.data;
  const finished = progress.status === 'done';
  const dueNow = totals.due + totals.newToday;
  const bookCount = shelves.reduce((sum, group) => sum + group.books.length, 0);
  const openOf = (line: DeckLine) => line.counts.due + line.counts.newToday;
  const subtitleOf = (line: DeckLine) => {
    const counts = t('flashcards.desk.bookSubtitle', { due: line.counts.due, fresh: line.counts.newToday });
    if (line.finished) return `${counts} · ${t('flashcards.book.finished')}`;
    return line.bookmark ? `${counts} · ${t('flashcards.desk.continueAt', { name: line.bookmark })}` : counts;
  };

  return (
    <Screen
      title={t('flashcards.today.title')}
      headerAction={<CreateMenu />}
      inTab
    >
      <ScrollView contentContainerStyle={styles.content}>
        <SyncNotice />

        <Pressable
          role="button"
          aria-label={t('flashcards.stats.open')}
          onPress={() => router.navigate('/stats')}
          style={styles.hero}
        >
          <ProgressRing
            ratio={finished ? 1 : progress.ratio}
            color={finished ? boxColors.mature : palette.primary}
            label={
              finished
                ? t('flashcards.today.doneAll')
                : t('flashcards.today.progress', { done: progress.done, total: progress.done + progress.open })
            }
          >
            {finished ? (
              <AppText style={[styles.check, { color: boxColors.mature }]}>✓</AppText>
            ) : (
              <>
                <AppText style={[styles.bigNumber, { color: palette.text }]}>{dueNow}</AppText>
                <AppText variant="caption" tone="secondary">
                  {t('flashcards.today.openLabel')}
                </AppText>
              </>
            )}
          </ProgressRing>
          <AppText variant="heading">
            {finished
              ? t('flashcards.today.doneAll')
              : progress.status === 'nothing'
                ? t('flashcards.today.nothingToday')
                : t('flashcards.today.progress', { done: progress.done, total: progress.done + progress.open })}
          </AppText>
          {!finished && totals.newToday > 0 ? (
            <AppText tone="secondary">{t('flashcards.today.newToday', { count: totals.newToday })}</AppText>
          ) : null}
          {progress.comingBack > 0 ? (
            <AppText tone="secondary">{t('flashcards.today.comingBack', { count: progress.comingBack })}</AppText>
          ) : null}
          <AppText variant="caption" tone="secondary">
            {t('flashcards.stats.open')} ›
          </AppText>
        </Pressable>

        <Button title={t('flashcards.desk.learnAll')} onPress={() => study(null)} disabled={dueNow === 0} />
        <AppText variant="heading">{t('flashcards.desk.title')}</AppText>
        {bookCount === 0 ? <AppText tone="secondary">{t('flashcards.desk.empty')}</AppText> : null}
        {shelves.map(({ shelf, books }) => (
          <View key={shelf?.deck.id ?? 'none'} style={styles.group}>
            {shelf ? (
              <View style={styles.groupHeader}>
                <AppText variant="label" style={styles.groupTitle}>
                  {shelf.deck.name}
                </AppText>
                <Button
                  variant="secondary"
                  title={t('flashcards.desk.learnShelf', { name: shelf.deck.name })}
                  onPress={() => study(shelf.deck.id)}
                  disabled={openOf(shelf) === 0}
                />
              </View>
            ) : null}
            {books.map((book) => (
              <View key={book.deck.id}>
                <ListRow
                  leading={<AreaRing progress={book.progress} />}
                  title={book.deck.name}
                  subtitle={subtitleOf(book)}
                  onPress={() => router.push({ pathname: '/decks/[id]', params: { id: book.deck.id } })}
                />
                {book.nextLesson ? (
                  <ListRow
                    title={t('flashcards.desk.nextLesson', { title: book.nextLesson.title })}
                    onPress={() =>
                      router.push({ pathname: '/lessons/[id]', params: { id: book.nextLesson!.id } })
                    }
                  />
                ) : null}
                <View style={styles.bookAction}>
                  <Button
                    variant="link"
                    title={t('flashcards.desk.learnBook')}
                    onPress={() => study(book.deck.id)}
                    disabled={openOf(book) === 0}
                  />
                </View>
              </View>
            ))}
          </View>
        ))}

        {paused.length > 0 ? (
          <View style={styles.group}>
            <Pressable
              role="button"
              aria-expanded={showPaused}
              onPress={() => setShowPaused(!showPaused)}
              style={styles.groupHeader}
            >
              <AppText variant="label" style={styles.groupTitle}>
                {t('flashcards.desk.paused', { count: paused.length })}
              </AppText>
              <AppText tone="secondary">{showPaused ? '▾' : '▸'}</AppText>
            </Pressable>
            {showPaused ? (
              <>
                <AppText variant="caption" tone="secondary">
                  {t('flashcards.desk.pausedHint')}
                </AppText>
                {paused.map((book) => (
                  <View key={book.deck.id}>
                    <ListRow
                      title={book.deck.name}
                      subtitle={
                        book.overdue > 0
                          ? t('flashcards.desk.overdue', { count: book.overdue })
                          : t('flashcards.library.state.paused')
                      }
                      onPress={() => router.push({ pathname: '/decks/[id]', params: { id: book.deck.id } })}
                    />
                    <View style={styles.bookAction}>
                      <Button
                        variant="link"
                        title={t('flashcards.desk.resume')}
                        onPress={() => resume.mutate(book.deck.id)}
                        loading={resume.isPending && resume.variables === book.deck.id}
                      />
                    </View>
                  </View>
                ))}
              </>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingBottom: spacing.lg },
  hero: { alignItems: 'center', paddingVertical: spacing.lg, gap: spacing.xs },
  bigNumber: { fontSize: 48, fontWeight: '700', lineHeight: 56 },
  check: { fontSize: 64, fontWeight: '700', lineHeight: 72 },
  smallCheck: { fontSize: 16, fontWeight: '700', lineHeight: 20 },
  group: { gap: spacing.sm },
  groupHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  groupTitle: { flex: 1 },
  bookAction: { alignItems: 'flex-end' },
});

/** Kleiner Ring je Bereich: blau = Anteil erledigt, gruen mit Haken = heute fertig, leer = nichts faellig. */
function AreaRing({ progress }: { progress: TodayProgress }) {
  const { t } = useTranslation();
  const palette = usePalette();
  const boxColors = useBoxColors();
  const finished = progress.status === 'done';
  return (
    <ProgressRing
      size={36}
      stroke={4}
      ratio={finished ? 1 : progress.ratio}
      color={finished ? boxColors.mature : palette.primary}
      label={
        finished
          ? t('flashcards.today.doneAll')
          : t('flashcards.today.progress', { done: progress.done, total: progress.done + progress.open })
      }
    >
      {finished ? <AppText style={[styles.smallCheck, { color: boxColors.mature }]}>✓</AppText> : null}
    </ProgressRing>
  );
}
