// Browse one shelf bin (/shelf/<bin>): look at the cards one by one with "Zurueck" and "Weiter".
// No rating, no review_logs, no FSRS change. The order is fixed when the screen opens (least recently seen
// first); every card shown gets shelf_seen_at = now and so moves to the end of its bin for the next time.
// Per card: move to another bin or take it back into studying (the card stays in this run, with a note).
import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '@/core/auth/auth-provider';
import { reportError } from '@/core/monitoring/error-sink';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { FormMessage } from '@/shared/ui/form-message';
import { BackButton } from '@/shared/ui/header-buttons';
import { Screen } from '@/shared/ui/screen';
import { ErrorState, LoadingState } from '@/shared/ui/states';
import { radius, spacing, usePalette } from '@/shared/ui/theme';

import { CardFaces } from '../components/card-faces';
import { ShelfBinSheet } from '../components/shelf-bin-sheet';
import { loadCardContent } from '../data/card-content';
import { loadHiddenCardParts } from '../data/card-part-settings';
import type { DataContext } from '../data/context';
import { isShelfBin, listShelf, markShelfSeen, setShelfBin, unshelveCard, type ShelfBin } from '../data/shelf';
import { localQueryKey, useDataContext, useLocalQuery } from '../data/use-local-data';
import type { HiddenCardParts } from '../study/card-parts';
import { beginSyncPause, requestSync } from '../sync/sync-triggers';

export function ShelfReviewScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ bin: string }>();
  const parsed = Number(params.bin);
  const bin: ShelfBin = isShelfBin(parsed) ? parsed : 2;
  const context = useDataContext();
  const list = useLocalQuery(['shelf-review', bin], (db) => listShelf(db, bin));

  const title = t(`flashcards.shelf.bin.${bin}`);
  if (list.isError || context.isError) {
    return (
      <Screen title={title} headerLeft={<BackButton />}>
        <ErrorState message={t('common.error')} onRetry={() => list.refetch()} />
      </Screen>
    );
  }
  if (!list.data || !context.data) {
    return (
      <Screen title={title} headerLeft={<BackButton />}>
        <LoadingState />
      </Screen>
    );
  }
  if (list.data.length === 0) {
    return (
      <Screen title={title} headerLeft={<BackButton />}>
        <AppText tone="secondary">{t('flashcards.shelf.empty')}</AppText>
      </Screen>
    );
  }
  return (
    <ShelfReviewRun title={title} bin={bin} initialIds={list.data.map((item) => item.cardId)} ctx={context.data} />
  );
}

type Status = { kind: 'moved'; bin: ShelfBin } | { kind: 'restored' };

type RunProps = { title: string; bin: ShelfBin; initialIds: string[]; ctx: DataContext };

function ShelfReviewRun({ title, bin, initialIds, ctx }: RunProps) {
  const { t } = useTranslation();
  const palette = usePalette();
  const queryClient = useQueryClient();
  const { session: auth } = useAuth();
  // order fixed once: later changes (seen time, bin) must not reorder the running browse
  const [cardIds] = useState(initialIds);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [binSheet, setBinSheet] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [hiddenParts, setHiddenParts] = useState<HiddenCardParts>({});
  const seen = useRef(new Set<string>());
  const cardId = cardIds[index];

  useEffect(() => {
    let active = true;
    void loadHiddenCardParts().then((hidden) => active && setHiddenParts(hidden));
    return () => {
      active = false;
    };
  }, []);

  // each card once per run: to the end of its bin (taken-back cards are no longer on the shelf)
  useEffect(() => {
    if (seen.current.has(cardId)) return;
    seen.current.add(cardId);
    markShelfSeen(ctx, cardId).catch((error: unknown) =>
      reportError(error, { level: 'warning', context: { source: 'flashcards shelf seen' } }),
    );
  }, [cardId, ctx]);

  // like studying: no sync while browsing (each card shown is a write); on leaving reload and sync once
  useEffect(() => {
    const endSyncPause = beginSyncPause();
    return () => {
      void queryClient.invalidateQueries({ queryKey: localQueryKey(auth?.user.id) });
      endSyncPause();
      requestSync();
    };
  }, [queryClient, auth?.user.id]);

  const content = useLocalQuery(['shelf-card', cardId, JSON.stringify(hiddenParts)], (db) =>
    loadCardContent(db, cardId, hiddenParts),
  );

  async function run(action: () => Promise<void>, next: Status) {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      await action();
      setStatus((s) => ({ ...s, [cardId]: next }));
    } catch (error) {
      reportError(error, { context: { source: 'flashcards shelf change' } });
      setMessage(t('common.error'));
    } finally {
      setBusy(false);
    }
  }

  const current = status[cardId];
  const currentBin = current?.kind === 'moved' ? current.bin : bin;

  return (
    <Screen
      title={title}
      headerLeft={<BackButton />}
      footer={
        <View style={styles.navRow}>
          <View style={styles.navButton}>
            <Button
              variant="secondary"
              title={t('flashcards.shelf.previous')}
              onPress={() => setIndex((i) => i - 1)}
              disabled={index === 0}
            />
          </View>
          <View style={styles.navButton}>
            <Button
              title={t('flashcards.shelf.next')}
              onPress={() => setIndex((i) => i + 1)}
              disabled={index >= cardIds.length - 1}
            />
          </View>
        </View>
      }
    >
      <AppText variant="caption" tone="secondary">
        {t('flashcards.shelf.position', { index: index + 1, total: cardIds.length })}
      </AppText>
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        {content.data ? <CardFaces content={content.data} hidden={hiddenParts} /> : <LoadingState />}
      </View>
      {index >= cardIds.length - 1 ? (
        <AppText variant="caption" tone="secondary">
          {t('flashcards.shelf.reviewDone')}
        </AppText>
      ) : null}
      {current ? (
        <FormMessage
          tone="info"
          text={
            current.kind === 'restored'
              ? t('flashcards.shelf.restoredHint')
              : t('flashcards.shelf.movedHint', { bin: t(`flashcards.shelf.bin.${current.bin}`) })
          }
        />
      ) : null}
      {current?.kind !== 'restored' ? (
        <View style={styles.actions}>
          <Button
            variant="secondary"
            title={t('flashcards.shelf.changeBin')}
            onPress={() => setBinSheet(true)}
            disabled={busy}
          />
          <Button
            variant="secondary"
            title={t('flashcards.shelf.restore')}
            onPress={() => void run(() => unshelveCard(ctx, cardId), { kind: 'restored' })}
            disabled={busy}
          />
        </View>
      ) : null}
      {message ? <FormMessage tone="error" text={message} /> : null}
      <ShelfBinSheet
        visible={binSheet}
        title={t('flashcards.shelf.changeBin')}
        current={currentBin}
        onPick={(value) => {
          setBinSheet(false);
          if (value !== currentBin) void run(() => setShelfBin(ctx, cardId, value), { kind: 'moved', bin: value });
        }}
        onClose={() => setBinSheet(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md },
  actions: { gap: spacing.sm },
  navRow: { flexDirection: 'row', gap: spacing.sm },
  navButton: { flex: 1 },
});
