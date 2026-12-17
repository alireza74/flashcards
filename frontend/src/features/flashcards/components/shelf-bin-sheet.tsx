// Choose a shelf bin (data/shelf.ts): when putting a card on the shelf and when moving it to another bin.
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { BottomSheet } from '@/shared/ui/bottom-sheet';
import { Button } from '@/shared/ui/button';
import { spacing } from '@/shared/ui/theme';

import { SHELF_BINS, type ShelfBin } from '../data/shelf';

type Props = {
  visible: boolean;
  title: string;
  hint?: string;
  /** bin the card lies in now (shown as chosen) */
  current?: ShelfBin;
  onPick: (bin: ShelfBin) => void;
  onClose: () => void;
};

export function ShelfBinSheet({ visible, title, hint, current, onPick, onClose }: Props) {
  const { t } = useTranslation();
  return (
    <BottomSheet visible={visible} title={title} onClose={onClose}>
      <View style={styles.list}>
        {hint ? (
          <AppText variant="caption" tone="secondary">
            {hint}
          </AppText>
        ) : null}
        {SHELF_BINS.map((bin) => (
          <Button
            key={bin}
            variant={bin === current ? 'primary' : 'secondary'}
            title={t(`flashcards.shelf.bin.${bin}`)}
            onPress={() => onPick(bin)}
          />
        ))}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
});
