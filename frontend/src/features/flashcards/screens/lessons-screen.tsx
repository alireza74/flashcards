// Lektionsliste: drei Spuren zum Umschalten. Prozess / Technik gegliedert nach Stufe 1-3,
// Tageslektionen ohne Stufe, neueste zuerst, mit Datum statt Nummer.
// Je Lektion: Nummer (bzw. Datum), Titel, Status (ungelesen / gelesen) und Fortschrittsbalken der Karten.
// Tageslektionen: Filter-Chips mit den obersten Bereichen ihrer Karten (z. B. SAP GTT, Expo), "Alle" vorgewaehlt.
// Antippen oeffnet den Lesebildschirm (/lessons/<id>). Erklaerung: docs/lernen/21-lektionen.md

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { addBreadcrumb } from '@/core/monitoring/breadcrumbs';
import { AppText } from '@/shared/ui/app-text';
import { BackButton } from '@/shared/ui/header-buttons';
import { Screen } from '@/shared/ui/screen';
import { ChipSelect } from '@/shared/ui/chip-select';
import { SegmentedControl } from '@/shared/ui/segmented-control';
import { ErrorState, LoadingState } from '@/shared/ui/states';
import { radius, spacing, usePalette } from '@/shared/ui/theme';

import { LessonProgressBar } from '../components/lesson-progress-bar';
import {
  areaNames,
  dailyLessonAreas,
  dailyLessonDate,
  dailyLessons,
  filterByArea,
  groupByLevel,
  listLessons,
  TRACKS,
  type LessonSummary,
  type Track,
} from '../data/lessons';
import { useLocalQuery } from '../data/use-local-data';

export function LessonsScreen() {
  const { t } = useTranslation();
  const lessons = useLocalQuery(['lessons'], async (db) => ({
    list: await listLessons(db),
    areas: await dailyLessonAreas(db),
  }));
  const [chosenTrack, setTrack] = useState<Track | null>(null);
  // '' = alle Bereiche (ein Bereich hat nie einen leeren Namen)
  const [area, setArea] = useState('');

  if (lessons.isPending) {
    return (
      <Screen title={t('flashcards.lessons.title')} headerLeft={<BackButton />}>
        <LoadingState />
      </Screen>
    );
  }
  if (lessons.isError) {
    return (
      <Screen title={t('flashcards.lessons.title')} headerLeft={<BackButton />}>
        <ErrorState message={t('flashcards.lessons.loadError')} onRetry={() => lessons.refetch()} />
      </Screen>
    );
  }

  // Ohne eigene Wahl: die Spur, in der noch etwas ungelesen ist (sonst Prozess)
  const track =
    chosenTrack ??
    TRACKS.find((candidate) => lessons.data.list.some((l) => l.track === candidate && l.readAt === null)) ??
    'process';
  const groups = track === 'daily' ? [] : groupByLevel(lessons.data.list, track);
  const areas = areaNames(lessons.data.areas);
  // gewaehlter Bereich, den es nicht mehr gibt (z. B. Lektion geloescht): wieder alle
  const activeArea = areas.includes(area) ? area : '';
  const daily =
    track === 'daily'
      ? filterByArea(dailyLessons(lessons.data.list), lessons.data.areas, activeArea === '' ? null : activeArea)
      : [];

  return (
    <Screen title={t('flashcards.lessons.title')} headerLeft={<BackButton />}>
      <ScrollView contentContainerStyle={styles.content}>
        <SegmentedControl
          label={t('flashcards.lessons.trackLabel')}
          options={TRACKS.map((value) => ({ value, label: t(`flashcards.lessons.tracks.${value}`) }))}
          value={track}
          onChange={setTrack}
        />
        {track === 'daily' && areas.length > 1 ? (
          <ChipSelect
            label={t('flashcards.lessons.areaFilter')}
            value={activeArea}
            onChange={setArea}
            options={[
              { value: '', label: t('flashcards.lessons.allAreas') },
              ...areas.map((name) => ({ value: name, label: name })),
            ]}
          />
        ) : null}
        {groups.length === 0 && daily.length === 0 ? (
          <View style={styles.empty}>
            <AppText>{t('flashcards.lessons.empty')}</AppText>
            <AppText tone="secondary">{t('flashcards.lessons.emptyHint')}</AppText>
          </View>
        ) : null}
        {daily.length > 0 ? (
          <View style={styles.group}>
            {daily.map((lesson) => (
              <LessonRow key={lesson.id} lesson={lesson} />
            ))}
          </View>
        ) : null}
        {groups.map((group) => (
          <View key={group.level} style={styles.group}>
            <AppText variant="heading">{t('flashcards.lessons.level', { level: group.level })}</AppText>
            {group.lessons.map((lesson) => (
              <LessonRow key={lesson.id} lesson={lesson} />
            ))}
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

function LessonRow({ lesson }: { lesson: LessonSummary }) {
  const { t } = useTranslation();
  const router = useRouter();
  const palette = usePalette();
  const read = lesson.readAt !== null;
  const status = t(read ? 'flashcards.lessons.read' : 'flashcards.lessons.unread');
  const title = `${(lesson.track === 'daily' && dailyLessonDate(lesson.code)) || lesson.code} ${lesson.title}`;

  return (
    <Pressable
      role="button"
      aria-label={`${title}, ${status}`}
      onPress={() => {
        addBreadcrumb('ui', `Lektion: ${lesson.code}`);
        router.push({ pathname: '/lessons/[id]', params: { id: lesson.id } });
      }}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: palette.background, borderColor: palette.border },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.rowHead}>
        <AppText variant="label" style={styles.rowTitle}>
          {title}
        </AppText>
        <View
          style={[
            styles.badge,
            read ? { borderColor: palette.border } : { borderColor: palette.primary, backgroundColor: palette.primary },
          ]}
        >
          <AppText variant="caption" style={{ color: read ? palette.textSecondary : palette.onPrimary }}>
            {status}
          </AppText>
        </View>
      </View>
      {lesson.progress.total > 0 ? <LessonProgressBar progress={lesson.progress} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingBottom: spacing.lg },
  empty: { gap: spacing.xs },
  group: { gap: spacing.sm },
  row: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rowTitle: { flex: 1 },
  badge: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: 2 },
  pressed: { opacity: 0.7 },
});
