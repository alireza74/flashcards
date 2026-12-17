// Desk order when several books are studied together ("Alles lernen", a shelf, a department):
// 'sequential' = book by book in library order, 'alternate' = in turns one new card per book
// (study/library-scope.ts alternateByBook). Since 17.12.2026 (improvement 44) stored in the synced table
// study_settings (data/study-settings.ts). Here only the parser and the former per-device value (AsyncStorage),
// which data/study-settings.ts adoptDeviceSettings copies once.

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { DeskOrder } from '../study/library-scope';

export const DEVICE_DESK_ORDER_KEY = 'flashcards-desk-order';

/** Former per-device value (before improvement 44). */
export async function loadDeviceDeskOrder(): Promise<DeskOrder> {
  const stored = await AsyncStorage.getItem(DEVICE_DESK_ORDER_KEY).catch(() => null);
  return parseDeskOrder(stored);
}

/** Unknown or missing values fall back to book by book. */
export function parseDeskOrder(value: string | null | undefined): DeskOrder {
  return value === 'alternate' ? 'alternate' : 'sequential';
}
