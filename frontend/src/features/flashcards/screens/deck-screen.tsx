// Deckseite: Kartei-Box (Faecher anklickbar), Unterdecks, Zeile "Karten ansehen" (eigene Seite /browse). Menue: umbenennen, Unterdeck, loeschen.
// Bibliothek (Baustein 4, docs/Karteikarten-Wissen.md 4a "Bedienung"):
//   - Buch, Kapitel, Abschnitt: Inhaltsverzeichnis mit Fortschritt (gelernt/Karten, fertig, zugeklappt, Lektion)
//     statt der Unterdeck-Liste.
//   - Buch: "Auf den Schreibtisch legen" / "Zurueck ins Regal", Menue "Buch-Einstellungen" (neue Karten pro Tag,
//     Reihenfolge, Niveau-Filter).
//   - Kapitel, Abschnitt: "Zuklappen (pausieren)" / "Aufschlagen"; Abschnitt mit Lektion: Zeile "Lektion lesen".
//   - "Lernen" auf jeder Ebene (Knopf unten); die Regeln dazu stehen in study/library-scope.ts.

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { BottomSheet } from '@/shared/ui/bottom-sheet';
import { Button } from '@/shared/ui/button';
import { BackButton, MoreMenu } from '@/shared/ui/header-buttons';
import { ListRow } from '@/shared/ui/list-row';
import { Screen } from '@/shared/ui/screen';
import { SegmentedControl } from '@/shared/ui/segmented-control';
import { ErrorState, LoadingState } from '@/shared/ui/states';
import { TextField } from '@/shared/ui/text-field';
import { spacing } from '@/shared/ui/theme';

import { BoxBar } from '../components/box-bar';
import { LevelFilterSelect } from '../components/level-filter-select';
import { NumberStepper } from '../components/number-stepper';
import {
  getBookSettings,
  getOutline,
  setBookSettings,
  type BookSettings,
  type OutlineEntry,
} from '../data/bookshelf';
import { countNotes } from '../data/card-browser';
import {
  createDeck,
  deleteDeckTree,
  getDeck,
  getDeckPath,
  listChildDecks,
  renameDeck,
  setDeckFlag,
} from '../data/decks';
import { MAX_PER_DAY } from '../data/pensum';
import { getDeckCounts } from '../data/stats';
import { useLocalMutation, useLocalQuery } from '../data/use-local-data';

type SheetMode = 'rename' | 'subdeck' | 'settings' | null;

const NEW_STEP = 5;

export function DeckScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [sheet, setSheet] = useState<SheetMode>(null);
  const [sheetName, setSheetName] = useState('');
  const [settings, setSettings] = useState<BookSettings | null>(null);

  const details = useLocalQuery(['deck', id], async (db) => {
    const deck = await getDeck(db, id);
    if (!deck) return null;
    const now = Date.now();
    const inBook = deck.tier === 'book' || deck.tier === 'chapter' || deck.tier === 'section';
    const children = [];
    if (!inBook) {
      for (const child of await listChildDecks(db, id)) {
        children.push({
          deck: child,
          counts: await getDeckCounts(db, child.id, now),
        });
      }
    }
    const lesson = await db.getFirstAsync<{ id: string; read_at: number | null }>(
      'SELECT id, read_at FROM lessons WHERE deck_id = ? AND deleted_at IS NULL',
      [id],
    );
    return {
      deck,
      path: await getDeckPath(db, id),
      counts: await getDeckCounts(db, id, now),
      noteCount: await countNotes(db, { deckId: id, search: '', level: null, box: null }),
      children,
      outline: inBook ? await getOutline(db, id) : null,
      bookSettings: deck.tier === 'book' ? await getBookSettings(db, deck) : null,
      lesson,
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
  const setFlag = useLocalMutation((ctx, input: { flag: 'on_desk' | 'is_open'; on: boolean }) =>
    setDeckFlag(ctx, id, input.flag, input.on),
  );
  const saveSettings = useLocalMutation((ctx, values: BookSettings) => setBookSettings(ctx, id, values));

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

  const { deck, path, counts, children, noteCount, outline, bookSettings, lesson } = details.data;
  const isBook = deck.tier === 'book';
  const canClose = deck.tier === 'chapter' || deck.tier === 'section';

  function openSheet(mode: SheetMode) {
    setSheetName(mode === 'rename' ? deck.name : '');
    if (mode === 'settings') setSettings(bookSettings);
    setSheet(mode);
  }

  function saveSheet() {
    const options = { onSuccess: () => setSheet(null) };
    if (sheet === 'settings') {
      if (settings) saveSettings.mutate(settings, options);
      return;
    }
    const name = sheetName.trim();
    if (!name) return;
    if (sheet === 'rename') rename.mutate(name, options);
    if (sheet === 'subdeck') addSubdeck.mutate(name, options);
  }

  const sheetTitle =
    sheet === 'rename'
      ? t('flashcards.deck.rename')
      : sheet === 'settings'
        ? t('flashcards.book.settings')
        : t('flashcards.deck.addSubdeck');

  return (
    <Screen
      title={deck.name}
      headerLeft={<BackButton />}
      headerAction={
        <MoreMenu
          items={[
            ...(isBook
              ? [{ key: 'settings', label: t('flashcards.book.settings'), onPress: () => openSheet('settings') }]
              : []),
            {
              key: 'rename',
              label: t('flashcards.deck.rename'),
              onPress: () => openSheet('rename'),
            },
            {
              key: 'subdeck',
              label: t('flashcards.deck.addSubdeck'),
              onPress: () => openSheet('subdeck'),
            },
            {
              key: 'test',
              label: t('flashcards.deck.test'),
              onPress: () => router.push({ pathname: '/quiz', params: { deck: id } }),
            },
            {
              key: 'games',
              label: t('flashcards.deck.games'),
              onPress: () => router.push({ pathname: '/games', params: { deck: id } }),
            },
            {
              key: 'stats',
              label: t('flashcards.deck.stats'),
              onPress: () => router.push({ pathname: '/stats', params: { deck: id } }),
            },
            {
              key: 'pensum',
              label: t('flashcards.deck.pensum'),
              onPress: () => router.push({ pathname: '/pensum', params: { deck: id } }),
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

        {isBook ? (
          <View style={styles.section}>
            <AppText tone="secondary">
              {deck.on_desk === 1 ? t('flashcards.book.onDeskHint') : t('flashcards.book.inShelfHint')}
            </AppText>
            <Button
              variant="secondary"
              title={deck.on_desk === 1 ? t('flashcards.book.backToShelf') : t('flashcards.book.toDesk')}
              onPress={() => setFlag.mutate({ flag: 'on_desk', on: deck.on_desk !== 1 })}
              loading={setFlag.isPending}
            />
          </View>
        ) : null}

        {canClose ? (
          <View style={styles.section}>
            {deck.is_open === 0 ? <AppText tone="secondary">{t('flashcards.book.closedHint')}</AppText> : null}
            <Button
              variant="secondary"
              title={deck.is_open === 1 ? t('flashcards.book.close') : t('flashcards.book.open')}
              onPress={() => setFlag.mutate({ flag: 'is_open', on: deck.is_open !== 1 })}
              loading={setFlag.isPending}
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

        <BoxBar counts={counts} onSelect={(box) => router.push({ pathname: '/browse', params: { deck: id, box } })} />

        {outline && outline.length > 0 ? (
          <View style={styles.section}>
            <AppText variant="heading">{t('flashcards.book.contents')}</AppText>
            {outline.map((entry) => (
              <View key={entry.deck.id} style={{ marginLeft: entry.depth * spacing.lg }}>
                <ListRow
                  title={entry.deck.name}
                  subtitle={outlineSubtitle(entry, t)}
                  onPress={() => router.push({ pathname: '/decks/[id]', params: { id: entry.deck.id } })}
                />
              </View>
            ))}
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

        <ListRow
          title={t('flashcards.deck.browseCards')}
          subtitle={t('flashcards.deck.cardCount', { count: noteCount })}
          onPress={() => router.push({ pathname: '/browse', params: { deck: id } })}
        />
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
            disabled={sheet !== 'settings' && !sheetName.trim()}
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
            <SegmentedControl
              label={t('flashcards.book.orderLabel')}
              options={[
                { value: 'sequential', label: t('flashcards.book.orderSequential') },
                { value: 'mixed', label: t('flashcards.book.orderMixed') },
              ]}
              value={settings.newCardOrder}
              onChange={(newCardOrder) => setSettings({ ...settings, newCardOrder })}
            />
            <LevelFilterSelect
              label={t('flashcards.book.levelLabel')}
              value={settings.levelFilter}
              onChange={(levelFilter) => setSettings({ ...settings, levelFilter })}
            />
            <AppText variant="caption" tone="secondary">
              {t('flashcards.book.levelHint')}
            </AppText>
          </View>
        ) : (
          <TextField
            label={sheet === 'rename' ? t('flashcards.deck.name') : t('flashcards.deck.subdeckName')}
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

/** Progress line of an outline entry: learned of total, finished, closed, lesson. */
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
});
