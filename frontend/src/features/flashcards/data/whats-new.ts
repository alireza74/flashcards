// "What's new" note after an update (shown once per release on this device).
//
// Updates come as EAS updates, which do not change the app version, so the note has its own release number.
// New note: raise WHATS_NEW_RELEASE, replace WHATS_NEW_ITEMS and the texts under flashcards.whatsNew.items.
// A fresh install (introduction not finished yet) gets no note: the release is stored as seen at once.

import AsyncStorage from '@react-native-async-storage/async-storage';

import { ONBOARDING_STORAGE_KEY } from '@/core/onboarding/use-onboarding';

export const WHATS_NEW_RELEASE = 1;

/** Release 1 (17.12.2026): improvements of blocks 1-9 plus shelf and help (docs/verbesserungen.md). */
export const WHATS_NEW_ITEMS = [
  'desk',
  'bookSettings',
  'marks',
  'articles',
  'leech',
  'catchUp',
  'sync',
  'export',
  'shelf',
  'help',
] as const;

const STORAGE_KEY = 'whats-new-seen';

export type WhatsNewDecision = 'show' | 'markSeen' | 'none';

/** seen: stored release (null = never); onboardingDone: the introduction was finished before. */
export function decideWhatsNew(seen: string | null, onboardingDone: boolean, release = WHATS_NEW_RELEASE): WhatsNewDecision {
  if (Number(seen ?? 0) >= release) return 'none';
  return onboardingDone ? 'show' : 'markSeen';
}

/** Read once at app start (before the introduction can finish); true = show the note. */
export async function checkWhatsNew(): Promise<boolean> {
  const [seen, onboarding] = await Promise.all([
    AsyncStorage.getItem(STORAGE_KEY),
    AsyncStorage.getItem(ONBOARDING_STORAGE_KEY),
  ]);
  const decision = decideWhatsNew(seen, onboarding === 'true');
  if (decision === 'markSeen') await markWhatsNewSeen();
  return decision === 'show';
}

export async function markWhatsNewSeen(): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, String(WHATS_NEW_RELEASE));
}
