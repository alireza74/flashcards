// Learning settings (/card-settings, opened from the profile): desk order of several books and total limit of new
// cards (synced between devices since 17.12.2026, data/study-settings.ts), which optional fields the vocabulary
// editor shows (study/vocabulary-editor.ts) and which parts the study card shows (study/card-parts.ts); these two
// are stored per device (AsyncStorage). All are saved on every tap; a selected chip means "visible".
// Export (improvement 33): cards and learning history as CSV from the local database (data/export-csv.ts).

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet } from 'react-native';

import { reportError } from '@/core/monitoring/error-sink';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { ChipMultiSelect } from '@/shared/ui/chip-select';
import { BackButton } from '@/shared/ui/header-buttons';
import { Screen } from '@/shared/ui/screen';
import { SegmentedControl } from '@/shared/ui/segmented-control';
import { spacing } from '@/shared/ui/theme';

import { loadHiddenCardParts, saveHiddenCardParts } from '../data/card-part-settings';
import { NumberStepper } from '../components/number-stepper';
import { cardsCsv, historyCsv } from '../data/export-csv';
import { exportFileName, shareCsv } from '../data/export-file';
import { MAX_PER_DAY } from '../data/pensum';
import { loadStudySettings, saveStudySettings, type StudySettings } from '../data/study-settings';
import { useDataContext, useLocalMutation, useLocalQuery } from '../data/use-local-data';
import type { LocalDb } from '../db/local-db-types';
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
  const settings = useLocalQuery(['study-settings'], loadStudySettings);
  // saving also reloads desk and study counts (useLocalMutation invalidates all local queries)
  const saveSettings = useLocalMutation((ctx, change: Partial<StudySettings>) => saveStudySettings(ctx, change));
  const context = useDataContext();
  const [exporting, setExporting] = useState<'cards' | 'history' | null>(null);
  const [exportFailed, setExportFailed] = useState(false);
  const deskOrder = settings.data?.deskOrder ?? null;
  const newTotalLimit = settings.data?.newTotalLimit ?? null;

  useEffect(() => {
    let active = true;
    void loadHiddenEditorItems().then((hidden) => active && setHiddenEditor(hidden));
    void loadHiddenCardParts().then((hidden) => active && setHiddenParts(hidden));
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
    saveSettings.mutate({ deskOrder: order });
  }

  function changeNewTotalLimit(limit: number) {
    saveSettings.mutate({ newTotalLimit: limit });
  }

  async function runExport(kind: 'cards' | 'history') {
    const db: LocalDb | undefined = context.data?.db;
    if (!db) return;
    setExporting(kind);
    setExportFailed(false);
    try {
      const text = kind === 'cards' ? await cardsCsv(db) : await historyCsv(db);
      await shareCsv(exportFileName(kind === 'cards' ? 'karten' : 'lernhistorie'), text);
    } catch (error) {
      setExportFailed(true);
      reportError(error, { context: { source: 'flashcards export' } });
    } finally {
      setExporting(null);
    }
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
            {newTotalLimit !== null ? (
              <>
                <NumberStepper
                  label={t('flashcards.desk.newTotalLimit')}
                  value={newTotalLimit}
                  onChange={changeNewTotalLimit}
                  step={5}
                  max={MAX_PER_DAY}
                  decreaseLabel={t('flashcards.pensum.decrease')}
                  increaseLabel={t('flashcards.pensum.increase')}
                />
                <AppText variant="caption" tone="secondary">
                  {t('flashcards.desk.newTotalLimitHint')}
                </AppText>
              </>
            ) : null}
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
        <Card title={t('flashcards.cardSettings.exportTitle')}>
          <AppText variant="caption" tone="secondary">
            {t('flashcards.cardSettings.exportHint')}
          </AppText>
          <Button
            variant="secondary"
            title={t('flashcards.cardSettings.exportCards')}
            onPress={() => void runExport('cards')}
            disabled={exporting !== null || !context.data}
          />
          <Button
            variant="secondary"
            title={t('flashcards.cardSettings.exportHistory')}
            onPress={() => void runExport('history')}
            disabled={exporting !== null || !context.data}
          />
          {exportFailed ? (
            <AppText tone="secondary">{t('flashcards.cardSettings.exportError')}</AppText>
          ) : null}
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingBottom: spacing.lg },
});
