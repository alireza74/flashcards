// Vocabulary card (note type "vocabulary", template 0: word in front), built from its parts
// (study/card-parts.ts, study/vocabulary-fields.ts) instead of the text template:
// - front: article + word large; below small the government ("sich über + Akk"), word class, style and level
// - back: plural / forms small and grey; one block per sense, separated by a thin line: note (context or
//   phrase) small and grey, translation large (right-aligned and right-to-left for Persian/Arabic/Hebrew),
//   example in italics; then the separate field "example", synonyms and the memory aid (small, grey)
// Notes without the new fields show the old field "meaning" (one block per line, study/vocabulary.ts).
// Hidden parts are left out.

import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { spacing, usePalette } from '@/shared/ui/theme';

import { isPartVisible, type HiddenCardParts } from '../study/card-parts';
import { isRtl } from '../study/vocabulary';
import { headword, PLURAL_NONE, PLURAL_ONLY, type VocabularyView } from '../study/vocabulary-fields';

const TYPE_KEY = 'vocabulary';

type FrontProps = { view: VocabularyView; level: string | null; hidden: HiddenCardParts };

export function VocabularyFront({ view, level, hidden }: FrontProps) {
  const { t } = useTranslation();
  const palette = usePalette();
  const show = (part: string) => isPartVisible(hidden, TYPE_KEY, part);
  const details = [
    view.wordClass && show('wordClass') ? t(`flashcards.vocabulary.wordClass.${view.wordClass}`) : '',
    view.style && show('style') ? view.style : '',
    level && show('level') ? level : '',
  ].filter(Boolean);
  return (
    <View style={styles.front}>
      <Text style={[styles.word, { color: palette.text }]}>{headword(view)}</Text>
      {view.government && show('government') ? (
        <Text style={[styles.government, { color: palette.text }]}>{view.government}</Text>
      ) : null}
      {details.length > 0 ? (
        <Text style={[styles.level, { color: palette.textSecondary }]}>{details.join(' · ')}</Text>
      ) : null}
    </View>
  );
}

type BackProps = { view: VocabularyView; example: string; hidden: HiddenCardParts };

export function VocabularyBack({ view, example, hidden }: BackProps) {
  const { t } = useTranslation();
  const palette = usePalette();
  const show = (part: string) => isPartVisible(hidden, TYPE_KEY, part);
  const extraExample = show('example') ? example.trim() : '';
  const pluralText =
    view.plural === PLURAL_NONE
      ? t('flashcards.vocabulary.pluralNone')
      : view.plural === PLURAL_ONLY
        ? t('flashcards.vocabulary.pluralOnly')
        : view.plural
          ? `die ${view.plural}`
          : '';
  const wordInfo = [show('plural') ? pluralText : '', show('forms') ? view.forms : ''].filter(Boolean);
  // in old notes the forms stand in front of each meaning line
  const notePart = view.legacy ? 'forms' : 'note';

  return (
    <View style={styles.back}>
      {wordInfo.length > 0 ? (
        <Text style={[styles.forms, { color: palette.textSecondary }]}>{wordInfo.join(' · ')}</Text>
      ) : null}
      {view.senses.map((item, index) => {
        const rtl = isRtl(item.translation);
        return (
          <View key={index} style={styles.meaningBlock}>
            {index > 0 ? <View style={[styles.separator, { backgroundColor: palette.border }]} /> : null}
            {item.note && show(notePart) ? (
              <Text style={[styles.forms, { color: palette.textSecondary }]}>{item.note}</Text>
            ) : null}
            {item.translation && show('translation') ? (
              <Text style={[styles.translation, { color: palette.text }, rtl ? styles.rtl : styles.ltr]}>
                {item.translation}
              </Text>
            ) : null}
            {item.example && show('example') ? (
              <Text style={[styles.example, { color: palette.text }]}>{item.example}</Text>
            ) : null}
          </View>
        );
      })}
      {extraExample ? <Text style={[styles.example, { color: palette.text }]}>{extraExample}</Text> : null}
      {view.synonyms && show('synonyms') ? (
        <Text style={[styles.forms, { color: palette.textSecondary }]}>
          {t('flashcards.vocabulary.fields.synonyms')}: {view.synonyms}
        </Text>
      ) : null}
      {view.mnemonic && show('mnemonic') ? (
        <Text style={[styles.forms, { color: palette.textSecondary }]}>
          {t('flashcards.vocabulary.fields.mnemonic')}: {view.mnemonic}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  front: { alignItems: 'center', gap: spacing.xs },
  word: { fontSize: 24, lineHeight: 32, textAlign: 'center' },
  government: { fontSize: 16, lineHeight: 22, textAlign: 'center' },
  level: { fontSize: 13, lineHeight: 18 },
  back: { alignSelf: 'stretch', gap: spacing.md },
  meaningBlock: { gap: spacing.xs },
  separator: { height: 1, alignSelf: 'stretch', marginBottom: spacing.sm },
  forms: { fontSize: 14, lineHeight: 20 },
  translation: { fontSize: 22, lineHeight: 34 },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  ltr: { textAlign: 'left' },
  example: { fontSize: 16, lineHeight: 24, fontStyle: 'italic' },
});
