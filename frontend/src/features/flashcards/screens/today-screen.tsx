// Startseite "Heute" = Schreibtisch (Bibliothek Baustein 4, docs/Karteikarten-Wissen.md 4a "Bedienung"):
// Fortschrittsring ueber alles (Buecher auf dem Schreibtisch + Bereiche ohne Ebene), Knopf "Alles lernen" mit
// der Einstellung nacheinander/abwechselnd (je Geraet, data/desk-order.ts), Einstieg Lektionen und Bibliothek,
// darunter die Buecher auf dem Schreibtisch nach Regal: je Regal "<Regal> lernen", je Buch "Lernen".
// Bereiche ohne Ebene (Einrichtung, Anki-Import) stehen darunter. Getrennt lernen geht ueber Regal und Buch.
// Ohne Decks geht es direkt zur Einrichtung "Was moechtest du lernen?".

import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ProfileButton } from '@/core/profile/profile-button';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { FormMessage } from '@/shared/ui/form-message';
import { ListRow } from '@/shared/ui/list-row';
import { Screen } from '@/shared/ui/screen';
import { SegmentedControl } from '@/shared/ui/segmented-control';
import { ErrorState, LoadingState } from '@/shared/ui/states';
import { spacing, usePalette } from '@/shared/ui/theme';

import { SyncNotice } from '../components/sync-notice';
import { bookmarkOf, getBookSettings, getOutline, listDesk, unsortedTopDecks } from '../data/bookshelf';
import { getDeckTreeIds, listAllDecks, type Deck } from '../data/decks';
import { loadDeskOrder, saveDeskOrder } from '../data/desk-order';
import { countUnreadLessons } from '../data/lessons';
import { getDeckCounts, getTodayCounts, getTodayProgress, type DeckCounts, type TodayProgress } from '../data/stats';
import { ProgressRing } from '../components/progress-ring';
import { useBoxColors } from '../components/box-bar';
import { markDayDone } from '../data/statistics';
import { useDataContext, useLocalQuery } from '../data/use-local-data';
import type { LocalDb } from '../db/local-db-types';
import type { DeskOrder } from '../study/library-scope';
import { useSyncStatus } from '../sync/sync-status';

type DeckLine = { deck: Deck; counts: DeckCounts; progress: TodayProgress; bookmark: string | null };

/** Counts and ring of one deck; the day-done mark feeds the 7-day bar of its statistics. */
async function deckLine(db: LocalDb, deck: Deck, now: number, withBookmark: boolean): Promise<DeckLine> {
  const counts = await getDeckCounts(db, deck.id, now);
  const progress = await getTodayProgress(db, now, counts, await getDeckTreeIds(db, deck.id), deck.id);
  if (progress.status === 'done') await markDayDone(db, now, deck.id);
  let bookmark: string | null = null;
  if (withBookmark) {
    const settings = await getBookSettings(db, deck);
    bookmark = bookmarkOf(await getOutline(db, deck.id), settings.newCardOrder)?.deck.name ?? null;
  }
  return { deck, counts, progress, bookmark };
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
  useEffect(() => {
    void loadDeskOrder().then(setDeskOrder);
  }, []);

  const overview = useLocalQuery(['today'], async (db) => {
    const now = Date.now();
    const decks = await listAllDecks(db);
    const totals = await getTodayCounts(db, now);
    const progress = await getTodayProgress(db, now, totals);
    if (progress.status === 'done') await markDayDone(db, now, null); // fuer die 7-Tage-Leiste der Statistik

    const shelves = [];
    for (const group of await listDesk(db)) {
      const books = [];
      for (const book of group.books) books.push(await deckLine(db, book, now, true));
      shelves.push({ shelf: group.shelf ? await deckLine(db, group.shelf, now, false) : null, books });
    }
    const others = [];
    for (const deck of unsortedTopDecks(decks)) others.push(await deckLine(db, deck, now, false));
    return {
      deckCount: decks.length,
      totals,
      progress,
      shelves,
      others,
      lessons: await countUnreadLessons(db),
    };
  });

  function chooseOrder(order: DeskOrder) {
    setDeskOrder(order);
    void saveDeskOrder(order);
  }

  /** Study a deck (null = everything); several books follow the desk order. */
  function study(deckId: string | null) {
    const params: Record<string, string> = {};
    if (deckId) params.deck = deckId;
    if (deskOrder === 'alternate') params.order = 'alternate';
    router.push({ pathname: '/study', params });
  }

  if (overview.isPending || context.isPending || deskOrder === null) {
    return (
      <Screen headerAction={<ProfileButton />}>
        <LoadingState />
      </Screen>
    );
  }
  if (overview.isError) {
    return (
      <Screen headerAction={<ProfileButton />}>
        <ErrorState message={t('flashcards.today.loadError')} onRetry={() => overview.refetch()} error={overview.error} />
      </Screen>
    );
  }
  if (!context.data) {
    return (
      <Screen title={t('flashcards.today.title')} headerAction={<ProfileButton />}>
        <FormMessage tone="info" text={t('flashcards.today.noOrganization')} />
      </Screen>
    );
  }
  if (overview.data.deckCount === 0) {
    // Empty only locally until the first sync has pulled the areas: wait, otherwise setup creates duplicates.
    // Offline or failed sync: setup is allowed (first start without network).
    if (syncStatus.lastSyncedAt === null && syncStatus.phase !== 'offline' && syncStatus.phase !== 'error') {
      return (
        <Screen headerAction={<ProfileButton />}>
          <LoadingState />
        </Screen>
      );
    }
    return <Redirect href="/setup" />;
  }

  const { totals, progress, shelves, others, lessons } = overview.data;
  const finished = progress.status === 'done';
  const dueNow = totals.due + totals.newToday;
  const bookCount = shelves.reduce((sum, group) => sum + group.books.length, 0);
  const openOf = (line: DeckLine) => line.counts.due + line.counts.newToday;
  const subtitleOf = (line: DeckLine) => {
    const counts = t('flashcards.desk.bookSubtitle', { due: line.counts.due, fresh: line.counts.newToday });
    return line.bookmark ? `${counts} · ${t('flashcards.desk.continueAt', { name: line.bookmark })}` : counts;
  };

  return (
    <Screen
      title={t('flashcards.today.title')}
      headerAction={<ProfileButton />}
      footer={
        <View style={styles.footer}>
          <View style={styles.footerButton}>
            <Button variant="secondary" title={t('flashcards.today.addArea')} onPress={() => router.push('/setup')} />
          </View>
          <View style={styles.footerButton}>
            <Button
              variant="secondary"
              title={t('flashcards.today.addCard')}
              onPress={() => router.push('/cards/new')}
            />
          </View>
        </View>
      }
    >
      <ScrollView contentContainerStyle={styles.content}>
        <SyncNotice />

        <Pressable
          role="button"
          aria-label={t('flashcards.stats.open')}
          onPress={() => router.push('/stats')}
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
        {bookCount > 1 ? (
          <SegmentedControl
            label={t('flashcards.desk.orderLabel')}
            options={[
              { value: 'sequential', label: t('flashcards.desk.orderSequential') },
              { value: 'alternate', label: t('flashcards.desk.orderAlternate') },
            ]}
            value={deskOrder}
            onChange={chooseOrder}
          />
        ) : null}

        {lessons.total > 0 ? (
          <ListRow
            title={t('flashcards.lessons.title')}
            subtitle={t('flashcards.lessons.todaySubtitle', { unread: lessons.unread, total: lessons.total })}
            onPress={() => router.push('/lessons')}
          />
        ) : null}
        <ListRow
          title={t('flashcards.library.title')}
          subtitle={t('flashcards.library.todaySubtitle')}
          onPress={() => router.push('/library')}
        />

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

        {others.length > 0 ? <AppText variant="heading">{t('flashcards.desk.otherAreas')}</AppText> : null}
        {others.map((line) => (
          <ListRow
            key={line.deck.id}
            leading={<AreaRing progress={line.progress} />}
            title={line.deck.name}
            subtitle={t('flashcards.today.deckSubtitle', { due: openOf(line), total: line.counts.total })}
            onPress={() => router.push({ pathname: '/decks/[id]', params: { id: line.deck.id } })}
          />
        ))}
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
  footer: { flexDirection: 'row', gap: spacing.sm },
  group: { gap: spacing.sm },
  groupHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  groupTitle: { flex: 1 },
  bookAction: { alignItems: 'flex-end' },
  footerButton: { flex: 1 },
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
