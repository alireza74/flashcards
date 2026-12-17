// Export of cards and learning history as CSV (improvement 33, 17.12.2026), read from the local database: works
// offline and does not need Supabase. Separator ";" (opens directly in a German Excel), UTF-8 with BOM, fields with
// separator, quote or line break in double quotes (RFC 4180 rules). Times as ISO 8601 (UTC).
// Saving/sharing the text: data/export-file.ts.

import type { LocalDb } from '../db/local-db-types';

export const CSV_SEPARATOR = ';';
const BOM = '﻿';
const STATE_NAMES = ['new', 'learning', 'review', 'relearning'];

export function csvField(value: unknown): string {
  const text = value === null || value === undefined ? '' : typeof value === 'string' ? value : String(value);
  return /[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function csvText(header: string[], rows: unknown[][]): string {
  const lines = [header, ...rows].map((row) => row.map(csvField).join(CSV_SEPARATOR));
  return `${BOM}${lines.join('\r\n')}\r\n`;
}

const isoTime = (ms: number | null) => (ms === null || ms === undefined ? '' : new Date(ms).toISOString());
const stateName = (state: number) => STATE_NAMES[state] ?? String(state);

/** Deck path "Book > Chapter > Section" for every deck (deleted ones included, old history may point to them). */
async function deckPaths(db: LocalDb): Promise<Map<string, string>> {
  const decks = await db.getAllAsync<{ id: string; parent_id: string | null; name: string }>(
    'SELECT id, parent_id, name FROM decks',
    [],
  );
  const byId = new Map(decks.map((deck) => [deck.id, deck]));
  const paths = new Map<string, string>();
  for (const deck of decks) {
    const names: string[] = [];
    const seen = new Set<string>();
    for (let current = byId.get(deck.id); current && !seen.has(current.id); current = byId.get(current.parent_id ?? '')) {
      seen.add(current.id);
      names.unshift(current.name);
    }
    paths.set(deck.id, names.join(' > '));
  }
  return paths;
}

function parseFields(json: string | null): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(json ?? '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function parseTags(json: string | null): string[] {
  try {
    const value: unknown = JSON.parse(json ?? '[]');
    return Array.isArray(value) ? value.map(String) : [];
  } catch {
    return [];
  }
}

type CardExportRow = {
  id: string;
  note_id: string;
  deck_id: string;
  template_ord: number;
  state: number;
  due_at: number;
  last_review_at: number | null;
  stability: number;
  difficulty: number;
  scheduled_days: number;
  reps: number;
  lapses: number;
  suspended: number;
  fields: string | null;
  tags: string | null;
  level: string | null;
  note_type: string | null;
  template: string | null;
};

/** One row per card (not deleted), with all fields of its note; field columns in order of appearance. */
export async function cardsCsv(db: LocalDb): Promise<string> {
  const paths = await deckPaths(db);
  const rows = await db.getAllAsync<CardExportRow>(
    `SELECT c.id, c.note_id, c.deck_id, c.template_ord, c.state, c.due_at, c.last_review_at, c.stability,
            c.difficulty, c.scheduled_days, c.reps, c.lapses, c.suspended, n.fields, n.tags, n.level,
            nt.name AS note_type, ct.name AS template
     FROM cards c
     JOIN notes n ON n.id = c.note_id
     LEFT JOIN note_types nt ON nt.id = n.note_type_id
     LEFT JOIN card_templates ct ON ct.note_type_id = n.note_type_id AND ct.ord = c.template_ord
       AND ct.deleted_at IS NULL
     WHERE c.deleted_at IS NULL AND n.deleted_at IS NULL
     ORDER BY c.deck_id, c.created_at, c.template_ord, c.id`,
    [],
  );
  const fieldsOf = rows.map((row) => parseFields(row.fields));
  const fieldKeys: string[] = [];
  for (const fields of fieldsOf) {
    for (const key of Object.keys(fields)) if (!fieldKeys.includes(key)) fieldKeys.push(key);
  }
  const header = [
    'card_id',
    'note_id',
    'deck',
    'note_type',
    'template',
    ...fieldKeys,
    'tags',
    'level',
    'state',
    'due',
    'last_review',
    'interval_days',
    'stability',
    'difficulty',
    'reps',
    'lapses',
    'suspended',
  ];
  const body = rows.map((row, index) => [
    row.id,
    row.note_id,
    paths.get(row.deck_id) ?? '',
    row.note_type ?? '',
    row.template ?? String(row.template_ord),
    ...fieldKeys.map((key) => {
      const value = fieldsOf[index]![key];
      return typeof value === 'string' || value === undefined || value === null ? value : JSON.stringify(value);
    }),
    parseTags(row.tags).join(' '),
    row.level ?? '',
    stateName(row.state),
    row.state === 0 ? '' : isoTime(row.due_at),
    isoTime(row.last_review_at),
    row.scheduled_days,
    row.stability,
    row.difficulty,
    row.reps,
    row.lapses,
    row.suspended ? 1 : 0,
  ]);
  return csvText(header, body);
}

type HistoryExportRow = {
  id: string;
  card_id: string;
  note_id: string | null;
  deck_id: string | null;
  reviewed_at: number;
  rating: number;
  state: number;
  due_at: number | null;
  duration_ms: number;
  is_test: number;
  source: string | null;
};

/** One row per entry of the learning history (oldest first); rating 1 = Nochmal ... 4 = Einfach. */
export async function historyCsv(db: LocalDb): Promise<string> {
  const paths = await deckPaths(db);
  const rows = await db.getAllAsync<HistoryExportRow>(
    `SELECT r.id, r.card_id, c.note_id, c.deck_id, r.reviewed_at, r.rating, r.state, r.due_at, r.duration_ms,
            r.is_test, r.source
     FROM review_logs r LEFT JOIN cards c ON c.id = r.card_id
     ORDER BY r.reviewed_at, r.id`,
    [],
  );
  const header = [
    'review_id',
    'card_id',
    'note_id',
    'deck',
    'reviewed_at',
    'rating',
    'state_before',
    'due_before',
    'duration_ms',
    'is_test',
    'source',
  ];
  const body = rows.map((row) => [
    row.id,
    row.card_id,
    row.note_id ?? '',
    row.deck_id ? (paths.get(row.deck_id) ?? '') : '',
    isoTime(row.reviewed_at),
    row.rating,
    stateName(row.state),
    isoTime(row.due_at),
    row.duration_ms,
    row.is_test ? 1 : 0,
    row.source ?? '',
  ]);
  return csvText(header, body);
}
