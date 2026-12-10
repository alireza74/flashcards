// Hidden optional fields of the vocabulary editor (study/vocabulary-editor.ts), remembered per device
// (AsyncStorage, also in the browser), not synced. Written by the "Vokabelkarten" settings screen.

import AsyncStorage from '@react-native-async-storage/async-storage';

import { parseHiddenEditorItems } from '../study/vocabulary-editor';

const STORAGE_KEY = 'flashcards-hidden-vocabulary-editor-items';

export async function loadHiddenEditorItems(): Promise<string[]> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY).catch(() => null);
  return parseHiddenEditorItems(stored);
}

export async function saveHiddenEditorItems(hidden: string[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(hidden)).catch(() => undefined);
}
