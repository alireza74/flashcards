// Shelf ("Ablage", data/shelf.ts): cards taken out of studying, in three bins.
// Per bin: "Durchsehen" (look at the cards one by one, /shelf/<bin>) and the list of cards. Tapping a card opens a
// sheet to move it to another bin or to take it back into studying.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { BottomSheet } from '@/shared/ui/bottom-sheet';
import { Button } from '@/shared/ui/button';
import { BackButton } from '@/shared/ui/header-buttons';
import { ListRow } from '@/shared/ui/list-row';
import { Screen } from '@/shared/ui/screen';
import { SegmentedControl } from '@/shared/ui/segmented-control';
import { ErrorState, LoadingState } from '@/shared/ui/states';
import { spacing } from '@/shared/ui/theme';

import {
  countShelf,
  listShelf,
  setShelfBin,
  SHELF_BINS,
  unshelveCard,
  type ShelfBin,
  type ShelfItem,
} from '../data/shelf';
import { useLocalMutation, useLocalQuery } from '../data/use-local-data';

export function ShelfScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [bin, setBin] = useState<ShelfBin>(2);
  const [chosen, setChosen] = useState<ShelfItem | null>(null);

  const shelf = useLocalQuery(['shelf', bin], async (db) => ({
    counts: await countShelf(db),
    items: await listShelf(db, bin),
  }));
  const move = useLocalMutation((ctx, input: { cardId: string; bin: ShelfBin }) =>
    setShelfBin(ctx, input.cardId, input.bin),
  );
  const restore = useLocalMutation((ctx, cardId: string) => unshelveCard(ctx, cardId));

  const title = t('flashcards.shelf.title');
  if (shelf.isPending) {
    return (
      <Screen title={title} headerLeft={<BackButton />}>
        <LoadingState />
      </Screen>
    );
  }
  if (shelf.isError) {
    return (
      <Screen title={title} headerLeft={<BackButton />}>
        <ErrorState message={t('common.error')} onRetry={() => shelf.refetch()} />
      </Screen>
    );
  }
  const { counts, items } = shelf.data;

  return (
    <Screen title={title} headerLeft={<BackButton />}>
      <AppText tone="secondary">{t('flashcards.shelf.intro')}</AppText>
      <SegmentedControl
        label={t('flashcards.shelf.binLabel')}
        options={SHELF_BINS.map((value) => ({
          value: String(value),
          label: t('flashcards.shelf.binShort', { name: t(`flashcards.shelf.binTab.${value}`), count: counts[value] }),
        }))}
        value={String(bin)}
        onChange={(value) => setBin(Number(value) as ShelfBin)}
      />
      <AppText variant="heading">{t(`flashcards.shelf.bin.${bin}`)}</AppText>
      {items.length === 0 ? (
        <AppText tone="secondary">{t('flashcards.shelf.empty')}</AppText>
      ) : (
        <>
          <Button
            title={t('flashcards.shelf.review', { count: items.length })}
            onPress={() => router.push({ pathname: '/shelf/[bin]', params: { bin: String(bin) } })}
          />
          <View style={styles.list}>
            {items.map((item) => (
              <ListRow
                key={item.cardId}
                title={item.title || t('flashcards.shelf.noTitle')}
                subtitle={item.subtitle}
                onPress={() => setChosen(item)}
              />
            ))}
          </View>
        </>
      )}

      <BottomSheet visible={chosen !== null} title={chosen?.title ?? ''} onClose={() => setChosen(null)}>
        <View style={styles.list}>
          <Button
            title={t('flashcards.shelf.restore')}
            onPress={() => {
              if (chosen) restore.mutate(chosen.cardId);
              setChosen(null);
            }}
          />
          <AppText variant="caption" tone="secondary">
            {t('flashcards.shelf.moveTo')}
          </AppText>
          {SHELF_BINS.filter((value) => value !== bin).map((value) => (
            <Button
              key={value}
              variant="secondary"
              title={t(`flashcards.shelf.bin.${value}`)}
              onPress={() => {
                if (chosen) move.mutate({ cardId: chosen.cardId, bin: value });
                setChosen(null);
              }}
            />
          ))}
        </View>
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
});
