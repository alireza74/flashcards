// Desk order when several books are studied together ("Alles lernen", a shelf, a department):
// 'sequential' = book by book in library order, 'alternate' = in turns one new card per book
// (study/library-scope.ts alternateByBook). Remembered per device (AsyncStorage, also in the browser), not synced.
// Replaces the study mode per shelf (shelf-mode.ts, building block 2): separate studying now goes through
// the shelf and book buttons on the desk.

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { DeskOrder } from '../study/library-scope';

const STORAGE_KEY = 'flashcards-desk-order';

export async function loadDeskOrder(): Promise<DeskOrder> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY).catch(() => null);
  return parseDeskOrder(stored);
}

export async function saveDeskOrder(order: DeskOrder): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, order).catch(() => undefined);
}

/** Unknown or missing values fall back to book by book. */
export function parseDeskOrder(value: string | null | undefined): DeskOrder {
  return value === 'alternate' ? 'alternate' : 'sequential';
}
