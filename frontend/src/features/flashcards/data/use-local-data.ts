// React-Anbindung der lokalen Datenbank ueber TanStack Query.
// - Lesen: useLocalQuery - Cache-Schluessel beginnt mit ['local', userId], damit nie Daten zweier Nutzer
//   vermischt werden und alles auf einmal neu geladen werden kann.
// - Schreiben: useLocalMutation - danach wird ['local', userId] neu geladen und ein Abgleich angestossen.
//   Only queries of the focused screen refetch right away (subscribed = focused, improvement 13); hidden screens
//   (other tabs, screens below in the stack) are only marked stale and refetch when focused again.
// - Nach einem Abgleich, der lokal etwas geaendert hat, laedt SyncTriggers ['local', userId] ebenfalls neu.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';
import { useIsFocused } from 'expo-router';

import { useAuth } from '@/core/auth/auth-provider';

import { getLocalDb, withStage } from '../db/local-db';
import type { LocalDb } from '../db/local-db-types';
import { getStoredOrganizationId } from '../sync/sync-engine';
import { requestSync } from '../sync/sync-triggers';
import type { DataContext } from './context';

export function localQueryKey(userId: string | undefined, ...parts: unknown[]) {
  return ['local', userId, ...parts] as const;
}

export function useLocalQuery<T>(parts: unknown[], read: (db: LocalDb) => Promise<T>, enabled = true) {
  const { session } = useAuth();
  const userId = session?.user.id;
  // Hidden screens do not observe the cache: an invalidation only marks their queries stale, and they
  // refetch when the screen is focused again (stale query + new subscriber = refetch on mount).
  const focused = useIsFocused();
  return useQuery({
    queryKey: localQueryKey(userId, ...parts),
    enabled: enabled && userId !== undefined,
    subscribed: focused,
    queryFn: async () => {
      const db = await getLocalDb(userId!);
      return withStage(`read ${String(parts[0])}`, () => read(db));
    },
  });
}

/** Schreibkontext; null, solange die Organisation noch nie vom Server geholt wurde (erster Start offline). */
export function useDataContext() {
  return useLocalQuery(['context'], async (db): Promise<DataContext | null> => {
    const organizationId = await getStoredOrganizationId(db);
    if (!organizationId) return null;
    return {
      db,
      organizationId,
      newId: () => Crypto.randomUUID(),
      now: () => Date.now(),
    };
  });
}

export function useLocalMutation<TInput, TResult>(write: (ctx: DataContext, input: TInput) => Promise<TResult>) {
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const userId = session?.user.id;
  const context = useDataContext();

  return useMutation({
    mutationFn: async (input: TInput) => {
      const ctx = context.data;
      if (!ctx) throw new Error('no organization yet');
      return write(ctx, input);
    },
    // Neu laden anstossen, aber nicht abwarten: Gespeichert ist schon, die Oberflaeche geht sofort weiter.
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: localQueryKey(userId) });
      requestSync();
    },
  });
}
