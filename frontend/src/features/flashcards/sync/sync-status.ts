// Zustand des Abgleichs fuer die Oberflaeche (z. B. "3 Aenderungen nicht gesendet", "zuletzt 10:42").
// Kleiner eigener Speicher mit useSyncExternalStore - keine zusaetzliche Bibliothek noetig.

import { useSyncExternalStore } from 'react';

export type SyncPhase = 'idle' | 'syncing' | 'offline' | 'error';

export type SyncStatus = {
  phase: SyncPhase;
  lastSyncedAt: number | null;
  /** Zeitpunkt des letzten Abgleichs, der lokal etwas geaendert hat (dann wird die Anzeige neu geladen) */
  lastChangedAt: number | null;
  pendingCount: number;
  failedCount: number;
  /** Server error text of the most recently rejected change (sync_outbox.last_error) */
  failedError: string | null;
  /** learning answers not part of their card's state (two devices, improvement 16; sync/answer-conflicts.ts) */
  answersNotInCards: number;
  lastError: string | null;
};

let status: SyncStatus = {
  phase: 'idle',
  lastSyncedAt: null,
  lastChangedAt: null,
  pendingCount: 0,
  failedCount: 0,
  failedError: null,
  answersNotInCards: 0,
  lastError: null,
};
const listeners = new Set<() => void>();

export function getSyncStatus(): SyncStatus {
  return status;
}

export function setSyncStatus(changes: Partial<SyncStatus>): void {
  status = { ...status, ...changes };
  for (const listener of listeners) listener();
}

export function resetSyncStatus(): void {
  setSyncStatus({
    phase: 'idle',
    lastSyncedAt: null,
    lastChangedAt: null,
    pendingCount: 0,
    failedCount: 0,
    failedError: null,
    lastError: null,
  });
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(subscribe, getSyncStatus, getSyncStatus);
}
