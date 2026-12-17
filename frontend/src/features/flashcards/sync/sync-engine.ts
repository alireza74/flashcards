// Ablauf eines Abgleichs: senden, dann holen. Es laeuft immer nur ein Abgleich gleichzeitig;
// wer waehrenddessen syncNow() aufruft, bekommt dasselbe Ergebnis.

import type { SupabaseClient } from '@supabase/supabase-js';

import { reportError } from '@/core/monitoring/error-sink';
import { supabase } from '@/core/supabase/client';

import { syncArticleCards } from '../data/article-cards';
import { loadDeviceDeskOrder } from '../data/desk-order';
import { loadDeviceNewTotalLimit } from '../data/new-total-limit';
import { adoptDeviceSettings } from '../data/study-settings';
import { getLocalDb } from '../db/local-db';
import type { LocalDb } from '../db/local-db-types';
import { countAnswersNotInCards } from './answer-conflicts';
import { createSupabaseRemote } from './remote';
import { runSync, type SyncOutcome } from './run-sync';
import { setSyncStatus } from './sync-status';

const ORGANIZATION_KEY = 'organization_id';
// set once the article cards were brought in line after local migration 13 (existing nouns, data/article-cards.ts)
const ARTICLE_CARDS_KEY = 'article_cards_checked';
// set once the former per-device learning settings were copied into study_settings (improvement 44)
const DEVICE_SETTINGS_KEY = 'device_settings_adopted';

export async function getStoredOrganizationId(db: LocalDb): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string | null }>('SELECT value FROM local_meta WHERE key = ?', [
    ORGANIZATION_KEY,
  ]);
  return row?.value ?? null;
}

/** Aktive Organisation vom Server holen und lokal merken, damit offline geschrieben werden kann. */
/** true = die gespeicherte Organisation hat sich geaendert (z. B. erster Abgleich nach der Anmeldung). */
async function refreshOrganizationId(db: LocalDb, client: SupabaseClient, userId: string): Promise<boolean> {
  const { data, error } = await client.from('profiles').select('active_organization_id').eq('id', userId).single();
  if (error || !data?.active_organization_id) return false; // offline: gespeicherten Wert behalten
  if ((await getStoredOrganizationId(db)) === data.active_organization_id) return false;
  await db.runAsync(
    `INSERT INTO local_meta (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
    [ORGANIZATION_KEY, data.active_organization_id as string],
  );
  return true;
}

async function updateCounts(db: LocalDb): Promise<void> {
  const row = await db.getFirstAsync<{ pending: number; failed: number }>(
    `SELECT count(DISTINCT CASE WHEN failed = 0 THEN table_name || ':' || row_id END) AS pending,
            count(DISTINCT CASE WHEN failed = 1 THEN table_name || ':' || row_id END) AS failed
     FROM sync_outbox`,
    [],
  );
  const failed = await db.getFirstAsync<{ last_error: string | null }>(
    'SELECT last_error FROM sync_outbox WHERE failed = 1 ORDER BY seq DESC LIMIT 1',
    [],
  );
  setSyncStatus({
    pendingCount: row?.pending ?? 0,
    failedCount: row?.failed ?? 0,
    failedError: failed?.last_error ?? null,
    answersNotInCards: await countAnswersNotInCards(db),
  });
}

/**
 * Marks all rejected changes as pending again (all at once: a rejected book makes its notes and cards fail on
 * the foreign key too; push sends tables in foreign key order) and requests a sync.
 */
export async function retryFailedChanges(): Promise<void> {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return;
  const db = await getLocalDb(userId);
  await db.runAsync('UPDATE sync_outbox SET failed = 0 WHERE failed = 1', []);
  await updateCounts(db);
}

let running: Promise<SyncOutcome> | null = null;

/** Abgleich fuer den angemeldeten Nutzer starten (oder an den laufenden anhaengen). */
export function syncNow(): Promise<SyncOutcome> {
  if (!running) {
    running = syncSignedInUser().finally(() => {
      running = null;
    });
  }
  return running;
}

/**
 * Article cards for nouns that came with this sync (other device, cards:send) and, once, for all existing nouns.
 * New cards wait in the outbox for the next sync. true = cards changed.
 */
async function updateArticleCards(db: LocalDb, pulled: boolean): Promise<boolean> {
  const organizationId = await getStoredOrganizationId(db);
  if (!organizationId) return false;
  const checked = await db.getFirstAsync<{ value: string | null }>('SELECT value FROM local_meta WHERE key = ?', [
    ARTICLE_CARDS_KEY,
  ]);
  if (!pulled && checked) return false;
  const result = await syncArticleCards({ db, organizationId, now: () => Date.now() });
  if (!checked) {
    await db.runAsync(
      `INSERT INTO local_meta (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
      [ARTICLE_CARDS_KEY, '1'],
    );
  }
  return result.created + result.restored + result.deleted > 0;
}

async function setMeta(db: LocalDb, key: string, value: string): Promise<void> {
  await db.runAsync(
    `INSERT INTO local_meta (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
    [key, value],
  );
}

/**
 * Once after the first complete sync with local migration 14: copy desk order and total limit from AsyncStorage
 * into study_settings, unless another device already sent a row (pulled before). true = a row was written.
 */
async function adoptFormerDeviceSettings(db: LocalDb): Promise<boolean> {
  const organizationId = await getStoredOrganizationId(db);
  if (!organizationId) return false;
  const done = await db.getFirstAsync<{ value: string | null }>('SELECT value FROM local_meta WHERE key = ?', [
    DEVICE_SETTINGS_KEY,
  ]);
  if (done) return false;
  const written = await adoptDeviceSettings(
    { db, organizationId, newId: () => organizationId, now: () => Date.now() },
    { deskOrder: await loadDeviceDeskOrder(), newTotalLimit: await loadDeviceNewTotalLimit() },
  );
  await setMeta(db, DEVICE_SETTINGS_KEY, '1');
  return written;
}

async function syncSignedInUser(): Promise<SyncOutcome> {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return 'skipped';

  setSyncStatus({ phase: 'syncing' });
  try {
    const db = await getLocalDb(userId);
    let changed = await refreshOrganizationId(db, supabase, userId);
    const outcome = await runSync(db, createSupabaseRemote(supabase), (pulled) => {
      if (pulled > 0) changed = true;
    });
    if (await updateArticleCards(db, changed)) changed = true;
    if (outcome === 'done' && (await adoptFormerDeviceSettings(db))) changed = true;
    await updateCounts(db);
    // Anzeige nur neu laden, wenn der Abgleich lokal etwas geaendert hat (SyncTriggers)
    if (changed) setSyncStatus({ lastChangedAt: Date.now() });
    if (outcome === 'done') {
      setSyncStatus({
        phase: 'idle',
        lastSyncedAt: Date.now(),
        lastError: null,
      });
    } else {
      setSyncStatus({
        phase: outcome === 'offline' ? 'offline' : 'error',
        lastError: outcome,
      });
    }
    return outcome;
  } catch (error) {
    reportError(error, { context: { source: 'flashcards sync' } });
    setSyncStatus({
      phase: 'error',
      lastError: error instanceof Error ? error.message : String(error),
    });
    return 'error';
  }
}
