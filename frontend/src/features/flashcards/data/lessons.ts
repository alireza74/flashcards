// Lektionen: Liste mit Fortschritt, eine Lektion lesen, "gelesen" setzen, loeschen.
// Erklaerung: docs/lernen/21-lektionen.md, Tageslektionen und Loeschen: docs/lernen/23-tageslektionen-und-textbloecke.md
//
// Spuren: process / technical (Lehrplan, Stufe 1-3) und daily (Tageslektion, Nummer D + Datum, ohne Stufe).
//
// Fortschritt je Lektion (aus den Karten ihrer Notizen):
//   total    alle Karten (nicht geloescht)
//   learned  schon einmal gelernt (reps > 0)
//   mature   sicher: Wiederholung mit Abstand >= 21 Tage (wie "gefestigt" in der Kartei-Box, "mature" in Anki)

import type { LocalDb } from '../db/local-db-types';
import { markDeleted, saveRow } from '../sync/local-write';
import type { LocalRow } from '../sync/table-specs';
import type { DataContext } from './context';
import { MATURE_DAYS } from './stats';

export const TRACKS = ['process', 'technical', 'daily'] as const;
export type Track = (typeof TRACKS)[number];
export const LESSON_LEVELS = [1, 2, 3] as const;
export type LessonLevel = (typeof LESSON_LEVELS)[number];

export type LessonProgress = { total: number; learned: number; mature: number };

export type LessonSummary = {
  id: string;
  deckId: string;
  code: string;
  track: Track;
  level: LessonLevel;
  title: string;
  position: number;
  /** null = ungelesen, Karten noch gesperrt */
  readAt: number | null;
  progress: LessonProgress;
};

export type Lesson = LessonSummary & { body: string; sources: string | null };

type LessonRow = {
  id: string;
  deck_id: string;
  code: string;
  track: Track;
  level: LessonLevel;
  title: string;
  position: number;
  read_at: number | null;
  total: number;
  learned: number;
  mature: number;
};

/** Lektionen mit Fortschritt; den Text nur fuer eine einzelne Lektion laden (Liste bleibt klein). */
const selectWithProgress = (withText: boolean) => `SELECT l.id, l.deck_id, l.code, l.track, l.level, l.title,
    l.position, l.read_at, ${withText ? 'l.body, l.sources,' : ''}
    count(c.id) AS total,
    coalesce(sum(c.reps > 0), 0) AS learned,
    coalesce(sum(c.state = 2 AND c.scheduled_days >= ${MATURE_DAYS}), 0) AS mature
  FROM lessons l
  LEFT JOIN notes n ON n.lesson_id = l.id AND n.deleted_at IS NULL
  LEFT JOIN cards c ON c.note_id = n.id AND c.deleted_at IS NULL
  WHERE l.deleted_at IS NULL`;

function toSummary(row: LessonRow): LessonSummary {
  return {
    id: row.id,
    deckId: row.deck_id,
    code: row.code,
    track: row.track,
    level: row.level,
    title: row.title,
    position: row.position,
    readAt: row.read_at,
    progress: { total: row.total, learned: row.learned, mature: row.mature },
  };
}

/** Alle Lektionen, sortiert nach Spur, Stufe, Position, Nummer. */
export async function listLessons(db: LocalDb): Promise<LessonSummary[]> {
  const rows = await db.getAllAsync<LessonRow>(
    `${selectWithProgress(false)} GROUP BY l.id ORDER BY l.track, l.level, l.position, l.code`,
    [],
  );
  return rows.map(toSummary);
}

export async function getLesson(db: LocalDb, id: string): Promise<Lesson | null> {
  const row = await db.getFirstAsync<LessonRow & { body: string; sources: string | null }>(
    `${selectWithProgress(true)} AND l.id = ? GROUP BY l.id`,
    [id],
  );
  return row ? { ...toSummary(row), body: row.body, sources: row.sources } : null;
}

export type LessonGroup = { level: LessonLevel; lessons: LessonSummary[] };

/** Lektionen einer Spur, gegliedert nach Stufe 1-3 (leere Stufen fallen weg). */
export function groupByLevel(lessons: LessonSummary[], track: Track): LessonGroup[] {
  return LESSON_LEVELS.map((level) => ({
    level,
    lessons: lessons.filter((lesson) => lesson.track === track && lesson.level === level),
  })).filter((group) => group.lessons.length > 0);
}

/** Tageslektionen, neueste zuerst (position = JJJJMMTT). */
export function dailyLessons(lessons: LessonSummary[]): LessonSummary[] {
  return lessons
    .filter((lesson) => lesson.track === 'daily')
    .sort((a, b) => b.position - a.position || b.code.localeCompare(a.code));
}

/**
 * Bereiche der Tageslektionen fuer den Filter: je Lektion die obersten Bereiche (Wurzel-Decks, z. B.
 * "SAP GTT", "Expo"), in denen ihre Karten liegen. Ergebnis: Lektions-ID -> Bereichsnamen (sortiert).
 */
export async function dailyLessonAreas(db: LocalDb): Promise<Map<string, string[]>> {
  const rows = await db.getAllAsync<{ lesson_id: string; area: string }>(
    `WITH RECURSIVE roots(id, root_name) AS (
       -- area = book of the library (or a top-level deck not sorted in yet)
       SELECT id, name FROM decks
       WHERE deleted_at IS NULL AND (tier = 'book' OR (parent_id IS NULL AND tier IS NULL))
       UNION ALL
       SELECT d.id, r.root_name FROM decks d JOIN roots r ON d.parent_id = r.id WHERE d.deleted_at IS NULL
     )
     SELECT DISTINCT n.lesson_id AS lesson_id, r.root_name AS area
     FROM notes n
     JOIN lessons l ON l.id = n.lesson_id AND l.track = 'daily' AND l.deleted_at IS NULL
     JOIN cards c ON c.note_id = n.id AND c.deleted_at IS NULL
     JOIN roots r ON r.id = c.deck_id
     WHERE n.deleted_at IS NULL
     ORDER BY r.root_name`,
    [],
  );
  const result = new Map<string, string[]>();
  for (const row of rows) result.set(row.lesson_id, [...(result.get(row.lesson_id) ?? []), row.area]);
  return result;
}

/** Alle Bereichsnamen aus dailyLessonAreas, alphabetisch (fuer die Filter-Chips). */
export function areaNames(areas: Map<string, string[]>): string[] {
  return [...new Set([...areas.values()].flat())].sort((a, b) => a.localeCompare(b));
}

/** Tageslektionen mit Karten im Bereich area (null = alle). */
export function filterByArea(lessons: LessonSummary[], areas: Map<string, string[]>, area: string | null): LessonSummary[] {
  return area === null ? lessons : lessons.filter((lesson) => areas.get(lesson.id)?.includes(area) ?? false);
}

/** Datum einer Tageslektion aus der Nummer: D20261203 -> 03.12.2026 (sonst null). */
export function dailyLessonDate(code: string): string | null {
  const match = /^D(\d{4})(\d{2})(\d{2})$/i.exec(code);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : null;
}

/** Anzahl Lektionen und davon ungelesen (fuer den Einstieg auf "Heute"). */
export async function countUnreadLessons(
  db: LocalDb,
  deckIds?: string[],
): Promise<{ total: number; unread: number }> {
  // deckIds: only lessons of these decks (study mode of a shelf)
  const deckFilter = deckIds ? `AND deck_id IN (${deckIds.map(() => '?').join(', ') || 'NULL'})` : '';
  const row = await db.getFirstAsync<{ total: number; unread: number }>(
    `SELECT count(*) AS total, coalesce(sum(read_at IS NULL), 0) AS unread FROM lessons
     WHERE deleted_at IS NULL ${deckFilter}`,
    deckIds ?? [],
  );
  return { total: row?.total ?? 0, unread: row?.unread ?? 0 };
}

/** "Gelesen": setzt read_at; danach kommen die Karten der Lektion als neue Karten in den Lernstapel. */
export async function markLessonRead(ctx: DataContext, id: string): Promise<void> {
  const row = await ctx.db.getFirstAsync<LocalRow>('SELECT * FROM lessons WHERE id = ? AND deleted_at IS NULL', [id]);
  if (!row) throw new Error('lesson not found');
  if (row.read_at !== null) return;
  const now = ctx.now();
  await saveRow(ctx.db, 'lessons', { ...row, read_at: now }, now);
}

/**
 * Lektion loeschen (Loeschmarker): die Lektion, alle Notizen mit dieser lesson_id - auch in anderen
 * Bereichen (Tageslektion) - und deren Karten. Lernverlauf (review_logs) bleibt, wie beim Loeschen einer Notiz.
 */
export async function deleteLesson(ctx: DataContext, id: string): Promise<void> {
  const now = ctx.now();
  const notes = await ctx.db.getAllAsync<{ id: string }>(
    'SELECT id FROM notes WHERE lesson_id = ? AND deleted_at IS NULL',
    [id],
  );
  for (const note of notes) {
    const cards = await ctx.db.getAllAsync<{ id: string }>(
      'SELECT id FROM cards WHERE note_id = ? AND deleted_at IS NULL',
      [note.id],
    );
    for (const card of cards) await markDeleted(ctx.db, 'cards', card.id, now);
    await markDeleted(ctx.db, 'notes', note.id, now);
  }
  await markDeleted(ctx.db, 'lessons', id, now);
}
