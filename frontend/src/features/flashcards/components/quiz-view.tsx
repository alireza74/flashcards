// Quizfrage im Text (Regeln in study/quiz.ts):
// - Antworten als Knoepfe; ein Tipp waehlt aus und zeigt sofort: richtig/falsch, die richtige Antwort
//   (gruen markiert) und die Erklaerung
// - "Nochmal" setzt die Frage zurueck
// - onAnswered meldet die erste Antwort (fuer "gelesen erst nach dem Quiz", screens/lesson-screen.tsx)
// Gleiche Darstellung in Lektionen und Karten.

import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { radius, spacing, usePalette } from '@/shared/ui/theme';

import type { Quiz } from '../study/quiz';
import type { Inline } from '../study/rich-text';

type Props = {
  quiz: Quiz;
  renderInline: (parts: Inline[], key: string | number) => ReactNode;
  onAnswered?: () => void;
};

export function QuizView({ quiz, renderInline, onAnswered }: Props) {
  const { t } = useTranslation();
  const palette = usePalette();
  const [chosen, setChosen] = useState<number | null>(null);
  const answered = chosen !== null;
  const right = answered && quiz.options[chosen].correct;

  const choose = (index: number) => {
    if (answered) return;
    setChosen(index);
    onAnswered?.();
  };

  return (
    <View style={[styles.box, { borderColor: palette.border, backgroundColor: palette.surface }]}>
      <Text style={[styles.label, { color: palette.textSecondary }]}>{t('flashcards.richText.quiz')}</Text>
      <Text style={[styles.question, { color: palette.text }]}>{renderInline(quiz.question, 0)}</Text>
      <View style={styles.options}>
        {quiz.options.map((option, index) => {
          // Nach der Antwort: richtige gruen, falsch gewaehlte rot, Rest neutral
          const showRight = answered && option.correct;
          const showWrong = answered && index === chosen && !option.correct;
          return (
            <Pressable
              key={index}
              role="button"
              aria-disabled={answered}
              onPress={() => choose(index)}
              style={({ pressed }) => [
                styles.option,
                {
                  borderColor: showRight ? palette.success : showWrong ? palette.danger : palette.border,
                  backgroundColor: showRight
                    ? palette.successSurface
                    : showWrong
                      ? palette.dangerSurface
                      : palette.background,
                },
                pressed && !answered ? styles.pressed : null,
              ]}
            >
              <Text style={[styles.optionText, { color: palette.text }]}>
                {showRight ? '✓ ' : showWrong ? '✗ ' : ''}
                {renderInline(option.text, 0)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {answered ? (
        <View style={styles.result} aria-live="polite">
          <Text style={[styles.verdict, { color: right ? palette.success : palette.danger }]}>
            {t(right ? 'flashcards.richText.quizRight' : 'flashcards.richText.quizWrong')}
          </Text>
          {quiz.explanation ? (
            <Text style={[styles.explanation, { color: palette.text }]}>{renderInline(quiz.explanation, 0)}</Text>
          ) : null}
          <Pressable role="button" onPress={() => setChosen(null)} hitSlop={8}>
            <Text style={[styles.retry, { color: palette.primary }]}>{t('flashcards.richText.quizRetry')}</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm },
  label: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase' },
  question: { fontSize: 17, lineHeight: 25, fontWeight: '600' },
  options: { gap: spacing.sm },
  option: { borderWidth: 1, borderRadius: radius.sm, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, minHeight: 44, justifyContent: 'center' },
  optionText: { fontSize: 16, lineHeight: 23 },
  pressed: { opacity: 0.7 },
  result: { gap: spacing.xs },
  verdict: { fontSize: 16, fontWeight: '700' },
  explanation: { fontSize: 15, lineHeight: 22 },
  retry: { fontSize: 15, fontWeight: '600', paddingVertical: spacing.xs },
});
