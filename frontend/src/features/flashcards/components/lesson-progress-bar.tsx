// Fortschritt einer Lektion als Balken: dunkel = sicher (Abstand >= 21 Tage), hell = gelernt, Rest = offen.
// Farben wie die Kartei-Box (gefestigt / jung). Farbe ist nie das einzige Signal: der Text darunter
// nennt die Zahlen, und der Balken hat eine Beschreibung fuer Bildschirmleser.

import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { radius, spacing, usePalette } from '@/shared/ui/theme';

import type { LessonProgress } from '../data/lessons';
import { useBoxColors } from './box-bar';

export function LessonProgressBar({ progress, showText = true }: { progress: LessonProgress; showText?: boolean }) {
  const { t } = useTranslation();
  const palette = usePalette();
  const colors = useBoxColors();
  const { total, learned, mature } = progress;
  const share = (value: number) => (total === 0 ? 0 : Math.min(1, value / total));
  const label = t('flashcards.lessons.progressLabel', { learned, mature, total });

  return (
    <View style={styles.wrapper}>
      <View
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={learned}
        style={[styles.track, { backgroundColor: palette.border }]}
      >
        <View style={{ flex: share(mature), backgroundColor: colors.mature }} />
        <View style={{ flex: share(learned - mature), backgroundColor: colors.young }} />
        <View style={{ flex: 1 - share(learned) }} />
      </View>
      {showText ? (
        <AppText variant="caption" tone="secondary">
          {label}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  track: { flexDirection: 'row', height: 8, borderRadius: radius.sm, overflow: 'hidden' },
});
