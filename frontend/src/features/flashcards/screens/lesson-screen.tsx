// Lesebildschirm einer Lektion: Text (RichText, variant "document"), Quellen, Fortschritt der Karten.
// Unten: ungelesen -> "Gelesen, Karten freischalten" (setzt read_at); gelesen -> "Karten lernen"
// (Lernsitzung nur mit den Karten dieser Lektion: /study?lesson=<id>).
// Am Ende: "Lektion loeschen" mit Rueckfrage (Lektion, ihre Notizen und Karten; data/lessons.ts deleteLesson).
// Tageslektion (Spur daily): Datum statt Nummer, keine Stufe.
// Quiz (:::quiz im Text): "Gelesen" erst, wenn jede Quizfrage einmal beantwortet ist (richtig oder falsch);
// gezaehlt nur in diesem Bildschirm, nichts wird gespeichert.

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { ConfirmButton } from '@/shared/ui/confirm-button';
import { FormMessage } from '@/shared/ui/form-message';
import { BackButton } from '@/shared/ui/header-buttons';
import { Screen } from '@/shared/ui/screen';
import { ErrorState, LoadingState } from '@/shared/ui/states';
import { spacing, usePalette } from '@/shared/ui/theme';

import { LessonProgressBar } from '../components/lesson-progress-bar';
import { RichText } from '../components/rich-text';
import { dailyLessonDate, deleteLesson, getLesson, markLessonRead } from '../data/lessons';
import { useLocalMutation, useLocalQuery } from '../data/use-local-data';
import { loadStudyCards } from '../study/queue';
import { loadStudySettings } from '../data/study-settings';
import { countQuizzes } from '../study/rich-text';

export function LessonScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const palette = usePalette();
  const { id } = useLocalSearchParams<{ id: string }>();

  const details = useLocalQuery(['lesson', id], async (db) => {
    const lesson = await getLesson(db, id);
    if (!lesson) return null;
    // Wie viele Karten dieser Lektion kaemen jetzt in einer Sitzung (nach dem Lesen)?
    const decks = await db.getAllAsync<{ id: string }>('SELECT id FROM decks WHERE deleted_at IS NULL', []);
    const { newTotalLimit } = await loadStudySettings(db);
    const load = await loadStudyCards(
      db,
      decks.map((deck) => deck.id),
      lesson.deckId,
      Date.now(),
      { lessonId: lesson.id, newTotalLimit },
    );
    return { lesson, studyCount: load.learning.length + load.queue.length };
  });
  const markRead = useLocalMutation((ctx, lessonId: string) => markLessonRead(ctx, lessonId));
  const remove = useLocalMutation((ctx, lessonId: string) => deleteLesson(ctx, lessonId));
  const body = details.data?.lesson.body ?? '';
  const quizTotal = useMemo(() => countQuizzes(body), [body]);
  const [answered, setAnswered] = useState<ReadonlySet<number>>(new Set());
  const onQuizAnswered = (quizId: number) =>
    setAnswered((previous) => (previous.has(quizId) ? previous : new Set(previous).add(quizId)));

  if (details.isPending) {
    return (
      <Screen title={t('flashcards.lessons.title')} headerLeft={<BackButton />}>
        <LoadingState />
      </Screen>
    );
  }
  if (details.isError || !details.data) {
    return (
      <Screen title={t('flashcards.lessons.title')} headerLeft={<BackButton />}>
        <ErrorState
          message={t(details.isError ? 'flashcards.lessons.loadError' : 'flashcards.lessons.notFound')}
          onRetry={() => details.refetch()}
        />
      </Screen>
    );
  }

  const { lesson, studyCount } = details.data;
  const read = lesson.readAt !== null;
  const date = lesson.track === 'daily' ? dailyLessonDate(lesson.code) : null;
  const answeredCount = Math.min(answered.size, quizTotal);
  const quizOpen = quizTotal - answeredCount;

  const footer = read ? (
    <View style={styles.footer}>
      {studyCount === 0 ? (
        <AppText tone="secondary" style={styles.center}>
          {t('flashcards.lessons.nothingToStudy')}
        </AppText>
      ) : null}
      <Button
        title={t('flashcards.lessons.studyCount', { count: studyCount })}
        disabled={studyCount === 0}
        // deck = section of the lesson: same start deck as the count above, so desk and pause rules
        // do not empty the session
        onPress={() => router.push({ pathname: '/study', params: { deck: lesson.deckId, lesson: lesson.id } })}
      />
    </View>
  ) : (
    <View style={styles.footer}>
      {quizOpen > 0 ? (
        <AppText tone="secondary" style={styles.center}>
          {t('flashcards.lessons.quizHint', { answered: answeredCount, total: quizTotal })}
        </AppText>
      ) : null}
      <Button
        title={t('flashcards.lessons.markRead')}
        loading={markRead.isPending}
        disabled={quizOpen > 0}
        onPress={() => markRead.mutate(lesson.id)}
      />
    </View>
  );

  return (
    <Screen title={date ?? lesson.code} headerLeft={<BackButton />} footer={footer}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.head}>
          <AppText variant="title">{lesson.title}</AppText>
          <AppText tone="secondary">
            {date
              ? t('flashcards.lessons.dailyOf', { date })
              : `${t(`flashcards.lessons.tracks.${lesson.track}`)} · ${t('flashcards.lessons.level', { level: lesson.level })}`}
            {' · '}
            {read
              ? t('flashcards.lessons.readOn', {
                  date: new Date(lesson.readAt!).toLocaleDateString(i18n.language),
                })
              : t('flashcards.lessons.unread')}
          </AppText>
        </View>

        <RichText source={lesson.body} variant="document" onQuizAnswered={read ? undefined : onQuizAnswered} />

        {lesson.sources ? (
          <View style={styles.section}>
            <AppText variant="heading">{t('flashcards.lessons.sources')}</AppText>
            <RichText source={lesson.sources} variant="document" />
          </View>
        ) : null}

        {lesson.progress.total > 0 ? (
          <View style={[styles.section, styles.progress, { borderColor: palette.border }]}>
            <AppText variant="heading">{t('flashcards.lessons.progressTitle')}</AppText>
            <LessonProgressBar progress={lesson.progress} />
            {!read ? (
              <AppText tone="secondary">{t('flashcards.lessons.lockedHint', { count: lesson.progress.total })}</AppText>
            ) : null}
          </View>
        ) : null}

        <View style={[styles.section, styles.progress, { borderColor: palette.border }]}>
          {remove.isError ? <FormMessage tone="error" text={t('flashcards.lessons.deleteError')} /> : null}
          <ConfirmButton
            title={t('flashcards.lessons.delete')}
            confirmText={t('flashcards.lessons.deleteConfirm')}
            cancelTitle={t('common.cancel')}
            onConfirm={() => remove.mutate(lesson.id, { onSuccess: () => router.back() })}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingBottom: spacing.lg },
  head: { gap: spacing.xs },
  section: { gap: spacing.sm },
  progress: { borderTopWidth: 1, paddingTop: spacing.md },
  footer: { gap: spacing.sm },
  center: { textAlign: 'center' },
});
