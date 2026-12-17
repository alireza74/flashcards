// Startseite "Heute" = Schreibtisch, Tab "Schreibtisch" (Bibliothek Baustein 4, docs/Karteikarten-Wissen.md 4a
// "Bedienung"; Navigation 10.12.2026): Fortschrittsring ueber alles (Buecher auf dem Schreibtisch + Bereiche ohne
// Ebene) mit Lernserie, Knopf "Alles lernen", darunter die Buecher auf dem Schreibtisch nach Regal.
// Improvement 20 (17.12.2026): one main button; per book a small start button beside the row; shelf study
// only in the library; the ring no longer jumps to the statistics (it is a tab). "+" im Kopf (Karte, Buch).
// Moved away: lessons and areas without library -> library tab; order sequential/alternate -> learning settings
// (synced, data/study-settings.ts, read with the desk counts). Areas without library still count and get their
// day marks here. Without decks: straight to setup "Was moechtest du lernen?".
// Book states (Navigation building block 3, Karteikarten-Wissen.md 4b): paused books in a folded group
// "Pausiert (n)" at the bottom, each with "x overdue since the pause" (improvement 18: cards due between
// decks.paused_at and now; books paused before 17.12.2026 have no paused_at and keep the old count: due reviews
// of the book now) and "Weiterlernen" (state back to learning).

import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { FormMessage } from '@/shared/ui/form-message';
import { IconButton } from '@/shared/ui/header-buttons';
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
  loadOutlineData,
  nextLessonOf,
  unsortedTopDecks,
  type OutlineData,
} from '../data/bookshelf';
import { getDeckTreeIds, listAllDecks, setBookState, type Deck } from '../data/decks';
import {
  CATCH_UP_OFFER_MIN,
  catchUpEnd,
  loadStudySettings,
  saveStudySettings,
} from '../data/study-settings';
import {
  countDueSincePause,
  getDeckCounts,
  getTodayCounts,
  getTodayProgress,
  type DeckCounts,
  type TodayProgress,
} from '../data/stats';
import { ProgressRing } from '../components/progress-ring';
import { useBoxColors } from '../components/box-bar';
import { getCurrentStreak, markDayDone } from '../data/statistics';
import { useDataContext, useLocalMutation, useLocalQuery } from '../data/use-local-data';
import type { LocalDb } from '../db/local-db-types';
import { countOverdueReviews, loadStudySnapshot, type StudySnapshot } from '../study/queue';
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

/** Read once per overview and shared by all lines (improvement 15/45). */
type SharedReads = { snapshot: StudySnapshot; outline: OutlineData };

/** Counts and ring of one deck; the day-done mark feeds the 7-day bar of its statistics. */
async function deckLine(
  db: LocalDb,
  deck: Deck,
  now: number,
  withBookmark: boolean,
  newTotalLimit: number,
  shared: SharedReads,
): Promise<DeckLine> {
  const treeIds = await getDeckTreeIds(db, deck.id);
  const counts = await getDeckCounts(db, deck.id, now, newTotalLimit, shared.snapshot, treeIds);
  const progress = await getTodayProgress(db, now, counts, treeIds, deck.id, shared.snapshot);
  if (progress.status === 'done') await markDayDone(db, now, deck.id);
  let bookmark: string | null = null;
  let finished = false;
  let nextLesson: DeckLine['nextLesson'] = null;
  if (withBookmark) {
    const settings = await getBookSettings(db, deck);
    const outline = await getOutline(db, deck.id, shared.outline);
    bookmark = bookmarkOf(outline, settings.newCardOrder)?.deck.name ?? null;
    finished = bookProgress(outline).finished;
    nextLesson = nextLessonOf(outline);
  }
  return { deck, counts, progress, bookmark, finished, nextLesson };
}

export function TodayScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const palette = usePalette();
  const boxColors = useBoxColors();

  const context = useDataContext();
  const syncStatus = useSyncStatus();
  const [showPaused, setShowPaused] = useState(false);
  const resume = useLocalMutation((ctx, bookId: string) => setBookState(ctx, bookId, 'learning'));
  // catch-up mode (improvement 30): start = end in CATCH_UP_DAYS study days, null = end now
  const setCatchUp = useLocalMutation((ctx, until: number | null) => saveStudySettings(ctx, { catchUpUntil: until }));

  const overview = useLocalQuery(['today'], async (db) => {
    const now = Date.now();
    const decks = await listAllDecks(db);
    const settings = await loadStudySettings(db);
    const newTotalLimit = settings.newTotalLimit;
    const shared: SharedReads = { snapshot: await loadStudySnapshot(db, now), outline: await loadOutlineData(db, decks) };
    const totals = await getTodayCounts(db, now, undefined, newTotalLimit, shared.snapshot);
    const progress = await getTodayProgress(db, now, totals, undefined, null, shared.snapshot);
    if (progress.status === 'done') await markDayDone(db, now, null); // fuer die 7-Tage-Leiste der Statistik

    const streak = await getCurrentStreak(db, now);

    const desk = await listDesk(db);
    const shelves = [];
    for (const group of desk.groups) {
      const books = [];
      for (const book of group.books) books.push(await deckLine(db, book, now, true, newTotalLimit, shared));
      // shelf line only for its day mark (7-day bar of the shelf statistics); shelf study is in the library
      shelves.push({ shelf: group.shelf ? await deckLine(db, group.shelf, now, false, newTotalLimit, shared) : null, books });
    }
    // areas without library are listed in the library tab; here only their day marks
    for (const deck of unsortedTopDecks(decks)) await deckLine(db, deck, now, false, newTotalLimit, shared);
    // paused books: counted as if started directly (the book itself is the start deck)
    const paused = [];
    for (const book of desk.paused) {
      const overdue =
        book.paused_at !== null
          ? await countDueSincePause(db, book.id, book.paused_at, now)
          : (await getDeckCounts(db, book.id, now, newTotalLimit, shared.snapshot)).due;
      paused.push({ deck: book, overdue });
    }
    const catchUp = shared.snapshot.catchUp;
    // offer the catch-up mode only when it is not running (with a running mode, catchUp has the backlog)
    const overdue = catchUp ? catchUp.overdue : await countOverdueReviews(db, now, shared.snapshot.tree);
    return {
      deckCount: decks.length,
      totals,
      progress,
      streak,
      shelves,
      paused,
      deskOrder: settings.deskOrder,
      catchUp,
      overdue,
    };
  });

  /** Study a deck (null = everything); several books follow the desk order. */
  function study(deckId: string | null) {
    const params: Record<string, string> = {};
    if (deckId) params.deck = deckId;
    if (overview.data?.deskOrder === 'alternate') params.order = 'alternate';
    router.push({ pathname: '/study', params });
  }

  if (overview.isPending || context.isPending) {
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

  const { totals, progress, streak, shelves, paused, catchUp, overdue } = overview.data;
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

        <View style={styles.hero}>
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
          {streak > 0 ? (
            <AppText variant="caption" tone="secondary">
              {t('flashcards.today.streak', { count: streak })}
            </AppText>
          ) : null}
        </View>

        {catchUp ? (
          <View style={styles.catchUp}>
            <AppText tone="secondary">
              {t('flashcards.desk.catchUpActive', {
                date: new Date(catchUp.until - 1).toLocaleDateString(i18n.language),
                left: catchUp.left,
                quota: catchUp.quota,
                overdue: catchUp.overdue,
              })}
            </AppText>
            <Button
              variant="link"
              title={t('flashcards.desk.catchUpEnd')}
              onPress={() => setCatchUp.mutate(null)}
              disabled={setCatchUp.isPending}
            />
          </View>
        ) : overdue >= CATCH_UP_OFFER_MIN ? (
          <View style={styles.catchUp}>
            <AppText tone="secondary">{t('flashcards.desk.catchUpOffer', { count: overdue })}</AppText>
            <Button
              variant="secondary"
              title={t('flashcards.desk.catchUpStart')}
              onPress={() => setCatchUp.mutate(catchUpEnd(Date.now()))}
              disabled={setCatchUp.isPending}
            />
          </View>
        ) : null}
        <Button title={t('flashcards.desk.learnAll')} onPress={() => study(null)} disabled={dueNow === 0} />
        <AppText variant="heading">{t('flashcards.desk.title')}</AppText>
        {bookCount === 0 ? <AppText tone="secondary">{t('flashcards.desk.empty')}</AppText> : null}
        {shelves.map(({ shelf, books }) => (
          <View key={shelf?.deck.id ?? 'none'} style={styles.group}>
            {shelf ? (
              <AppText variant="label" style={styles.groupTitle}>
                {shelf.deck.name}
              </AppText>
            ) : null}
            {books.map((book) => (
              <View key={book.deck.id} style={styles.book}>
                <View style={styles.bookRow}>
                  <View style={styles.bookRowMain}>
                    <ListRow
                      leading={<AreaRing progress={book.progress} />}
                      title={book.deck.name}
                      subtitle={subtitleOf(book)}
                      onPress={() => router.push({ pathname: '/decks/[id]', params: { id: book.deck.id } })}
                    />
                  </View>
                  <IconButton
                    icon="play"
                    label={t('flashcards.desk.learnBook', { name: book.deck.name })}
                    onPress={() => study(book.deck.id)}
                    disabled={openOf(book) === 0}
                  />
                </View>
                {book.nextLesson ? (
                  <ListRow
                    title={t('flashcards.desk.nextLesson', { title: book.nextLesson.title })}
                    onPress={() =>
                      router.push({ pathname: '/lessons/[id]', params: { id: book.nextLesson!.id } })
                    }
                  />
                ) : null}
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
  catchUp: { gap: spacing.xs },
  group: { gap: spacing.sm },
  groupHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  groupTitle: { flex: 1 },
  bookAction: { alignItems: 'flex-end' },
  book: { gap: spacing.xs },
  bookRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  bookRowMain: { flex: 1 },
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
