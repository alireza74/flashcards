// Study mode on the start page: '' = everything, otherwise the id of a shelf (decks.tier = 'shelf').
// The choice is remembered per device (AsyncStorage, also in the browser) and not synced.
// Replaces the former subject mode (decks.subject, removed in library building block 2).

import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'flashcards-shelf-mode';

export const ALL_SHELVES = '';

export async function loadShelfMode(): Promise<string> {
  return (await AsyncStorage.getItem(STORAGE_KEY).catch(() => null)) ?? ALL_SHELVES;
}

export async function saveShelfMode(shelfId: string): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, shelfId).catch(() => undefined);
}

/** A remembered shelf that no longer exists falls back to "all". */
export function effectiveShelfMode(stored: string, shelfIds: string[]): string {
  return shelfIds.includes(stored) ? stored : ALL_SHELVES;
}
