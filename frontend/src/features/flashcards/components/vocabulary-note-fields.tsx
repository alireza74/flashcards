// Input mask of a vocabulary note (screens/note-editor-screen.tsx); fields: study/vocabulary-fields.ts.
// - word (required, first field: duplicate hint), word class, for nouns article buttons der/die/das (several
//   allowed, stored as "der/das") and plural, forms with a hint per word class, government
// - sense 1 always; "Bedeutung hinzufuegen" opens sense 2, then 3 (filled senses are open from the start)
// - the old field "meaning" only while the note still has text there (until the conversion)
// The parent remounts this component for "save and next" (key), which resets the open senses.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { ChipMultiSelect, ChipSelect } from '@/shared/ui/chip-select';
import { TextField } from '@/shared/ui/text-field';
import { spacing } from '@/shared/ui/theme';

import {
  ARTICLES,
  isWordClass,
  MAX_SENSES,
  parseArticles,
  PLURAL_NONE,
  PLURAL_ONLY,
  SENSE_PARTS,
  senseKey,
  showsNounFields,
  toggleArticle,
  usedSenseCount,
  WORD_CLASSES,
  type WordClass,
} from '../study/vocabulary-fields';

const NONE = 'none';
type PluralKind = 'form' | 'none' | 'only';

function pluralKind(value: string): PluralKind {
  if (value === PLURAL_NONE) return 'none';
  if (value === PLURAL_ONLY) return 'only';
  return 'form';
}

type Props = {
  fields: Record<string, string>;
  onChange: (key: string, value: string) => void;
};

export function VocabularyNoteFields({ fields, onChange }: Props) {
  const { t } = useTranslation();
  const [senseCount, setSenseCount] = useState(() => usedSenseCount(fields));
  const [showOldMeaning] = useState(() => (fields.meaning ?? '').trim() !== '');

  const value = (key: string) => fields[key] ?? '';
  const wordClass = value('word_class');
  const plural = value('plural');
  const label = (key: string) => t(`flashcards.vocabulary.fields.${key}`);

  const textField = (
    key: string,
    options: { multiline?: boolean; hint?: string; autoFocus?: boolean; label?: string } = {},
  ) => (
    <TextField
      key={key}
      label={options.label ?? label(key)}
      hint={options.hint}
      value={value(key)}
      onChangeText={(text) => onChange(key, text)}
      autoFocus={options.autoFocus}
      multiline={options.multiline}
      textAlignVertical="top"
      autoCapitalize="none"
    />
  );

  return (
    <View style={styles.form}>
      {textField('word', { autoFocus: true, hint: t('flashcards.vocabulary.hints.word') })}

      <ChipSelect<WordClass | typeof NONE>
        label={label('word_class')}
        value={isWordClass(wordClass) ? wordClass : NONE}
        onChange={(choice) => onChange('word_class', choice === NONE ? '' : choice)}
        options={[
          { value: NONE, label: t('flashcards.vocabulary.wordClass.none') },
          ...WORD_CLASSES.map((code) => ({ value: code, label: t(`flashcards.vocabulary.wordClass.${code}`) })),
        ]}
      />

      {showsNounFields(wordClass) ? (
        <>
          <ChipMultiSelect
            label={label('article')}
            values={parseArticles(value('article'))}
            onToggle={(article) => onChange('article', toggleArticle(value('article'), article))}
            options={ARTICLES.map((article) => ({ value: article, label: article }))}
          />
          <ChipSelect<PluralKind>
            label={label('plural')}
            value={pluralKind(plural)}
            onChange={(kind) =>
              onChange('plural', kind === 'none' ? PLURAL_NONE : kind === 'only' ? PLURAL_ONLY : '')
            }
            options={[
              { value: 'form', label: t('flashcards.vocabulary.pluralForm') },
              { value: 'none', label: t('flashcards.vocabulary.pluralNone') },
              { value: 'only', label: t('flashcards.vocabulary.pluralOnly') },
            ]}
          />
          {pluralKind(plural) === 'form' ? textField('plural', {
                label: t('flashcards.vocabulary.fields.pluralForm'),
                hint: t('flashcards.vocabulary.hints.plural'),
              }) : null}
        </>
      ) : null}

      {textField('forms', {
        hint: t(`flashcards.vocabulary.hints.forms.${isWordClass(wordClass) ? wordClass : NONE}`, {
          defaultValue: t('flashcards.vocabulary.hints.forms.none'),
        }),
      })}
      {textField('government', { hint: t('flashcards.vocabulary.hints.government') })}

      {Array.from({ length: senseCount }, (_, i) => i + 1).map((n) => (
        <View key={n} style={styles.sense}>
          <AppText variant="label">{t('flashcards.vocabulary.sense', { n })}</AppText>
          {SENSE_PARTS.map((part) => (
            <TextField
              key={part}
              label={t(`flashcards.vocabulary.senseParts.${part}`)}
              // the hint once is enough
              hint={part === 'note' && n === 1 ? t('flashcards.vocabulary.hints.note') : undefined}
              value={value(senseKey(n, part))}
              onChangeText={(text) => onChange(senseKey(n, part), text)}
              multiline={part === 'example'}
              textAlignVertical="top"
              autoCapitalize="none"
            />
          ))}
        </View>
      ))}
      {senseCount < MAX_SENSES ? (
        <Button variant="link" title={t('flashcards.vocabulary.addSense')} onPress={() => setSenseCount((c) => c + 1)} />
      ) : null}

      {textField('example', { multiline: true })}
      {showOldMeaning ? textField('meaning', { multiline: true, hint: t('flashcards.vocabulary.hints.meaning') }) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  sense: { gap: spacing.sm },
});
