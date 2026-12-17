// Setup "Was moechtest du lernen?" (empty app, improvement 35): department, shelf (existing or new) and book name.
// The book is created on the desk (data/areas.ts createSetupBook), then its page opens.

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { BackButton } from '@/shared/ui/header-buttons';
import { Button } from '@/shared/ui/button';
import { ChipSelect } from '@/shared/ui/chip-select';
import { FormMessage } from '@/shared/ui/form-message';
import { Screen } from '@/shared/ui/screen';
import { ErrorState, LoadingState } from '@/shared/ui/states';
import { TextField } from '@/shared/ui/text-field';
import { spacing } from '@/shared/ui/theme';

import { createSetupBook } from '../data/areas';
import { listAllDecks } from '../data/decks';
import { useLocalMutation, useLocalQuery } from '../data/use-local-data';

/** Fixed departments for a library without departments (same order as the server migration of 08.12.2026). */
const FIXED_DEPARTMENTS = ['languages', 'work', 'science', 'other'] as const;
const NEW_SHELF = 'new';
const FIXED_PREFIX = 'fixed:';

export function SetupScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [department, setDepartment] = useState<string | null>(null);
  const [shelf, setShelf] = useState<string | null>(null);
  const [shelfName, setShelfName] = useState('');
  const [bookName, setBookName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const library = useLocalQuery(['setup'], async (db) => {
    const decks = await listAllDecks(db);
    const departments = decks
      .filter((deck) => deck.parent_id === null && deck.tier === 'department')
      .sort((a, b) => a.position - b.position);
    const shelves = decks.filter((deck) => deck.tier === 'shelf').sort((a, b) => a.position - b.position);
    return { departments, shelves };
  });
  const create = useLocalMutation(createSetupBook);

  if (library.isPending) {
    return (
      <Screen headerLeft={router.canGoBack() ? <BackButton /> : undefined}>
        <LoadingState />
      </Screen>
    );
  }
  if (library.isError) {
    return (
      <Screen headerLeft={router.canGoBack() ? <BackButton /> : undefined}>
        <ErrorState message={t('common.error')} onRetry={() => library.refetch()} error={library.error} />
      </Screen>
    );
  }

  const { departments, shelves } = library.data;
  const departmentOptions =
    departments.length > 0
      ? departments.map((deck) => ({ value: deck.id, label: deck.name }))
      : FIXED_DEPARTMENTS.map((key, index) => ({
          value: `${FIXED_PREFIX}${index}`,
          label: t(`flashcards.setup.departments.${key}`),
        }));
  const chosenDepartment = department ?? departmentOptions[0].value;
  const shelfOptions = shelves.filter((deck) => deck.parent_id === chosenDepartment);
  const chosenShelf =
    shelf !== null && (shelf === NEW_SHELF || shelfOptions.some((deck) => deck.id === shelf))
      ? shelf
      : (shelfOptions[0]?.id ?? NEW_SHELF);

  function submit() {
    const book = bookName.trim();
    const newShelf = shelfName.trim();
    if (!book || (chosenShelf === NEW_SHELF && !newShelf)) {
      setError(t('flashcards.setup.nameRequired'));
      return;
    }
    setError(null);
    create.mutate(
      {
        department: chosenDepartment.startsWith(FIXED_PREFIX)
          ? { index: Number(chosenDepartment.slice(FIXED_PREFIX.length)) }
          : { id: chosenDepartment },
        departmentNames: FIXED_DEPARTMENTS.map((key) => t(`flashcards.setup.departments.${key}`)),
        shelf: chosenShelf === NEW_SHELF ? { name: newShelf } : { id: chosenShelf },
        bookName: book,
      },
      {
        onSuccess: (bookId) => router.replace({ pathname: '/decks/[id]', params: { id: bookId } }),
      },
    );
  }

  return (
    <Screen
      title={t('flashcards.setup.title')}
      headerLeft={router.canGoBack() ? <BackButton /> : undefined}
      footer={<Button title={t('flashcards.setup.create')} onPress={submit} loading={create.isPending} />}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <AppText tone="secondary">{t('flashcards.setup.intro')}</AppText>

        <ChipSelect<string>
          label={t('flashcards.setup.department')}
          value={chosenDepartment}
          onChange={(value) => {
            setDepartment(value);
            setShelf(null);
          }}
          options={departmentOptions}
        />

        <ChipSelect<string>
          label={t('flashcards.setup.shelf')}
          value={chosenShelf}
          onChange={setShelf}
          options={[
            ...shelfOptions.map((deck) => ({ value: deck.id, label: deck.name })),
            { value: NEW_SHELF, label: t('flashcards.setup.newShelf') },
          ]}
        />

        {chosenShelf === NEW_SHELF ? (
          <TextField
            label={t('flashcards.setup.shelfName')}
            placeholder={t('flashcards.setup.shelfPlaceholder')}
            value={shelfName}
            onChangeText={setShelfName}
            maxLength={100}
          />
        ) : null}

        <TextField
          label={t('flashcards.setup.bookName')}
          placeholder={t('flashcards.setup.bookPlaceholder')}
          value={bookName}
          onChangeText={setBookName}
          maxLength={100}
        />

        {error ? <FormMessage tone="error" text={error} /> : null}
        {create.isError ? <FormMessage tone="error" text={t('common.error')} /> : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingBottom: spacing.lg },
});
