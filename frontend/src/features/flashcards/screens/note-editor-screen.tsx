// Karte anlegen (/cards/new?deck=...) und bearbeiten (/cards/<noteId>; aus dem Lernen mit ?from=study, dann ohne Loeschen).
// - Notiztyp aus dem Deck: Vokabel- und Redewendungs-Decks -> "Vokabel" (eigene Maske, components/vocabulary-note-fields.tsx), sonst waehlbar:
//   nur vorwaerts / beide Richtungen / Fachkarte (Frage, Antwort, Erklaerung, Quelle).
// - Felder duerfen Formatzeichen enthalten (**fett**, `Code`, ```-Codeblock, - Liste) - siehe study/rich-text.ts.
// - Niveau nur bei Decks mit Sprache.
// - Duplikat-Hinweis beim Tippen (blockiert nicht).
// - "Speichern und naechste": Deck und Niveau bleiben, Fokus zurueck ins erste Feld.
//
// Aufbau: NoteEditorScreen laedt (Notiz beim Bearbeiten, Deckliste), NoteForm haelt die Eingaben.
// So startet NoteForm mit fertigen Anfangswerten und braucht keine Effekte zum Befuellen.

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { ChipSelect } from '@/shared/ui/chip-select';
import { ConfirmButton } from '@/shared/ui/confirm-button';
import { FormMessage } from '@/shared/ui/form-message';
import { BackButton } from '@/shared/ui/header-buttons';
import { Screen } from '@/shared/ui/screen';
import { ErrorState, LoadingState } from '@/shared/ui/states';
import { TextField } from '@/shared/ui/text-field';
import { spacing } from '@/shared/ui/theme';

import { VocabularyNoteFields } from '../components/vocabulary-note-fields';
import { SYSTEM_NOTE_TYPE_IDS } from '../db/system-note-types';
import { getDeck, type Deck } from '../data/decks';
import {
  createNote,
  deleteNote,
  findDuplicates,
  getNote,
  getNoteTypeFields,
  LEVELS,
  MARKED_TAG,
  normalizeDedupeKey,
  setNoteMarked,
  updateNote,
  type Level,
  type NoteForEdit,
} from '../data/notes';
import { useLocalMutation, useLocalQuery } from '../data/use-local-data';

const NO_LEVEL = 'none';
type LevelChoice = Level | typeof NO_LEVEL;
type DeckOption = { id: string; path: string };

/** Hoehe des Feldes in Zeilen: waechst mit dem Inhalt (ca. 32 Zeichen je Zeile), hoechstens 8. */
function fieldRows(text: string, minimum: number): number {
  const lines = text.split('\n').reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / 32)), 0);
  return Math.min(8, Math.max(minimum, lines));
}

type CardKind = 'forward' | 'both' | 'knowledge';

function noteTypeForDeck(deck: Deck, kind: CardKind): string {
  if (deck.kind === 'vocabulary' || deck.kind === 'phrases') return SYSTEM_NOTE_TYPE_IDS.vocabulary;
  if (kind === 'knowledge') return SYSTEM_NOTE_TYPE_IDS.knowledge;
  return kind === 'both' ? SYSTEM_NOTE_TYPE_IDS.basicReverse : SYSTEM_NOTE_TYPE_IDS.basic;
}

export function NoteEditorScreen() {
  const { t } = useTranslation();
  // show: editor item shown even if hidden in the settings (e.g. "mnemonic" from the leech hint while studying)
  const params = useLocalSearchParams<{ noteId?: string; deck?: string; from?: string; show?: string }>();
  const editingId = params.noteId;

  const existing = useLocalQuery(['note', editingId], (db) => getNote(db, editingId!), editingId !== undefined);
  // Targets: book, chapter, section and areas without library level (not department or shelf: a card there
  // lies in no book), in outline order (position, then creation time on every level)
  const decks = useLocalQuery(['card-target-decks'], (db) =>
    db.getAllAsync<DeckOption>(
      `WITH RECURSIVE tree(id, tier, path, sort_key) AS (
         SELECT id, tier, name, printf('%010d.%015d', position, created_at)
           FROM decks WHERE parent_id IS NULL AND deleted_at IS NULL
         UNION ALL
         SELECT d.id, d.tier, tree.path || ' › ' || d.name,
                tree.sort_key || '/' || printf('%010d.%015d', d.position, d.created_at)
           FROM decks d JOIN tree ON d.parent_id = tree.id WHERE d.deleted_at IS NULL
       )
       SELECT id, path FROM tree WHERE tier IS NULL OR tier IN ('book', 'chapter', 'section') ORDER BY sort_key`,
      [],
    ),
  );

  const title = editingId ? t('flashcards.note.editTitle') : t('flashcards.note.newTitle');

  if ((editingId && existing.isPending) || decks.isPending) {
    return (
      <Screen title={title} headerLeft={<BackButton />}>
        <LoadingState />
      </Screen>
    );
  }
  if (
    (editingId && !existing.data) ||
    !decks.data ||
    (!editingId && !params.deck && decks.data.length === 0)
  ) {
    return (
      <Screen title={title} headerLeft={<BackButton />}>
        <ErrorState message={t('flashcards.note.notFound')} onRetry={() => void existing.refetch()} />
      </Screen>
    );
  }

  const note = existing.data ?? null;
  const initialDeckId = note?.deck_id ?? params.deck ?? decks.data[0]?.id ?? '';
  return (
    <NoteForm
      key={note?.id ?? 'new'}
      title={title}
      note={note}
      initialDeckId={initialDeckId}
      deckOptions={params.deck || note ? null : decks.data}
      allowDelete={params.from !== 'study'}
      alwaysShown={params.show ? [params.show] : undefined}
    />
  );
}

type NoteFormProps = {
  title: string;
  note: NoteForEdit | null;
  initialDeckId: string;
  /** null = Deck steht fest (Aufruf aus einem Deck oder Bearbeiten) */
  deckOptions: DeckOption[] | null;
  /** false while studying: deleting would leave the running study queue pointing at a missing card */
  allowDelete: boolean;
  /** vocabulary editor items shown even if hidden in the settings */
  alwaysShown?: readonly string[];
};

function NoteForm({ title, note, initialDeckId, deckOptions, allowDelete, alwaysShown }: NoteFormProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const editingId = note?.id;

  const [deckId, setDeckId] = useState(initialDeckId);
  const [cardKind, setCardKind] = useState<CardKind>('forward');
  const [fields, setFields] = useState<Record<string, string>>(note?.fields ?? {});
  const [level, setLevel] = useState<LevelChoice>(note?.level ?? NO_LEVEL);
  const [message, setMessage] = useState<{
    tone: 'info' | 'error';
    text: string;
  } | null>(null);
  const [formKey, setFormKey] = useState(0); // neu setzen = Felder neu aufbauen, erstes Feld bekommt Fokus

  const deck = useLocalQuery(['deck-only', deckId], (db) => getDeck(db, deckId));
  const noteTypeId = note?.note_type_id ?? (deck.data ? noteTypeForDeck(deck.data, cardKind) : undefined);
  const fieldDefs = useLocalQuery(
    ['note-type-fields', noteTypeId],
    (db) => getNoteTypeFields(db, noteTypeId!),
    !!noteTypeId,
  );

  // vocabulary has its own mask (components/vocabulary-note-fields.tsx); "word" is its first field
  const isVocabulary = noteTypeId === SYSTEM_NOTE_TYPE_IDS.vocabulary;
  const lang = deck.data?.lang ?? null;
  const firstKey = fieldDefs.data?.[0]?.field_key;
  const firstValue = firstKey ? (fields[firstKey] ?? '') : '';
  const dedupeKey = useMemo(() => normalizeDedupeKey(firstValue, lang), [firstValue, lang]);
  const duplicates = useLocalQuery(
    ['duplicates', lang, dedupeKey, editingId],
    (db) => findDuplicates(db, lang, dedupeKey, editingId),
    dedupeKey.length > 0,
  );

  const save = useLocalMutation(async (ctx, _input: { next: boolean }) => {
    const levelValue = level === NO_LEVEL ? null : level;
    if (editingId) {
      await updateNote(ctx, editingId, { fields, level: levelValue });
    } else {
      await createNote(ctx, {
        deckId,
        noteTypeId: noteTypeId!,
        fields,
        level: levelValue,
        lang,
      });
    }
  });
  const remove = useLocalMutation((ctx) => deleteNote(ctx, editingId!));
  // mark set during study (improvement 28); removing it here saves at once
  const [marked, setMarked] = useState(note?.tags.includes(MARKED_TAG) ?? false);
  const unmark = useLocalMutation((ctx) => setNoteMarked(ctx, editingId!, false));

  function submit(next: boolean) {
    if (!firstValue.trim()) {
      setMessage({
        tone: 'error',
        text: t('flashcards.note.firstFieldRequired'),
      });
      return;
    }
    setMessage(null);
    save.mutate(
      { next },
      {
        onSuccess: () => {
          if (next) {
            setFields({});
            setFormKey((k) => k + 1);
            setMessage({ tone: 'info', text: t('flashcards.note.saved') });
          } else {
            router.back();
          }
        },
        onError: () => setMessage({ tone: 'error', text: t('common.error') }),
      },
    );
  }

  const isBasicDeck =
    deck.data !== undefined && deck.data !== null && deck.data.kind !== 'vocabulary' && deck.data.kind !== 'phrases';

  return (
    <Screen
      title={title}
      headerLeft={<BackButton />}
      footer={
        <View style={styles.footer}>
          {!editingId ? (
            <Button
              title={t('flashcards.note.saveNext')}
              onPress={() => submit(true)}
              loading={save.isPending}
              disabled={!noteTypeId}
            />
          ) : null}
          <Button
            variant={editingId ? 'primary' : 'secondary'}
            title={t('flashcards.note.save')}
            onPress={() => submit(false)}
            disabled={save.isPending || !noteTypeId}
          />
        </View>
      }
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {deckOptions ? (
          <ChipSelect
            label={t('flashcards.note.deck')}
            value={deckId}
            onChange={setDeckId}
            options={deckOptions.map((d) => ({ value: d.id, label: d.path }))}
          />
        ) : null}

        {!editingId && isBasicDeck ? (
          <ChipSelect<CardKind>
            label={t('flashcards.note.cardType')}
            value={cardKind}
            onChange={setCardKind}
            options={[
              { value: 'forward', label: t('flashcards.note.forwardOnly') },
              { value: 'both', label: t('flashcards.note.bothWays') },
              { value: 'knowledge', label: t('flashcards.note.knowledge') },
            ]}
          />
        ) : null}

        <View key={formKey} style={styles.fields}>
          {isVocabulary ? (
            <VocabularyNoteFields
              fields={fields}
              alwaysShown={alwaysShown}
              onChange={(key, text) => setFields((current) => ({ ...current, [key]: text }))}
            />
          ) : null}
          {(isVocabulary ? [] : (fieldDefs.data ?? [])).map((field, index) => (
            <TextField
              key={field.field_key}
              label={t(`flashcards.note.fields.${field.field_key}`, {
                defaultValue: field.name,
              })}
              value={fields[field.field_key] ?? ''}
              onChangeText={(text) =>
                setFields((current) => ({
                  ...current,
                  [field.field_key]: text,
                }))
              }
              autoFocus={index === 0}
              // Alle Felder mehrzeilig: lange Inhalte (z. B. aus Anki) werden nicht abgeschnitten
              multiline
              numberOfLines={fieldRows(fields[field.field_key] ?? '', index === 0 ? 1 : 2)}
              textAlignVertical="top"
              autoCapitalize="none"
            />
          ))}
        </View>
        {!isVocabulary ? (
          <AppText variant="caption" tone="secondary">
            {t('flashcards.note.formatHint')}
          </AppText>
        ) : null}

        {duplicates.data && duplicates.data.length > 0 ? (
          <FormMessage
            tone="info"
            text={t('flashcards.note.duplicate', {
              text: firstValue.trim(),
              path: duplicates.data[0].deckPath.join(' › '),
            })}
          />
        ) : null}

        {lang ? (
          <ChipSelect<LevelChoice>
            label={t('flashcards.note.level')}
            value={level}
            onChange={setLevel}
            options={[
              { value: NO_LEVEL, label: t('flashcards.note.noLevel') },
              ...LEVELS.map((value) => ({ value, label: value })),
            ]}
          />
        ) : null}

        {message ? <FormMessage tone={message.tone} text={message.text} /> : null}

        {editingId && marked ? (
          <View>
            <AppText tone="secondary">{t('flashcards.note.marked')}</AppText>
            <Button
              variant="link"
              title={t('flashcards.study.unmark')}
              onPress={() => unmark.mutate(undefined, { onSuccess: () => setMarked(false) })}
              disabled={unmark.isPending}
            />
          </View>
        ) : null}

        {editingId && allowDelete ? (
          <ConfirmButton
            title={t('flashcards.note.delete')}
            confirmText={t('flashcards.note.deleteConfirm')}
            cancelTitle={t('common.cancel')}
            onConfirm={() => remove.mutate(undefined, { onSuccess: () => router.back() })}
          />
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingBottom: spacing.lg },
  fields: { gap: spacing.md },
  footer: { gap: spacing.sm },
});
