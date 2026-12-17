// Deckseite: Kartei-Box (Faecher anklickbar), Unterdecks, Zeile "Karten ansehen" (eigene Seite /browse). Menue: umbenennen, Unterdeck, loeschen.
// Bibliothek (Baustein 4, docs/Karteikarten-Wissen.md 4a "Bedienung"):
//   - Buch, Kapitel, Abschnitt: Inhaltsverzeichnis mit Fortschritt (gelernt/Karten, fertig, zugeklappt, Lektion)
//     statt der Unterdeck-Liste.
//   - Buch: Zustand (see Navigation building block 3 below), "Buch-Einstellungen" (neue Karten pro Tag,
//     Reihenfolge, Niveau-Filter).
//   - Kapitel, Abschnitt: "Pausieren" / "Fortsetzen"; Abschnitt mit Lektion: Zeile "Lektion lesen".
//   - "Lernen" auf jeder Ebene (Knopf unten); die Regeln dazu stehen in study/library-scope.ts.
// Navigation Baustein 2 (10.12.2026, Karteikarten-Wissen.md 4b): study modes as a row of buttons on top
// (Testen, Spielen only with vocabulary cards, Statistik, Karten); row "Buch-Einstellungen" (sheet with a link to
// the detailed Lernpensum) or "Lernpensum" for other decks; the "..." menu keeps only rare actions
// (rename, subdeck, Anki import, delete).
// Navigation building block 3: book state switch Lerne ich gerade / Pausiert / Im Regal (setBookState) and the
// mark "fertig" (all cards learned at least once; reviews go on). Chapter/section: "Pausieren"/"Fortsetzen".
// Navigation building block 4 (outline as a path): row "Weiter bei <Abschnitt>" on top (bookmark, opens the
// section); chapters folded with "x von y Abschnitten fertig", only the chapter with the bookmark open; finished
// sections folded ("n fertige anzeigen"). Folding is view state only, not stored.
// Page per level (improvement 39, 17.12.2026): section = lesson, pause, card box, button "Karten"; chapter = pause,
// contents, button "Karten"; book = continue at, button row, contents, the rest (state, card box, book settings,
// card count) under the foldable "Verwalten". Decks outside book/chapter/section keep the full page.
// Block 5 (17.12.2026): Testen and Spielen under the heading "Ueben" (does not count as learning, improvement 23);
// the Lernpensum page is gone (improvement 24): settings live in the profile (device) and in the book settings,
// areas without library have no settings row any more. The book settings show the expected answers of the next
// 7 days for the chosen "neue pro Tag" (improvement 32, data/review-forecast.ts).

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { BottomSheet } from '@/shared/ui/bottom-sheet';
import { Button } from '@/shared/ui/button';
import { BackButton, MoreMenu } from '@/shared/ui/header-buttons';
import { ListRow } from '@/shared/ui/list-row';
import { Screen } from '@/shared/ui/screen';
import { SegmentedControl } from '@/shared/ui/segmented-control';
import { ErrorState, LoadingState } from '@/shared/ui/states';
import { TextField } from '@/shared/ui/text-field';
import { radius, spacing, usePalette } from '@/shared/ui/theme';

import { BoxBar } from '../components/box-bar';
import { LevelFilterSelect } from '../components/level-filter-select';
import { NumberStepper } from '../components/number-stepper';
import {
  bookmarkOf,
  bookProgress,
  bookStateOf,
  foldFinished,
  getBookSettings,
  getOutline,
  groupOutline,
  hasLevelNotes,
  parseSteps,
  RETENTION_MAX,
  RETENTION_MIN,
  setBookSettings,
  type BookSettings,
  type BookState,
  type OutlineEntry,
  type OutlineGroup,
} from '../data/bookshelf';
import { countNotes } from '../data/card-browser';
import {
  createDeck,
  deleteDeckTree,
  getDeck,
  getDeckPath,
  listChildDecks,
  renameDeck,
  setBookState,
  setDeckFlag,
} from '../data/decks';
import { MAX_PER_DAY } from '../data/pensum';
import { answersFromNewCards, getReviewForecastBase } from '../data/review-forecast';
import { hasVocabularyCards } from '../study/games/game';
import { loadStudySnapshot } from '../study/queue';
import { getDeckCounts } from '../data/stats';
import { loadStudySettings } from '../data/study-settings';
import { useLocalMutation, useLocalQuery } from '../data/use-local-data';

type SheetMode = 'rename' | 'subdeck' | 'settings' | null;

const NEW_STEP = 5;
const REVIEW_STEP = 50;

export function DeckScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [sheet, setSheet] = useState<SheetMode>(null);
  const [sheetName, setSheetName] = useState('');
  const [settings, setSettings] = useState<BookSettings | null>(null);
  // folding of the outline (view only): chapter id -> open; group id ('' = top level) -> finished shown
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>({});
  const [shownFinished, setShownFinished] = useState<Record<string, boolean>>({});
  const [manageOpen, setManageOpen] = useState(false);

  const details = useLocalQuery(['deck', id], async (db) => {
    const deck = await getDeck(db, id);
    if (!deck) return null;
    const now = Date.now();
    const newTotalLimit = (await loadStudySettings(db)).newTotalLimit;
    // one snapshot for the deck and all its children (improvement 15)
    const snapshot = await loadStudySnapshot(db, now);
    const inBook = deck.tier === 'book' || deck.tier === 'chapter' || deck.tier === 'section';
    const children = [];
    if (!inBook) {
      for (const child of await listChildDecks(db, id)) {
        children.push({
          deck: child,
          counts: await getDeckCounts(db, child.id, now, newTotalLimit, snapshot),
        });
      }
    }
    const lesson = await db.getFirstAsync<{ id: string; read_at: number | null }>(
      'SELECT id, read_at FROM lessons WHERE deck_id = ? AND deleted_at IS NULL',
      [id],
    );
    const outline = inBook ? await getOutline(db, id) : null;
    const bookSettings = deck.tier === 'book' ? await getBookSettings(db, deck) : null;
    return {
      deck,
      path: await getDeckPath(db, id),
      counts: await getDeckCounts(db, id, now, newTotalLimit, snapshot),
      noteCount: await countNotes(db, { deckId: id, search: '', level: null, box: null }),
      children,
      outline,
      bookSettings,
      // level filter only for books with level notes (languages), or when a filter is already set
      showLevelFilter:
        bookSettings !== null && (bookSettings.levelFilter !== null || (await hasLevelNotes(db, id))),
      bookmark: outline && bookSettings ? bookmarkOf(outline, bookSettings.newCardOrder) : null,
      lesson,
      hasVocabulary: await hasVocabularyCards(db, id),
    };
  });

  const rename = useLocalMutation((ctx, name: string) => renameDeck(ctx, id, name));
  const addSubdeck = useLocalMutation((ctx, name: string) => {
    const parent = details.data?.deck;
    return createDeck(
      ctx,
      {
        name,
        parentId: id,
        kind: parent?.kind ?? 'general',
        lang: parent?.lang ?? null,
      },
      parent?.config_id ?? null,
    );
  });
  const remove = useLocalMutation((ctx) => deleteDeckTree(ctx, id));
  const setOpen = useLocalMutation((ctx, on: boolean) => setDeckFlag(ctx, id, 'is_open', on));
  const setState = useLocalMutation((ctx, state: BookState) => setBookState(ctx, id, state));
  const saveSettings = useLocalMutation((ctx, values: BookSettings) => setBookSettings(ctx, id, values));
  // expected answers of the next 7 days (improvement 32); recomputed only when the learning options change.
  // Plain variables only: the React Compiler reads the values a callback uses already while rendering (as
  // memo dependencies), so "settings!.x" or "steps![0]" in the callback crashed while settings was still null.
  const retentionPercent = settings?.retentionPercent ?? null;
  const learningSteps = settings ? parseSteps(settings.learningSteps) : null;
  const relearningSteps = settings ? parseSteps(settings.relearningSteps) : null;
  const forecastReady = retentionPercent !== null && learningSteps !== null && relearningSteps !== null;
  const forecast = useLocalQuery(
    ['reviewForecast', id, retentionPercent, learningSteps, relearningSteps],
    (db) =>
      getReviewForecastBase(
        db,
        id,
        { retentionPercent: retentionPercent ?? 0, learningSteps: learningSteps ?? [], relearningSteps: relearningSteps ?? [] },
        Date.now(),
      ),
    sheet === 'settings' && forecastReady,
  );

  if (details.isPending) {
    return (
      <Screen headerLeft={<BackButton />}>
        <LoadingState />
      </Screen>
    );
  }
  if (details.isError || !details.data) {
    return (
      <Screen headerLeft={<BackButton />}>
        <ErrorState message={t('flashcards.deck.notFound')} onRetry={() => details.refetch()} />
      </Screen>
    );
  }

  const {
    deck,
    path,
    counts,
    children,
    noteCount,
    outline,
    bookSettings,
    showLevelFilter,
    bookmark,
    lesson,
    hasVocabulary,
  } = details.data;
  const isBook = deck.tier === 'book';
  // Name of a new child: book -> chapter, chapter/section -> section, outside the library -> subdeck
  const childLabels =
    deck.tier === 'book'
      ? { add: t('flashcards.deck.addChapter'), name: t('flashcards.deck.chapterName') }
      : deck.tier === 'chapter' || deck.tier === 'section'
        ? { add: t('flashcards.deck.addSection'), name: t('flashcards.deck.sectionName') }
        : { add: t('flashcards.deck.addSubdeck'), name: t('flashcards.deck.subdeckName') };
  const bookState = bookStateOf(deck);
  const finished = outline ? bookProgress(outline).finished : false;
  const groups = outline ? groupOutline(outline, bookmark?.deck.id ?? null) : [];
  const hasChapters = groups.some((group) => group.children.length > 0);
  const openDeck = (deckId: string) => router.push({ pathname: '/decks/[id]', params: { id: deckId } });
  const canClose = deck.tier === 'chapter' || deck.tier === 'section';
  // area without library level, shelf or department: the old full page
  const outsideBook = !isBook && !canClose;

  // practice (improvement 23): does not count as learning; chapter and section: none (on the book)
  const practiceModes = canClose
    ? []
    : [
        {
          key: 'test',
          label: t('flashcards.deck.test'),
          onPress: () => router.push({ pathname: '/quiz', params: { deck: id } }),
        },
        ...(hasVocabulary
          ? [
              {
                key: 'games',
                label: t('flashcards.deck.play'),
                onPress: () => router.push({ pathname: '/games', params: { deck: id } }),
              },
            ]
          : []),
      ];
  const modes = [
    {
      key: 'stats',
      label: t('flashcards.deck.stats'),
      onPress: () => router.push({ pathname: '/deck-stats', params: { deck: id } }),
    },
    {
      key: 'cards',
      label: t('flashcards.deck.cards'),
      onPress: () => router.push({ pathname: '/browse', params: { deck: id } }),
    },
  ];
  // chapter and section: only "Karten"; statistics on the book
  const visibleModes = canClose ? modes.filter((mode) => mode.key === 'cards') : modes;

  function openSheet(mode: SheetMode) {
    setSheetName(mode === 'rename' ? deck.name : '');
    if (mode === 'settings') setSettings(bookSettings);
    setSheet(mode);
  }

  const learningStepsValid = settings === null || parseSteps(settings.learningSteps) !== null;
  const relearningStepsValid = settings === null || parseSteps(settings.relearningSteps) !== null;

  function saveSheet() {
    const options = { onSuccess: () => setSheet(null) };
    if (sheet === 'settings') {
      if (settings && learningStepsValid && relearningStepsValid) saveSettings.mutate(settings, options);
      return;
    }
    const name = sheetName.trim();
    if (!name) return;
    if (sheet === 'rename') rename.mutate(name, options);
    if (sheet === 'subdeck') addSubdeck.mutate(name, options);
  }

  const boxBar = (
    <BoxBar counts={counts} onSelect={(box) => router.push({ pathname: '/browse', params: { deck: id, box } })} />
  );
  const cardCount = (
    <AppText variant="caption" tone="secondary">
      {t('flashcards.deck.cardCount', { count: noteCount })}
    </AppText>
  );

  const sheetTitle =
    sheet === 'rename'
      ? t('flashcards.deck.rename')
      : sheet === 'settings'
        ? t('flashcards.book.settings')
        : childLabels.add;

  return (
    <Screen
      title={deck.name}
      headerLeft={<BackButton />}
      headerAction={
        <MoreMenu
          items={[
            {
              key: 'rename',
              label: t('flashcards.deck.rename'),
              onPress: () => openSheet('rename'),
            },
            {
              key: 'subdeck',
              label: childLabels.add,
              onPress: () => openSheet('subdeck'),
            },
            {
              key: 'import',
              label: t('flashcards.deck.importAnki'),
              onPress: () => router.push({ pathname: '/import', params: { deck: id } }),
            },
            {
              key: 'delete',
              label: t('flashcards.deck.delete'),
              confirmLabel: t('flashcards.deck.deleteConfirm'),
              destructive: true,
              onPress: () => remove.mutate(undefined, { onSuccess: () => router.back() }),
            },
          ]}
        />
      }
      footer={
        <View style={styles.footer}>
          <View style={styles.footerButton}>
            <Button
              variant="secondary"
              title={t('flashcards.deck.addCard')}
              onPress={() => router.push({ pathname: '/cards/new', params: { deck: id } })}
            />
          </View>
          <View style={styles.footerButton}>
            <Button
              title={t('flashcards.study.learn')}
              onPress={() => router.push({ pathname: '/study', params: { deck: id } })}
              disabled={counts.due + counts.newToday === 0}
            />
          </View>
        </View>
      }
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {path.length > 1 ? <AppText tone="secondary">{path.slice(0, -1).join(' › ')}</AppText> : null}

        {bookmark ? (
          <ListRow
            title={t('flashcards.book.continueAt', { name: bookmark.deck.name })}
            subtitle={t('flashcards.library.progress', { learned: bookmark.learned, total: bookmark.total })}
            onPress={() => openDeck(bookmark.deck.id)}
          />
        ) : null}

        {practiceModes.length > 0 ? (
          <View style={styles.section}>
            <AppText variant="label">{t('flashcards.deck.practice')}</AppText>
            <AppText variant="caption" tone="secondary">
              {t('flashcards.deck.practiceHint')}
            </AppText>
            <View style={styles.modes}>
              {practiceModes.map((mode) => (
                <View key={mode.key} style={styles.mode}>
                  <Button variant="secondary" title={mode.label} onPress={mode.onPress} />
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.modes}>
          {visibleModes.map((mode) => (
            <View key={mode.key} style={styles.mode}>
              <Button variant="secondary" title={mode.label} onPress={mode.onPress} />
            </View>
          ))}
        </View>

        {canClose ? (
          <View style={styles.section}>
            {deck.is_open === 0 ? <AppText tone="secondary">{t('flashcards.book.closedHint')}</AppText> : null}
            <Button
              variant="secondary"
              title={deck.is_open === 1 ? t('flashcards.book.close') : t('flashcards.book.open')}
              onPress={() => setOpen.mutate(deck.is_open !== 1)}
              loading={setOpen.isPending}
            />
          </View>
        ) : null}

        {lesson ? (
          <ListRow
            title={t('flashcards.book.readLesson')}
            subtitle={lesson.read_at === null ? t('flashcards.lessons.unread') : t('flashcards.lessons.read')}
            onPress={() => router.push({ pathname: '/lessons/[id]', params: { id: lesson.id } })}
          />
        ) : null}

        {deck.tier === 'section' || outsideBook ? boxBar : null}

        {outline && outline.length > 0 ? (
          <View style={styles.section}>
            <AppText variant="heading">{t('flashcards.book.contents')}</AppText>
            {hasChapters ? (
              groups.map((group) => {
                const chapterId = group.entry.deck.id;
                if (group.children.length === 0)
                  return (
                    <ListRow
                      key={chapterId}
                      title={group.entry.deck.name}
                      subtitle={outlineSubtitle(group.entry, t)}
                      onPress={() => openDeck(chapterId)}
                    />
                  );
                const open = openChapters[chapterId] ?? group.hasBookmark;
                return (
                  <View key={chapterId} style={styles.section}>
                    <ChapterHeader
                      group={group}
                      open={open}
                      onToggle={(next) => setOpenChapters({ ...openChapters, [chapterId]: next })}
                      onOpenDeck={() => openDeck(chapterId)}
                    />
                    {open ? (
                      <FoldedEntries
                        entries={group.children}
                        depth={1}
                        shown={shownFinished[chapterId] ?? false}
                        onShow={(shown) => setShownFinished({ ...shownFinished, [chapterId]: shown })}
                        onOpenDeck={openDeck}
                      />
                    ) : null}
                  </View>
                );
              })
            ) : (
              <FoldedEntries
                entries={outline}
                depth={0}
                shown={shownFinished[''] ?? false}
                onShow={(shown) => setShownFinished({ ...shownFinished, '': shown })}
                onOpenDeck={openDeck}
              />
            )}
          </View>
        ) : null}

        {children.length > 0 ? (
          <View style={styles.section}>
            <AppText variant="heading">{t('flashcards.deck.subdecks')}</AppText>
            {children.map(({ deck: child, counts: childCounts }) => (
              <ListRow
                key={child.id}
                title={child.name}
                subtitle={t('flashcards.today.deckSubtitle', {
                  due: childCounts.due + childCounts.newToday,
                  total: childCounts.total,
                })}
                onPress={() =>
                  router.push({
                    pathname: '/decks/[id]',
                    params: { id: child.id },
                  })
                }
              />
            ))}
          </View>
        ) : null}

        {isBook ? (
          <View style={styles.section}>
            <Pressable
              role="button"
              aria-expanded={manageOpen}
              onPress={() => setManageOpen(!manageOpen)}
              style={styles.manageHeader}
            >
              <AppText variant="heading" style={styles.manageTitle}>
                {t('flashcards.book.manage')}
              </AppText>
              <AppText tone="secondary">{manageOpen ? '▾' : '▸'}</AppText>
            </Pressable>
            {manageOpen ? (
              <>
                <SegmentedControl
                  label={t('flashcards.book.stateLabel')}
                  options={(['learning', 'paused', 'shelf'] as const).map((value) => ({
                    value,
                    label: t(`flashcards.library.state.${value}`),
                  }))}
                  value={bookState}
                  onChange={(state) => setState.mutate(state)}
                  disabled={setState.isPending}
                />
                <AppText tone="secondary">{t(`flashcards.book.stateHint.${bookState}`)}</AppText>
                {finished ? <AppText tone="secondary">{t('flashcards.book.finishedHint')}</AppText> : null}
                {boxBar}
                {bookSettings ? (
                  <ListRow
                    title={t('flashcards.book.settings')}
                    subtitle={t('flashcards.book.settingsSubtitle', {
                      count: bookSettings.newPerDay,
                      order:
                        bookSettings.newCardOrder === 'mixed'
                          ? t('flashcards.book.orderMixed')
                          : t('flashcards.book.orderSequential'),
                    })}
                    onPress={() => openSheet('settings')}
                  />
                ) : null}
                {cardCount}
              </>
            ) : null}
          </View>
        ) : null}
        {outsideBook ? cardCount : null}
      </ScrollView>

      <BottomSheet
        visible={sheet !== null}
        title={sheetTitle}
        onClose={() => setSheet(null)}
        footer={
          <Button
            title={t('flashcards.deck.save')}
            onPress={saveSheet}
            loading={rename.isPending || addSubdeck.isPending || saveSettings.isPending}
            disabled={
              sheet === 'settings' ? !learningStepsValid || !relearningStepsValid : !sheetName.trim()
            }
          />
        }
      >
        {sheet === 'settings' && settings ? (
          <View style={styles.section}>
            <NumberStepper
              label={t('flashcards.pensum.newPerDay')}
              value={settings.newPerDay}
              onChange={(newPerDay) => setSettings({ ...settings, newPerDay })}
              step={NEW_STEP}
              max={MAX_PER_DAY}
              decreaseLabel={t('flashcards.pensum.decrease')}
              increaseLabel={t('flashcards.pensum.increase')}
            />
            {forecast.data ? (
              <AppText variant="caption" tone="secondary">
                {(() => {
                  const fromNew = answersFromNewCards(forecast.data, settings.newPerDay);
                  return t('flashcards.book.forecast', {
                    existing: forecast.data.existing,
                    answers: fromNew.answers,
                    cards: fromNew.cards,
                  });
                })()}
              </AppText>
            ) : null}
            <NumberStepper
              label={t('flashcards.pensum.reviewsPerDay')}
              value={settings.reviewsPerDay}
              onChange={(reviewsPerDay) => setSettings({ ...settings, reviewsPerDay })}
              step={REVIEW_STEP}
              max={MAX_PER_DAY}
              decreaseLabel={t('flashcards.pensum.decrease')}
              increaseLabel={t('flashcards.pensum.increase')}
            />
            <SegmentedControl
              label={t('flashcards.book.orderLabel')}
              options={[
                { value: 'sequential', label: t('flashcards.book.orderSequential') },
                { value: 'mixed', label: t('flashcards.book.orderMixed') },
              ]}
              value={settings.newCardOrder}
              onChange={(newCardOrder) => setSettings({ ...settings, newCardOrder })}
            />
            {showLevelFilter ? (
              <>
                <LevelFilterSelect
                  label={t('flashcards.book.levelLabel')}
                  value={settings.levelFilter}
                  onChange={(levelFilter) => setSettings({ ...settings, levelFilter })}
                />
                <AppText variant="caption" tone="secondary">
                  {t('flashcards.book.levelHint')}
                </AppText>
              </>
            ) : null}
            <AppText variant="heading">{t('flashcards.book.advanced')}</AppText>
            <NumberStepper
              label={t('flashcards.book.retention')}
              value={settings.retentionPercent}
              onChange={(retentionPercent) => setSettings({ ...settings, retentionPercent })}
              step={1}
              min={RETENTION_MIN}
              max={RETENTION_MAX}
              decreaseLabel={t('flashcards.pensum.decrease')}
              increaseLabel={t('flashcards.pensum.increase')}
            />
            <AppText variant="caption" tone="secondary">
              {t('flashcards.book.retentionHint', { min: RETENTION_MIN, max: RETENTION_MAX })}
            </AppText>
            <TextField
              label={t('flashcards.book.learningSteps')}
              value={settings.learningSteps}
              onChangeText={(learningSteps) => setSettings({ ...settings, learningSteps })}
              autoCapitalize="none"
              hint={t('flashcards.book.stepsHint')}
              error={learningStepsValid ? undefined : t('flashcards.book.stepsInvalid')}
            />
            <TextField
              label={t('flashcards.book.relearningSteps')}
              value={settings.relearningSteps}
              onChangeText={(relearningSteps) => setSettings({ ...settings, relearningSteps })}
              autoCapitalize="none"
              hint={t('flashcards.book.stepsHint')}
              error={relearningStepsValid ? undefined : t('flashcards.book.stepsInvalid')}
            />
            <SegmentedControl
              label={t('flashcards.book.buttonsLabel')}
              options={[
                { value: '3', label: t('flashcards.book.buttons3') },
                { value: '4', label: t('flashcards.book.buttons4') },
              ]}
              value={String(settings.buttonCount)}
              onChange={(value) => setSettings({ ...settings, buttonCount: value === '4' ? 4 : 3 })}
            />
            <AppText variant="caption" tone="secondary">
              {t('flashcards.book.advancedHint')}
            </AppText>
          </View>
        ) : (
          <TextField
            label={sheet === 'rename' ? t('flashcards.deck.name') : childLabels.name}
            value={sheetName}
            onChangeText={setSheetName}
            maxLength={100}
            autoFocus
          />
        )}
      </BottomSheet>
    </Screen>
  );
}

/** Folded chapter: toggle (name, "x von y Abschnitten fertig") and a separate arrow that opens the chapter page. */
function ChapterHeader({
  group,
  open,
  onToggle,
  onOpenDeck,
}: {
  group: OutlineGroup;
  open: boolean;
  onToggle: (open: boolean) => void;
  onOpenDeck: () => void;
}) {
  const { t } = useTranslation();
  const palette = usePalette();
  const { entry } = group;
  const parts = [t('flashcards.book.partsFinished', { done: group.finishedParts, total: group.parts })];
  if (entry.deck.is_open === 0) parts.push(t('flashcards.book.closed'));
  return (
    <View style={[styles.chapter, { backgroundColor: palette.background, borderColor: palette.border }]}>
      <Pressable
        role="button"
        aria-expanded={open}
        aria-label={entry.deck.name}
        onPress={() => onToggle(!open)}
        style={({ pressed }) => [styles.chapterToggle, pressed && styles.pressed]}
      >
        <AppText tone="secondary">{open ? '▾' : '▸'}</AppText>
        <View style={styles.chapterTexts}>
          <AppText variant="label">{entry.deck.name}</AppText>
          <AppText variant="caption" tone="secondary">
            {parts.join(' · ')}
          </AppText>
        </View>
      </Pressable>
      <Pressable
        role="button"
        aria-label={t('flashcards.book.openChapter', { name: entry.deck.name })}
        onPress={onOpenDeck}
        style={({ pressed }) => [styles.chapterOpen, pressed && styles.pressed]}
      >
        <AppText tone="secondary">›</AppText>
      </Pressable>
    </View>
  );
}

/** Entries of one level with finished parts folded behind "n fertige anzeigen". */
function FoldedEntries({
  entries,
  depth,
  shown,
  onShow,
  onOpenDeck,
}: {
  entries: OutlineEntry[];
  depth: number;
  shown: boolean;
  onShow: (shown: boolean) => void;
  onOpenDeck: (deckId: string) => void;
}) {
  const { t } = useTranslation();
  const { visible, folded } = foldFinished(entries, depth);
  return (
    <>
      {(shown ? entries : visible).map((entry) => (
        <View key={entry.deck.id} style={{ marginLeft: entry.depth * spacing.lg }}>
          <ListRow
            title={entry.deck.name}
            subtitle={outlineSubtitle(entry, t)}
            onPress={() => onOpenDeck(entry.deck.id)}
          />
        </View>
      ))}
      {folded > 0 ? (
        <View style={[styles.foldLink, { marginLeft: depth * spacing.lg }]}>
          <Button
            variant="link"
            title={shown ? t('flashcards.book.hideFinished') : t('flashcards.book.showFinished', { count: folded })}
            onPress={() => onShow(!shown)}
          />
        </View>
      ) : null}
    </>
  );
}

/** Progress line of an outline entry: learned of total, finished, paused, lesson. */
function outlineSubtitle(entry: OutlineEntry, t: TFunction): string {
  const parts = [t('flashcards.library.progress', { learned: entry.learned, total: entry.total })];
  if (entry.finished) parts.push(t('flashcards.book.finished'));
  if (entry.deck.is_open === 0) parts.push(t('flashcards.book.closed'));
  if (entry.lesson) parts.push(entry.lesson.read ? t('flashcards.book.lessonRead') : t('flashcards.book.lessonUnread'));
  return parts.join(' · ');
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingBottom: spacing.lg },
  section: { gap: spacing.sm },
  footer: { flexDirection: 'row', gap: spacing.sm },
  footerButton: { flex: 1 },
  modes: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  mode: { flexGrow: 1, flexBasis: 0, minWidth: 90 },
  chapter: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: radius.md },
  chapterToggle: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  chapterTexts: { flex: 1, gap: 2 },
  chapterOpen: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  pressed: { opacity: 0.7 },
  foldLink: { alignItems: 'flex-start' },
  manageHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  manageTitle: { flex: 1 },
});
