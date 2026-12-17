// Total limit of new cards per day over all decks and books (point 17), on top of the limit per book/deck.
// 0 = no total limit (default). Since 17.12.2026 (improvement 44) stored in the synced table study_settings
// (data/study-settings.ts). Here only the parser and the former per-device value (AsyncStorage), which
// data/study-settings.ts adoptDeviceSettings copies once.

import AsyncStorage from '@react-native-async-storage/async-storage';

import { MAX_PER_DAY } from './pensum';

export const DEVICE_NEW_TOTAL_LIMIT_KEY = 'flashcards-new-total-limit';

/** Former per-device value (before improvement 44). */
export async function loadDeviceNewTotalLimit(): Promise<number> {
  const stored = await AsyncStorage.getItem(DEVICE_NEW_TOTAL_LIMIT_KEY).catch(() => null);
  return parseNewTotalLimit(stored);
}

/** Missing or invalid values mean no total limit (0). */
export function parseNewTotalLimit(value: string | null | undefined): number {
  const limit = Math.round(Number(value ?? 0));
  return Number.isFinite(limit) ? Math.min(MAX_PER_DAY, Math.max(0, limit)) : 0;
}
