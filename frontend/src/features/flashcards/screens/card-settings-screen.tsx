// Learning settings (/card-settings, opened from the profile): desk order of several books (data/desk-order.ts,
// moved here from the desk 10.12.2026), which optional fields the vocabulary editor shows
// (study/vocabulary-editor.ts) and which parts the study card shows (study/card-parts.ts).
// All are stored per device (AsyncStorage) and saved on every tap; a selected chip means "visible".

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Card } from '@/shared/ui/card';
import { ChipMultiSelect } from '@/shared/ui/chip-select';
import { BackButton } from '@/shared/ui/header-buttons';
import { Screen } from '@/shared/ui/screen';
import { SegmentedControl } from '@/shared/ui/segmented-control';
import { spacing } from '@/shared/ui/theme';

import { loadHiddenCardParts, saveHiddenCardParts } from '../data/card-part-settings';
import { loadDeskOrder, saveDeskOrder } from '../data/desk-order';
import { loadHiddenEditorItems, saveHiddenEditorItems } from '../data/vocabulary-editor-settings';
import { CARD_PARTS, type HiddenCardParts } from '../study/card-parts';
import type { DeskOrder } from '../study/library-scope';
import { DEFAULT_HIDDEN_EDITOR_ITEMS, EDITOR_ITEMS } from '../study/vocabulary-editor';

const TYPE_KEY = 'vocabulary';

/** Toggle one key in a list of hidden keys. */
function toggle(list: readonly string[], key: string): string[] {
  return list.includes(key) ? list.filter((k) => k !== key) : [...list, key];
}

export function CardSettingsScreen() {
  const { t } = useTranslation();
  const [hiddenEditor, setHiddenEditor] = useState<string[]>([...DEFAULT_HIDDEN_EDITOR_ITEMS]);
  const [hiddenParts, setHiddenParts] = useState<HiddenCardParts>({});
  const [deskOrder, setDeskOrder] = useState<DeskOrder | null>(null);

  useEffect(() => {
    let active = true;
    void loadHiddenEditorItems().then((hidden) => active && setHiddenEditor(hidden));
    void loadHiddenCardParts().then((hidden) => active && setHiddenParts(hidden));
    void loadDeskOrder().then((order) => active && setDeskOrder(order));
    return () => {
      active = false;
    };
  }, []);

  const editorKeys = EDITOR_ITEMS.map((item) => item.key);
  const partKeys = (CARD_PARTS[TYPE_KEY] ?? []).map((part) => part.key);
  const hiddenVocabularyParts = hiddenParts[TYPE_KEY] ?? [];

  function toggleEditor(key: string) {
    const next = toggle(hiddenEditor, key);
    setHiddenEditor(next);
    void saveHiddenEditorItems(next);
  }

  function chooseDeskOrder(order: DeskOrder) {
    setDeskOrder(order);
    void saveDeskOrder(order);
  }

  function togglePart(key: string) {
    const next: HiddenCardParts = { ...hiddenParts, [TYPE_KEY]: toggle(hiddenVocabularyParts, key) };
    setHiddenParts(next);
    void saveHiddenCardParts(next);
  }

  return (
    <Screen title={t('flashcards.cardSettings.title')} headerLeft={<BackButton />}>
      <ScrollView contentContainerStyle={styles.content}>
        <AppText tone="secondary">{t('flashcards.cardSettings.intro')}</AppText>
        {deskOrder ? (
          <Card title={t('flashcards.desk.title')}>
            <SegmentedControl
              label={t('flashcards.desk.orderLabel')}
              options={[
                { value: 'sequential', label: t('flashcards.desk.orderSequential') },
                { value: 'alternate', label: t('flashcards.desk.orderAlternate') },
              ]}
              value={deskOrder}
              onChange={chooseDeskOrder}
            />
          </Card>
        ) : null}
        <Card title={t('flashcards.cardSettings.editorTitle')}>
          <AppText variant="caption" tone="secondary">
            {t('flashcards.cardSettings.editorHint')}
          </AppText>
          <ChipMultiSelect
            values={editorKeys.filter((key) => !hiddenEditor.includes(key))}
            onToggle={toggleEditor}
            options={editorKeys.map((key) => ({ value: key, label: t(`flashcards.cardSettings.editorItems.${key}`) }))}
          />
        </Card>
        <Card title={t('flashcards.cardSettings.cardTitle')}>
          <ChipMultiSelect
            values={partKeys.filter((key) => !hiddenVocabularyParts.includes(key))}
            onToggle={togglePart}
            options={partKeys.map((key) => ({ value: key, label: t(`flashcards.cardParts.vocabulary.${key}`) }))}
          />
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingBottom: spacing.lg },
});
