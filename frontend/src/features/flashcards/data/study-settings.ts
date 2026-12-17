// Learning settings that decide what is studied, synced between devices (improvement 44, 17.12.2026):
// desk order of several books, total limit of new cards per day (improvement 17) and catch-up mode (improvement 30).
// One row per organization in study_settings (id = organization_id), so two devices write the same row and the
// newer change wins. No row = defaults. Before this, desk order and total limit were stored per device
// (AsyncStorage, data/desk-order.ts, data/new-total-limit.ts); adoptDeviceSettings copies them once.

import type { LocalDb } from '../db/local-db-types';
import type { DeskOrder } from '../study/library-scope';
import { startOfStudyDay } from '../study/study-day';
import { saveRow } from '../sync/local-write';
import type { DataContext } from './context';
import { parseDeskOrder } from './desk-order';
import { parseNewTotalLimit } from './new-total-limit';

export type StudySettings = {
  deskOrder: DeskOrder;
  /** new cards per day over all books, 0 = no total limit */
  newTotalLimit: number;
  /** catch-up mode runs until this moment (start of a study day); null = off */
  catchUpUntil: number | null;
};

export const DEFAULT_STUDY_SETTINGS: StudySettings = { deskOrder: 'sequential', newTotalLimit: 0, catchUpUntil: null };

/** Catch-up mode (improvement 30): the backlog is spread over this many study days. */
export const CATCH_UP_DAYS = 7;
/** The desk offers the catch-up mode from this many overdue reviews on. */
export const CATCH_UP_OFFER_MIN = 30;

/** End of a catch-up mode started now: start of the study day CATCH_UP_DAYS days later. */
export function catchUpEnd(now: number, days = CATCH_UP_DAYS): number {
  const end = new Date(startOfStudyDay(now));
  end.setDate(end.getDate() + days);
  return end.getTime();
}

type SettingsRow = {
  id: string;
  desk_order: string | null;
  new_total_limit: number | null;
  catch_up_until: number | null;
  created_at: number;
};

async function readRow(db: LocalDb): Promise<SettingsRow | null> {
  return db.getFirstAsync<SettingsRow>(
    `SELECT id, desk_order, new_total_limit, catch_up_until, created_at FROM study_settings
     WHERE deleted_at IS NULL ORDER BY updated_at DESC LIMIT 1`,
    [],
  );
}

export async function loadStudySettings(db: LocalDb): Promise<StudySettings> {
  const row = await readRow(db);
  if (!row) return { ...DEFAULT_STUDY_SETTINGS };
  return {
    deskOrder: parseDeskOrder(row.desk_order),
    newTotalLimit: parseNewTotalLimit(String(row.new_total_limit ?? 0)),
    catchUpUntil: row.catch_up_until ?? null,
  };
}

/** Change some settings; the others keep their current value. Synced with the next sync. */
export async function saveStudySettings(ctx: DataContext, change: Partial<StudySettings>): Promise<StudySettings> {
  const current = await loadStudySettings(ctx.db);
  const next: StudySettings = { ...current, ...change };
  const existing = await ctx.db.getFirstAsync<{ created_at: number }>(
    'SELECT created_at FROM study_settings WHERE id = ?',
    [ctx.organizationId],
  );
  await saveRow(
    ctx.db,
    'study_settings',
    {
      id: ctx.organizationId,
      organization_id: ctx.organizationId,
      desk_order: next.deskOrder,
      new_total_limit: parseNewTotalLimit(String(next.newTotalLimit)),
      catch_up_until: next.catchUpUntil,
      created_at: existing?.created_at ?? null,
      deleted_at: null,
    },
    ctx.now(),
  );
  return next;
}

/**
 * Copy the former per-device values once into the synced row, only if they differ from the defaults and no row
 * exists yet (also none pulled from another device). Call after a successful pull. true = a row was written.
 */
export async function adoptDeviceSettings(
  ctx: DataContext,
  device: { deskOrder: DeskOrder; newTotalLimit: number },
): Promise<boolean> {
  if (await ctx.db.getFirstAsync<{ id: string }>('SELECT id FROM study_settings LIMIT 1', [])) return false;
  const change: Partial<StudySettings> = {};
  if (device.deskOrder !== DEFAULT_STUDY_SETTINGS.deskOrder) change.deskOrder = device.deskOrder;
  if (device.newTotalLimit !== DEFAULT_STUDY_SETTINGS.newTotalLimit) change.newTotalLimit = device.newTotalLimit;
  if (Object.keys(change).length === 0) return false;
  await saveStudySettings(ctx, change);
  return true;
}
