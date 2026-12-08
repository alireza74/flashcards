// Startseite "Heute": Fortschrittsring (heute erledigt / offen, gruen wenn geschafft), ein grosser Knopf,
// darunter (falls vorhanden) der Einstieg "Lektionen" und die Bereiche.
// Study mode (data/shelf-mode.ts): with a shelf chosen, ring, numbers, lessons entry, the deck list and
// "Lernen" only cover that shelf. The day-done marks for the statistics still cover all areas.
// Ohne Decks geht es direkt zur Einrichtung "Was moechtest du lernen?".

import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ProfileButton } from '@/core/profile/profile-button';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { ChipSelect } from '@/shared/ui/chip-select';
import { FormMessage } from '@/shared/ui/form-message';
import { ListRow } from '@/shared/ui/list-row';
import { Screen } from '@/shared/ui/screen';
import { ErrorState, LoadingState } from '@/shared/ui/states';
import { spacing, usePalette } from '@/shared/ui/theme';

import { SyncNotice } from '../components/sync-notice';
import { getDeck, getDeckTreeIds, listChildDecks, listShelves } from '../data/decks';
import { countUnreadLessons } from '../data/lessons';
import { getDeckCounts, getTodayCounts, getTodayProgress, type TodayProgress } from '../data/stats';
import { ProgressRing } from '../components/progress-ring';
import { useBoxColors } from '../components/box-bar';
import { markDayDone } from '../data/statistics';
import { ALL_SHELVES, effectiveShelfMode, loadShelfMode, saveShelfMode } from '../data/shelf-mode';
import { useDataContext, useLocalQuery } from '../data/use-local-data';
import { useSyncStatus } from '../sync/sync-status';

export function TodayScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const palette = usePalette();
  const boxColors = useBoxColors();

  const context = useDataContext();
  const syncStatus = useSyncStatus();
  // null = not read from the device yet
  const [storedMode, setStoredMode] = useState<string | null>(null);
  useEffect(() => {
    void loadShelfMode().then(setStoredMode);
  }, []);

  const overview = useLocalQuery(
    ['today', storedMode ?? ALL_SHELVES],
    async (db) => {
      const now = Date.now();
      const decks = await listChildDecks(db, null);
      const withCounts = [];
      for (const deck of decks) {
        const counts = await getDeckCounts(db, deck.id, now);
        const progress = await getTodayProgress(db, now, counts, await getDeckTreeIds(db, deck.id), deck.id);
        if (progress.status === 'done') await markDayDone(db, now, deck.id);
        withCounts.push({ deck, counts, progress });
      }
      const totals = await getTodayCounts(db, now);
      const progress = await getTodayProgress(db, now, totals);
      if (progress.status === 'done') await markDayDone(db, now, null); // fuer die 7-Tage-Leiste der Statistik

      const shelves = await listShelves(db);
      const mode = effectiveShelfMode(
        storedMode ?? ALL_SHELVES,
        shelves.map((shelf) => shelf.id),
      );
      const shelf = mode === ALL_SHELVES ? null : await getDeck(db, mode);
      if (!shelf) {
        return { mode: ALL_SHELVES, shelves, totals, progress, decks: withCounts, lessons: await countUnreadLessons(db) };
      }
      const modeDeckIds = await getDeckTreeIds(db, shelf.id);
      const modeTotals = await getTodayCounts(db, now, modeDeckIds);
      const modeProgress = await getTodayProgress(db, now, modeTotals, modeDeckIds);
      return {
        mode,
        shelves,
        totals: modeTotals,
        progress: modeProgress,
        decks: [{ deck: shelf, counts: await getDeckCounts(db, shelf.id, now), progress: modeProgress }],
        lessons: await countUnreadLessons(db, modeDeckIds),
      };
    },
    storedMode !== null,
  );

  function chooseMode(shelfId: string) {
    setStoredMode(shelfId);
    void saveShelfMode(shelfId);
  }

  if (overview.isPending || context.isPending) {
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
  if (overview.data.decks.length === 0 && overview.data.mode === ALL_SHELVES) {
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

  const { totals, progress, decks, lessons, mode, shelves } = overview.data;
  const finished = progress.status === 'done';
  const dueNow = totals.due + totals.newToday;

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

        {shelves.length > 0 ? (
          <ChipSelect
            label={t('flashcards.today.modeLabel')}
            options={[
              { value: ALL_SHELVES, label: t('flashcards.today.modeAll') },
              ...shelves.map((shelf) => ({ value: shelf.id, label: shelf.name })),
            ]}
            value={mode}
            onChange={chooseMode}
          />
        ) : null}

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

        <Button
          title={t('flashcards.today.learn')}
          onPress={() =>
            router.push(mode === ALL_SHELVES ? '/study' : { pathname: '/study', params: { shelf: mode } })
          }
          disabled={dueNow === 0}
        />

        {lessons.total > 0 ? (
          <ListRow
            title={t('flashcards.lessons.title')}
            subtitle={t('flashcards.lessons.todaySubtitle', { unread: lessons.unread, total: lessons.total })}
            onPress={() => router.push('/lessons')}
          />
        ) : null}

        <AppText variant="heading">{t('flashcards.today.areas')}</AppText>
        {decks.map(({ deck, counts, progress: area }) => (
          <ListRow
            key={deck.id}
            leading={<AreaRing progress={area} />}
            title={deck.name}
            subtitle={t('flashcards.today.deckSubtitle', {
              due: counts.due + counts.newToday,
              total: counts.total,
            })}
            onPress={() => router.push({ pathname: '/decks/[id]', params: { id: deck.id } })}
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
