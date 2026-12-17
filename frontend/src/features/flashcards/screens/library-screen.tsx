// Bibliothek (tab /library, department /departments/<id>), Baustein 4 (docs/Karteikarten-Wissen.md 4a "Bedienung"):
// ohne id die Abteilungen als Kacheln (gibt es nur eine, gleich deren Regale), dazu Bereiche ohne Ebene;
// mit id die Regale der Abteilung als Reihen mit ihren Buechern (Fortschritt, Schreibtisch oder Regal).
// Lernen auf jeder Ebene: Abteilung, Regal (hier), Buch, Kapitel, Abschnitt (Deckseite).
// Anlegen: Regal in der Abteilung, Buch im Regal (Abteilungen sind fest, Entscheidung 08.12.2026).
// Tab (Navigation 10.12.2026): row "Lektionen" on top, "+" menu in the header, areas without library below.
// Book states (Navigation building block 3): each book shows its state (learning/paused/shelf) and "fertig".

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { BottomSheet } from '@/shared/ui/bottom-sheet';
import { Button } from '@/shared/ui/button';
import { BackButton } from '@/shared/ui/header-buttons';
import { ListRow } from '@/shared/ui/list-row';
import { Screen } from '@/shared/ui/screen';
import { ErrorState, LoadingState } from '@/shared/ui/states';
import { TextField } from '@/shared/ui/text-field';
import { spacing } from '@/shared/ui/theme';

import { bookStateOf, getOutline, loadOutlineData, unsortedTopDecks } from '../data/bookshelf';
import { CreateMenu } from '../components/create-menu';
import { createDeck, getDeck, listAllDecks, type Deck } from '../data/decks';
import { countUnreadLessons } from '../data/lessons';
import { countShelf } from '../data/shelf';
import { useLocalMutation, useLocalQuery } from '../data/use-local-data';

/** Parent of the deck to create: a shelf in the department or a book in a shelf. */
type NewDeckTarget = { parent: Deck; tier: 'shelf' | 'book' } | null;

export function LibraryScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const [target, setTarget] = useState<NewDeckTarget>(null);
  const [name, setName] = useState('');

  const library = useLocalQuery(['library', params.id ?? ''], async (db) => {
    const decks = await listAllDecks(db);
    const departments = decks.filter((deck) => deck.parent_id === null && deck.tier === 'department');
    // a level with only one entry is skipped
    const departmentId = params.id ?? (departments.length === 1 ? departments[0].id : null);
    const lessons = await countUnreadLessons(db);
    const shelfCounts = await countShelf(db);
    const shelved = shelfCounts[1] + shelfCounts[2] + shelfCounts[3];
    if (departmentId === null)
      return { department: null, departments, unsorted: unsortedTopDecks(decks), shelves: [], lessons, shelved };

    const department = await getDeck(db, departmentId);
    const outline = department ? await getOutline(db, department.id, await loadOutlineData(db, decks)) : [];
    const shelves = outline
      .filter((entry) => entry.depth === 0 && entry.deck.tier === 'shelf')
      .map((shelf) => ({
        shelf,
        books: outline.filter((entry) => entry.depth === 1 && entry.deck.parent_id === shelf.deck.id),
      }));
    return { department, departments, unsorted: params.id ? [] : unsortedTopDecks(decks), shelves, lessons, shelved };
  });

  const create = useLocalMutation((ctx, input: { parent: Deck; name: string }) =>
    createDeck(
      ctx,
      { name: input.name, parentId: input.parent.id, kind: input.parent.kind, lang: input.parent.lang },
      input.parent.config_id,
    ),
  );

  // tab /library without id; one department (/departments/[id]) is pushed above the tabs
  const inTab = !params.id;
  const backButton = inTab ? undefined : <BackButton />;

  if (library.isPending) {
    return (
      <Screen headerLeft={backButton} inTab={inTab}>
        <LoadingState />
      </Screen>
    );
  }
  if (library.isError) {
    return (
      <Screen headerLeft={backButton} inTab={inTab}>
        <ErrorState message={t('flashcards.library.loadError')} onRetry={() => library.refetch()} error={library.error} />
      </Screen>
    );
  }

  const { department, departments, unsorted, shelves, lessons, shelved } = library.data;
  const openDeck = (id: string) => router.push({ pathname: '/decks/[id]', params: { id } });
  const study = (id: string) => router.push({ pathname: '/study', params: { deck: id } });
  const progressOf = (entry: { learned: number; total: number }) =>
    t('flashcards.library.progress', { learned: entry.learned, total: entry.total });

  function openCreate(next: NewDeckTarget) {
    setName('');
    setTarget(next);
  }

  function saveCreate() {
    const trimmed = name.trim();
    if (!target || !trimmed) return;
    create.mutate({ parent: target.parent, name: trimmed }, { onSuccess: () => setTarget(null) });
  }

  return (
    <Screen
      title={department?.name ?? t('flashcards.library.title')}
      headerLeft={backButton}
      headerAction={inTab ? <CreateMenu /> : undefined}
      inTab={inTab}
      footer={
        department ? (
          <View style={styles.footer}>
            <View style={styles.footerButton}>
              <Button
                variant="secondary"
                title={t('flashcards.library.addShelf')}
                onPress={() => openCreate({ parent: department, tier: 'shelf' })}
              />
            </View>
            <View style={styles.footerButton}>
              <Button
                title={t('flashcards.library.learnLevel', { name: department.name })}
                onPress={() => study(department.id)}
              />
            </View>
          </View>
        ) : undefined
      }
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {inTab && lessons.total > 0 ? (
          <ListRow
            title={t('flashcards.lessons.title')}
            subtitle={t('flashcards.lessons.todaySubtitle', { unread: lessons.unread, total: lessons.total })}
            onPress={() => router.push('/lessons')}
          />
        ) : null}
        {inTab && shelved > 0 ? (
          <ListRow
            title={t('flashcards.shelf.title')}
            subtitle={t('flashcards.shelf.librarySubtitle', { count: shelved })}
            onPress={() => router.push('/shelf')}
          />
        ) : null}
        {department === null
          ? departments.map((entry) => (
              <ListRow
                key={entry.id}
                title={entry.name}
                onPress={() => router.push({ pathname: '/departments/[id]', params: { id: entry.id } })}
              />
            ))
          : null}

        {department !== null && shelves.length === 0 ? (
          <AppText tone="secondary">{t('flashcards.library.noShelves')}</AppText>
        ) : null}
        {shelves.map(({ shelf, books }) => (
          <View key={shelf.deck.id} style={styles.shelf}>
            <View style={styles.shelfHeader}>
              <AppText variant="heading" style={styles.shelfTitle}>
                {shelf.deck.name}
              </AppText>
              <Button
                variant="secondary"
                title={t('flashcards.library.learnLevel', { name: shelf.deck.name })}
                onPress={() => study(shelf.deck.id)}
              />
            </View>
            {books.map((book) => (
              <ListRow
                key={book.deck.id}
                title={book.deck.name}
                subtitle={[
                  progressOf(book),
                  ...(book.finished ? [t('flashcards.book.finished')] : []),
                  t(`flashcards.library.state.${bookStateOf(book.deck)}`),
                ].join(' · ')}
                onPress={() => openDeck(book.deck.id)}
              />
            ))}
            <View style={styles.addBook}>
              <Button
                variant="link"
                title={t('flashcards.library.addBook')}
                onPress={() => openCreate({ parent: shelf.deck, tier: 'book' })}
              />
            </View>
          </View>
        ))}

        {unsorted.length > 0 ? (
          <View style={styles.shelf}>
            <AppText variant="heading">{t('flashcards.desk.otherAreas')}</AppText>
            {unsorted.map((deck) => (
              <ListRow key={deck.id} title={deck.name} onPress={() => openDeck(deck.id)} />
            ))}
          </View>
        ) : null}
      </ScrollView>

      <BottomSheet
        visible={target !== null}
        title={target?.tier === 'shelf' ? t('flashcards.library.addShelf') : t('flashcards.library.addBook')}
        onClose={() => setTarget(null)}
        footer={
          <Button
            title={t('flashcards.deck.save')}
            onPress={saveCreate}
            loading={create.isPending}
            disabled={!name.trim()}
          />
        }
      >
        <TextField
          label={t('flashcards.deck.name')}
          value={name}
          onChangeText={setName}
          maxLength={100}
          autoFocus
        />
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingBottom: spacing.lg },
  shelf: { gap: spacing.sm },
  shelfHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  shelfTitle: { flex: 1 },
  addBook: { alignItems: 'flex-start' },
  footer: { flexDirection: 'row', gap: spacing.sm },
  footerButton: { flex: 1 },
});
