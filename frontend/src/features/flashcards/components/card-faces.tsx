// Front and back of a card shown together (shelf browsing: look only, no answer).
import { StyleSheet, View } from 'react-native';

import { spacing, usePalette } from '@/shared/ui/theme';

import type { CardContent } from '../data/card-content';
import type { HiddenCardParts } from '../study/card-parts';
import { RichText } from './rich-text';
import { VocabularyBack, VocabularyFront } from './vocabulary-card';

export function CardFaces({ content, hidden }: { content: CardContent; hidden: HiddenCardParts }) {
  const palette = usePalette();
  return (
    <View style={styles.content}>
      {content.vocabulary ? (
        <VocabularyFront view={content.vocabulary.view} level={content.vocabulary.level} hidden={hidden} />
      ) : (
        <RichText source={content.front} />
      )}
      <View style={[styles.divider, { backgroundColor: palette.border }]} />
      {content.vocabulary ? (
        <VocabularyBack view={content.vocabulary.view} example={content.vocabulary.example} hidden={hidden} />
      ) : (
        <RichText source={content.back} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  divider: { height: StyleSheet.hairlineWidth },
});
