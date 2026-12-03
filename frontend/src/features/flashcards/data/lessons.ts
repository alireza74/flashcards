// Lektionen: Liste mit Fortschritt, eine Lektion lesen, "gelesen" setzen.
// Erklaerung: docs/lernen/21-lektionen.md
//
// Fortschritt je Lektion (aus den Karten ihrer Notizen):
//   total    alle Karten (nicht geloescht)
//   learned  schon einmal gelernt (reps > 0)
//   mature   sicher: Wiederholung mit Abstand >= 21 Tage (wie "gefestigt" in der Kartei-Box, "mature" in Anki)

import type { LocalDb } from '../db/local-db-types';
import { saveRow } from '../sync/local-write';
import type { LocalRow } from '../sync/table-specs';
import type { DataContext } from './context';
import { MATURE_DAYS } from './stats';

export const TRACKS = ['process', 'technical'] as const;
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

/** Anzahl Lektionen und davon ungelesen (fuer den Einstieg auf "Heute"). */
export async function countUnreadLessons(db: LocalDb): Promise<{ total: number; unread: number }> {
  const row = await db.getFirstAsync<{ total: number; unread: number }>(
    `SELECT count(*) AS total, coalesce(sum(read_at IS NULL), 0) AS unread FROM lessons WHERE deleted_at IS NULL`,
    [],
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
