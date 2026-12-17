// Help "So funktioniert die App" (/help, from the profile): seven short cards, each with a symbol, a title and one
// or two sentences. Texts under flashcards.help.items. Below: open the "what's new" note again.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { BackButton } from '@/shared/ui/header-buttons';
import { Icon, type IconName } from '@/shared/ui/icons';
import { Screen } from '@/shared/ui/screen';
import { radius, spacing, usePalette } from '@/shared/ui/theme';

import { WhatsNewSheet } from '../components/whats-new';

const HELP_ITEMS: readonly { key: string; icon: IconName }[] = [
  { key: 'library', icon: 'library' },
  { key: 'desk', icon: 'desk' },
  { key: 'study', icon: 'play' },
  { key: 'lessons', icon: 'check' },
  { key: 'practice', icon: 'flag' },
  { key: 'shelf', icon: 'archive' },
  { key: 'sync', icon: 'profile' },
];

export function HelpScreen() {
  const { t } = useTranslation();
  const palette = usePalette();
  const [whatsNew, setWhatsNew] = useState(false);

  return (
    <Screen title={t('flashcards.help.title')} headerLeft={<BackButton />}>
      <AppText tone="secondary">{t('flashcards.help.intro')}</AppText>
      {HELP_ITEMS.map((item) => (
        <View key={item.key} style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={[styles.badge, { borderColor: palette.primary }]}>
            <Icon name={item.icon} color={palette.primary} size={20} />
          </View>
          <View style={styles.text}>
            <AppText variant="label">{t(`flashcards.help.items.${item.key}.title`)}</AppText>
            <AppText tone="secondary">{t(`flashcards.help.items.${item.key}.text`)}</AppText>
          </View>
        </View>
      ))}
      <Button variant="secondary" title={t('flashcards.help.whatsNew')} onPress={() => setWhatsNew(true)} />
      <WhatsNewSheet visible={whatsNew} onClose={() => setWhatsNew(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  badge: { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
});
