// Schema der lokalen Datenbank (SQLite auf dem Geraet). Sie ist die Hauptquelle der App;
// Supabase wird im Hintergrund abgeglichen. Erklaerung: docs/lernen/10-datenmodell.md
//
// Unterschiede zu Supabase (Postgres):
// - Zeiten als Zahl: Millisekunden seit 1970, UTC
// - Listen (tags, learning_steps) und notes.fields als JSON-Text
// - Wahrheitswerte als 0/1
// - kein server_updated_at (nur der Server braucht es); dafuer sync_outbox und sync_state
//
// Regel: Eine einmal ausgelieferte Migration wird nie mehr geaendert - Aenderungen immer als neue
// Migration hinten anfuegen. Die Nummer steht in PRAGMA user_version.

import { SYSTEM_NOTE_TYPES } from './system-note-types';

// Spalten, die jede abgeglichene Tabelle hat
const SYNC_COLUMNS = `
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  deleted_at  INTEGER`;

const sqlString = (value: string) => `'${value.replace(/'/g, "''")}'`;

/**
 * SQL of migration `migration` for the built-in note types (db/system-note-types.ts): new types, fields added
 * later (field.migration), renamed fields and changed templates. Values of a later change are inserted in
 * their previous form, so shipped migrations stay the same. From migration 2 on "OR IGNORE": sync may have
 * pulled the rows already. Updates keep updated_at: the server row (same values, newer) wins on the next pull.
 */
function systemNoteTypeSql(migration: number): string {
  const now = 0; // eingebaute Datensaetze: fester Zeitpunkt, damit sie nie "neuer" als der Server sind
  const insert = migration === 1 ? 'INSERT INTO' : 'INSERT OR IGNORE INTO';
  const rows: string[] = [];
  for (const type of SYSTEM_NOTE_TYPES) {
    if (type.migration === migration) {
      rows.push(
        `${insert} note_types (id, organization_id, key, name, kind, created_at, updated_at)
         VALUES (${sqlString(type.id)}, NULL, ${sqlString(type.key)}, ${sqlString(type.name)}, 'standard', ${now}, ${now});`,
      );
    }
    for (const field of type.fields) {
      if ((field.migration ?? type.migration) === migration) {
        const name = field.renamed && field.renamed.migration > migration ? field.renamed.previousName : field.name;
        rows.push(
          `${insert} note_type_fields (id, organization_id, note_type_id, ord, field_key, name, created_at, updated_at)
           VALUES (${sqlString(field.id)}, NULL, ${sqlString(type.id)}, ${field.ord}, ${sqlString(field.fieldKey)},
                   ${sqlString(name)}, ${now}, ${now});`,
        );
      }
      if (field.renamed?.migration === migration) {
        rows.push(`UPDATE note_type_fields SET name = ${sqlString(field.name)} WHERE id = ${sqlString(field.id)};`);
      }
    }
    for (const template of type.templates) {
      if ((template.migration ?? type.migration) === migration) {
        const old = template.changed && template.changed.migration > migration ? template.changed : null;
        rows.push(
          `${insert} card_templates (id, organization_id, note_type_id, ord, name, front_template, back_template,
                                       created_at, updated_at)
           VALUES (${sqlString(template.id)}, NULL, ${sqlString(type.id)}, ${template.ord}, ${sqlString(template.name)},
                   ${sqlString(old ? old.previousFront : template.front)},
                   ${sqlString(old ? old.previousBack : template.back)}, ${now}, ${now});`,
        );
      }
      if (template.changed?.migration === migration) {
        rows.push(
          `UPDATE card_templates SET front_template = ${sqlString(template.front)},
                  back_template = ${sqlString(template.back)} WHERE id = ${sqlString(template.id)};`,
        );
      }
    }
  }
  return rows.join('\n');
}

const MIGRATION_1 = `
CREATE TABLE deck_configs (
  id                TEXT PRIMARY KEY NOT NULL,
  organization_id   TEXT NOT NULL,
  name              TEXT NOT NULL,
  desired_retention REAL NOT NULL DEFAULT 0.9,
  learning_steps    TEXT NOT NULL DEFAULT '["1m","10m"]',
  relearning_steps  TEXT NOT NULL DEFAULT '["10m"]',
  new_per_day       INTEGER NOT NULL DEFAULT 20,
  reviews_per_day   INTEGER NOT NULL DEFAULT 200,
  answer_buttons    INTEGER NOT NULL DEFAULT 2 CHECK (answer_buttons IN (2, 4)),
  maximum_interval  INTEGER NOT NULL DEFAULT 36500,
  ${SYNC_COLUMNS}
);

CREATE TABLE decks (
  id              TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL,
  parent_id       TEXT REFERENCES decks (id),
  name            TEXT NOT NULL,
  kind            TEXT NOT NULL DEFAULT 'general' CHECK (kind IN ('general', 'vocabulary', 'phrases', 'grammar')),
  lang            TEXT,
  config_id       TEXT REFERENCES deck_configs (id),
  position        INTEGER NOT NULL DEFAULT 0,
  ${SYNC_COLUMNS}
);
CREATE INDEX decks_parent_idx ON decks (parent_id);

CREATE TABLE note_types (
  id              TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT,
  key             TEXT,
  name            TEXT NOT NULL,
  kind            TEXT NOT NULL DEFAULT 'standard' CHECK (kind IN ('standard', 'cloze')),
  ${SYNC_COLUMNS}
);

CREATE TABLE note_type_fields (
  id              TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT,
  note_type_id    TEXT NOT NULL REFERENCES note_types (id),
  ord             INTEGER NOT NULL,
  field_key       TEXT NOT NULL,
  name            TEXT NOT NULL,
  ${SYNC_COLUMNS},
  UNIQUE (note_type_id, ord),
  UNIQUE (note_type_id, field_key)
);

CREATE TABLE card_templates (
  id              TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT,
  note_type_id    TEXT NOT NULL REFERENCES note_types (id),
  ord             INTEGER NOT NULL,
  name            TEXT NOT NULL,
  front_template  TEXT NOT NULL,
  back_template   TEXT NOT NULL,
  ${SYNC_COLUMNS},
  UNIQUE (note_type_id, ord)
);

CREATE TABLE notes (
  id              TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL,
  note_type_id    TEXT NOT NULL REFERENCES note_types (id),
  deck_id         TEXT NOT NULL REFERENCES decks (id),
  fields          TEXT NOT NULL DEFAULT '{}',
  tags            TEXT NOT NULL DEFAULT '[]',
  level           TEXT CHECK (level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  topic           TEXT,
  source          TEXT,
  lang            TEXT,
  dedupe_key      TEXT,
  external_guid   TEXT,
  ${SYNC_COLUMNS}
);
CREATE INDEX notes_dedupe_idx ON notes (lang, dedupe_key) WHERE deleted_at IS NULL;
CREATE INDEX notes_external_guid_idx ON notes (external_guid) WHERE external_guid IS NOT NULL;
CREATE INDEX notes_deck_idx ON notes (deck_id);

CREATE TABLE cards (
  id              TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL,
  note_id         TEXT NOT NULL REFERENCES notes (id),
  template_ord    INTEGER NOT NULL,
  deck_id         TEXT NOT NULL REFERENCES decks (id),
  state           INTEGER NOT NULL DEFAULT 0 CHECK (state BETWEEN 0 AND 3),
  due_at          INTEGER NOT NULL,
  last_review_at  INTEGER,
  stability       REAL NOT NULL DEFAULT 0,
  stability_fast  REAL NOT NULL DEFAULT 0,
  difficulty      REAL NOT NULL DEFAULT 0,
  scheduled_days  REAL NOT NULL DEFAULT 0,
  learning_step   INTEGER NOT NULL DEFAULT 0,
  reps            INTEGER NOT NULL DEFAULT 0,
  lapses          INTEGER NOT NULL DEFAULT 0,
  suspended       INTEGER NOT NULL DEFAULT 0,
  fsrs_model      TEXT NOT NULL DEFAULT 'fsrs-7',
  ${SYNC_COLUMNS},
  UNIQUE (note_id, template_ord)
);
CREATE INDEX cards_due_idx ON cards (due_at) WHERE deleted_at IS NULL AND suspended = 0;
CREATE INDEX cards_deck_idx ON cards (deck_id);

CREATE TABLE review_logs (
  id              TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL,
  card_id         TEXT NOT NULL REFERENCES cards (id),
  rating          INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 4),
  state           INTEGER NOT NULL,
  due_at          INTEGER NOT NULL,
  last_review_at  INTEGER,
  stability       REAL NOT NULL,
  stability_fast  REAL NOT NULL DEFAULT 0,
  difficulty      REAL NOT NULL,
  scheduled_days  REAL NOT NULL,
  learning_step   INTEGER NOT NULL DEFAULT 0,
  reviewed_at     INTEGER NOT NULL,
  duration_ms     INTEGER,
  is_test         INTEGER NOT NULL DEFAULT 0,
  created_at      INTEGER NOT NULL
);
CREATE INDEX review_logs_card_idx ON review_logs (card_id, reviewed_at);

-- Warteschlange: Aenderungen, die noch nicht an Supabase gesendet wurden.
CREATE TABLE sync_outbox (
  seq         INTEGER PRIMARY KEY AUTOINCREMENT,
  table_name  TEXT NOT NULL,
  row_id      TEXT NOT NULL,
  op          TEXT NOT NULL CHECK (op IN ('upsert', 'insert')),
  created_at  INTEGER NOT NULL,
  attempts    INTEGER NOT NULL DEFAULT 0,
  last_error  TEXT,
  failed      INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX sync_outbox_pending_idx ON sync_outbox (failed, seq);

-- Stand des letzten Abgleichs je Tabelle (Server-Zeit als ISO-Text, wie von Supabase geliefert).
CREATE TABLE sync_state (
  table_name      TEXT PRIMARY KEY NOT NULL,
  last_pulled_at  TEXT
);

-- Lokale Einstellungen ohne Abgleich, z. B. organization_id (damit offline geschrieben werden kann).
CREATE TABLE local_meta (
  key   TEXT PRIMARY KEY NOT NULL,
  value TEXT
);

${systemNoteTypeSql(1)}
`;

// Migration 2 (03.12.2026): eingebauter Notiztyp "Fachkarte"
const MIGRATION_2 = systemNoteTypeSql(2);

// Migration 3 (03.12.2026): Lektionen; Notizen koennen zu einer Lektion gehoeren.
// Karten einer Notiz mit Lektion kommen erst nach "gelesen" (read_at) in den Lernstapel (study/lesson-lock.ts).
const MIGRATION_3 = `
CREATE TABLE lessons (
  id              TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL,
  deck_id         TEXT NOT NULL REFERENCES decks (id),
  code            TEXT NOT NULL,
  track           TEXT NOT NULL CHECK (track IN ('process', 'technical')),
  level           INTEGER NOT NULL CHECK (level BETWEEN 1 AND 3),
  title           TEXT NOT NULL,
  body            TEXT NOT NULL DEFAULT '',
  sources         TEXT,
  position        INTEGER NOT NULL DEFAULT 0,
  read_at         INTEGER,
  ${SYNC_COLUMNS}
);
CREATE INDEX lessons_deck_idx ON lessons (deck_id);

ALTER TABLE notes ADD COLUMN lesson_id TEXT REFERENCES lessons (id);
CREATE INDEX notes_lesson_idx ON notes (lesson_id) WHERE lesson_id IS NOT NULL;
`;

// Migration 4 (03.12.2026): dritte Spur "daily" (Tageslektionen). SQLite kann eine CHECK-Bedingung nicht
// aendern, daher wird die Tabelle neu angelegt (Verfahren laut SQLite-Doku "ALTER TABLE", 12 Schritte):
// neue Tabelle, Daten kopieren, alte loeschen, neue umbenennen. Das geht nur mit ausgeschalteten
// Fremdschluesseln - der Lauf steht deshalb in MIGRATIONS_WITHOUT_FOREIGN_KEYS (db/transactions.ts schaltet
// sie vorher aus, prueft am Ende mit foreign_key_check und schaltet sie wieder ein).
// notes.lesson_id verweist ueber den Namen "lessons" und zeigt danach auf die neue Tabelle.
const MIGRATION_4 = `
CREATE TABLE lessons_new (
  id              TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL,
  deck_id         TEXT NOT NULL REFERENCES decks (id),
  code            TEXT NOT NULL,
  track           TEXT NOT NULL CHECK (track IN ('process', 'technical', 'daily')),
  level           INTEGER NOT NULL CHECK (level BETWEEN 1 AND 3),
  title           TEXT NOT NULL,
  body            TEXT NOT NULL DEFAULT '',
  sources         TEXT,
  position        INTEGER NOT NULL DEFAULT 0,
  read_at         INTEGER,
  ${SYNC_COLUMNS}
);
INSERT INTO lessons_new (id, organization_id, deck_id, code, track, level, title, body, sources, position,
                         read_at, created_at, updated_at, deleted_at)
  SELECT id, organization_id, deck_id, code, track, level, title, body, sources, position,
         read_at, created_at, updated_at, deleted_at FROM lessons;
DROP TABLE lessons;
ALTER TABLE lessons_new RENAME TO lessons;
CREATE INDEX lessons_deck_idx ON lessons (deck_id);
`;

// Migration 5 (04.12.2026): subject of a top-level area (study mode on the start page, docs/lernen/25-lernmodus.md).
const MIGRATION_5 = `
ALTER TABLE decks ADD COLUMN subject TEXT;
`;

// Migration 6 (08.12.2026): library levels (docs/Karteikarten-Wissen.md section 4a, building block 1).
// decks.tier: fixed level of a deck; null until the existing decks are sorted in (building block 2).
// decks.on_desk: book lies on the desk (start page); decks.is_open: chapter/section open for new cards.
// deck_configs holds the book settings: order of new cards, level filter, cards only after reading.
// A lesson hangs on a section deck (lessons.deck_id); decks.subject (migration 5) is superseded by the
// shelf/book levels and is removed in building block 2.
const MIGRATION_6 = `
ALTER TABLE decks ADD COLUMN tier TEXT CHECK (tier IN ('department', 'shelf', 'book', 'chapter', 'section'));
ALTER TABLE decks ADD COLUMN on_desk INTEGER NOT NULL DEFAULT 0 CHECK (on_desk IN (0, 1));
ALTER TABLE decks ADD COLUMN is_open INTEGER NOT NULL DEFAULT 1 CHECK (is_open IN (0, 1));
CREATE INDEX decks_desk_idx ON decks (on_desk) WHERE on_desk = 1;

ALTER TABLE deck_configs ADD COLUMN new_card_order TEXT NOT NULL DEFAULT 'sequential'
  CHECK (new_card_order IN ('sequential', 'mixed'));
ALTER TABLE deck_configs ADD COLUMN level_filter TEXT;
ALTER TABLE deck_configs ADD COLUMN require_reading INTEGER NOT NULL DEFAULT 1 CHECK (require_reading IN (0, 1));
`;

// Migration 7 (08.12.2026): library building block 2. The server migration 20261208100000_library_move.sql
// sorts decks, lessons, notes and cards into the fixed levels; this device pulls these tables again.
// Local lessons are removed first (notes.lesson_id comes back with the notes), otherwise the unique index
// (one lesson per section deck) would fail on the old data. Pending changes of these tables are dropped:
// they still point to the old decks and would undo the move ("newer wins"). Rollout: sync all devices first.
const MIGRATION_7 = `
UPDATE notes SET lesson_id = NULL WHERE lesson_id IS NOT NULL;
DELETE FROM lessons;
DELETE FROM sync_outbox WHERE table_name IN ('decks', 'lessons', 'notes', 'cards');
DELETE FROM sync_state WHERE table_name IN ('decks', 'lessons', 'notes', 'cards');
ALTER TABLE decks DROP COLUMN subject;
CREATE UNIQUE INDEX lessons_deck_unique_idx ON lessons (deck_id) WHERE deleted_at IS NULL;
`;

// Migration 8 (10.12.2026): source of an answer in review_logs. null = learning (and older entries),
// 'test' = test mode, 'game:<id>' = game (study/games/game.ts). Server migration 20261210090000_review_source.sql.
const MIGRATION_8 = `
ALTER TABLE review_logs ADD COLUMN source TEXT;
CREATE INDEX review_logs_source_idx ON review_logs (source, card_id) WHERE source IS NOT NULL;
`;

// Migration 9 (10.12.2026): note type "vocabulary" gets structured fields (article, word class, plural, forms,
// government, up to 3 senses; study/vocabulary-fields.ts), new templates, field "meaning" becomes
// "Bedeutung (alt)". Same note type id: cards and learning state stay. Server migration
// 20261210100000_vocabulary_fields.sql.
const MIGRATION_9 = systemNoteTypeSql(9);

// Migration 10 (10.12.2026): vocabulary fields style (Stil), synonyms, mnemonic (Merkhilfe). Templates stay;
// the vocabulary card shows them. Server migration 20261210110000_vocabulary_extra_fields.sql.
const MIGRATION_10 = systemNoteTypeSql(10);

// Migration 11 (17.12.2026): index for "learned today" queries without a card (study/queue.ts, data/statistics.ts,
// data/stats.ts filter on reviewed_at only). Device only, the server does not need it for sync.
const MIGRATION_11 = `
CREATE INDEX IF NOT EXISTS review_logs_reviewed_idx ON review_logs (reviewed_at);
`;

// Migration 12 (17.12.2026): start of a pause (improvement 18). Set when a book/chapter/section is paused, cleared
// when it is resumed; the desk counts "x overdue since the pause" from it. Server migration
// 20261217090000_deck_paused_at.sql.
const MIGRATION_12 = `
ALTER TABLE decks ADD COLUMN paused_at INTEGER;
`;

// Migration 13 (17.12.2026): vocabulary template "Artikel" (improvement 14). Cards are created by the app only for
// fitting nouns (data/article-cards.ts), also for existing notes. Server migration
// 20261217100000_vocabulary_article_template.sql.
const MIGRATION_13 = systemNoteTypeSql(13);

// Migration 14 (17.12.2026): learning settings synced between devices (improvements 44 and 30), one row per
// organization (id = organization_id; data/study-settings.ts). Server migration 20261217110000_study_settings.sql.
const MIGRATION_14 = `
CREATE TABLE study_settings (
  id              TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL,
  desk_order      TEXT NOT NULL DEFAULT 'sequential' CHECK (desk_order IN ('sequential', 'alternate')),
  new_total_limit INTEGER NOT NULL DEFAULT 0,
  catch_up_until  INTEGER,
  ${SYNC_COLUMNS}
);
`;

// Migration 15 (17.12.2026): card shelf (like Anki "suspend"). A shelved card has suspended = 1 and a bin 1-3;
// shelf_seen_at orders the bin. Server migration 20261217120000_card_shelf.sql.
const MIGRATION_15 = `
ALTER TABLE cards ADD COLUMN shelf_bin INTEGER CHECK (shelf_bin BETWEEN 1 AND 3);
ALTER TABLE cards ADD COLUMN shelf_seen_at INTEGER;
`;

/** Migrationen in Reihenfolge; Index + 1 = Versionsnummer in PRAGMA user_version. */
export const LOCAL_DB_MIGRATIONS: readonly string[] = [
  MIGRATION_1,
  MIGRATION_2,
  MIGRATION_3,
  MIGRATION_4,
  MIGRATION_5,
  MIGRATION_6,
  MIGRATION_7,
  MIGRATION_8,
  MIGRATION_9,
  MIGRATION_10,
  MIGRATION_11,
  MIGRATION_12,
  MIGRATION_13,
  MIGRATION_14,
  MIGRATION_15,
];

/** Versionsnummern der Migrationen, die mit ausgeschalteten Fremdschluesseln laufen (Tabelle neu anlegen). */
export const MIGRATIONS_WITHOUT_FOREIGN_KEYS: ReadonlySet<number> = new Set([4]);

/** Tabellen, die mit Supabase abgeglichen werden - in der Reihenfolge, in der gesendet wird (Fremdschluessel). */
export const SYNCED_TABLES = [
  'deck_configs',
  'decks',
  'note_types',
  'note_type_fields',
  'card_templates',
  'lessons',
  'notes',
  'cards',
  'review_logs',
  'study_settings',
] as const;

export type SyncedTable = (typeof SYNCED_TABLES)[number];
