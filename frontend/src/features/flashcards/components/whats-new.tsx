// "What's new" sheet (data/whats-new.ts). useWhatsNewOnStart: once after an update; the root layout checks at app
// start (before the introduction can finish) and shows the sheet while signed in. WhatsNewSheet is also opened from
// the help screen.
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { reportError } from '@/core/monitoring/error-sink';
import { AppText } from '@/shared/ui/app-text';
import { BottomSheet } from '@/shared/ui/bottom-sheet';
import { Button } from '@/shared/ui/button';
import { spacing, usePalette } from '@/shared/ui/theme';

import { checkWhatsNew, markWhatsNewSeen, WHATS_NEW_ITEMS } from '../data/whats-new';

export function WhatsNewSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const palette = usePalette();
  return (
    <BottomSheet
      visible={visible}
      title={t('flashcards.whatsNew.title')}
      onClose={onClose}
      footer={<Button title={t('flashcards.whatsNew.close')} onPress={onClose} />}
    >
      <View style={styles.list}>
        <AppText tone="secondary">{t('flashcards.whatsNew.intro')}</AppText>
        {WHATS_NEW_ITEMS.map((item) => (
          <View key={item} style={styles.item}>
            <View style={[styles.dot, { backgroundColor: palette.primary }]} />
            <View style={styles.itemText}>
              <AppText variant="label">{t(`flashcards.whatsNew.items.${item}.title`)}</AppText>
              <AppText tone="secondary">{t(`flashcards.whatsNew.items.${item}.text`)}</AppText>
            </View>
          </View>
        ))}
      </View>
    </BottomSheet>
  );
}

/** Check once at app start (called at the top of the root navigator, before the introduction can finish). */
export function useWhatsNewOnStart() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let active = true;
    checkWhatsNew()
      .then((show) => active && setVisible(show))
      .catch((error: unknown) => reportError(error, { level: 'warning', context: { source: 'whats new' } }));
    return () => {
      active = false;
    };
  }, []);
  const close = () => {
    setVisible(false);
    markWhatsNewSeen().catch(() => undefined);
  };
  return { visible, close };
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  item: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 7 },
  itemText: { flex: 1, gap: 2 },
});
