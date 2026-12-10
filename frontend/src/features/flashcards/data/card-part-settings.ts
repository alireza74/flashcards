// Hidden card parts (study/card-parts.ts), remembered per device (AsyncStorage, also in the browser), not
// synced. Read by the study screen; no screen writes it yet (prepared for a later "Karten" settings screen).

import AsyncStorage from '@react-native-async-storage/async-storage';

import { parseHiddenCardParts, type HiddenCardParts } from '../study/card-parts';

const STORAGE_KEY = 'flashcards-hidden-card-parts';

export async function loadHiddenCardParts(): Promise<HiddenCardParts> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY).catch(() => null);
  return parseHiddenCardParts(stored);
}

export async function saveHiddenCardParts(hidden: HiddenCardParts): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(hidden)).catch(() => undefined);
}
