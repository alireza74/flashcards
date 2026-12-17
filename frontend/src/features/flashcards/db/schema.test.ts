/**
 * @jest-environment node
 */
// Prueft die SQL-Migrationen der lokalen Datenbank mit dem in Node eingebauten SQLite (node:sqlite).
// Auf dem Handy laeuft dasselbe SQL ueber expo-sqlite.
import { createNodeLocalDb } from '../test-helpers/node-local-db';
import { LOCAL_DB_MIGRATIONS, SYNCED_TABLES } from './schema';
import { migrate } from './transactions';
import { SYSTEM_NOTE_TYPE_IDS, SYSTEM_NOTE_TYPES } from './system-note-types';

// Die App kennt keine Node-Typen (tsconfig "types": ["jest"]); daher nur die hier benoetigte Schnittstelle.
type Row = Record<string, unknown>;
type Statement = {
  all(...params: unknown[]): Row[];
  get(...params: unknown[]): Row | undefined;
};
type SqliteDb = { exec(sql: string): void; prepare(sql: string): Statement };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (path: string) => SqliteDb;
};

function freshDb(): SqliteDb {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON;');
  for (const sql of LOCAL_DB_MIGRATIONS) db.exec(sql);
  return db;
}

describe('lokales Datenbankschema', () => {
  it('legt alle abgeglichenen Tabellen und die Sync-Tabellen an', () => {
    const db = freshDb();
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
      .all()
      .map((row) => (row as { name: string }).name);
    for (const table of [...SYNCED_TABLES, 'sync_outbox', 'sync_state']) {
      expect(tables).toContain(table);
    }
  });

  it('enthaelt die eingebauten Notiztypen mit Feldern und Vorlagen', () => {
    const db = freshDb();
    const keys = db
      .prepare('SELECT key FROM note_types WHERE organization_id IS NULL ORDER BY key')
      .all()
      .map((row) => (row as { key: string }).key);
    expect(keys).toEqual(['basic', 'basic_reverse', 'knowledge', 'vocabulary']);

    const templates = db
      .prepare('SELECT count(*) AS n FROM card_templates WHERE note_type_id = ?')
      .get(SYSTEM_NOTE_TYPE_IDS.vocabulary) as { n: number };
    expect(templates.n).toBe(3); // Wort -> Bedeutung, Bedeutung -> Wort, Artikel (migration 13)
  });

  it('prueft Fremdschluessel (Notiz ohne Deck wird abgelehnt)', () => {
    const db = freshDb();
    expect(() =>
      db.exec(`INSERT INTO notes (id, organization_id, note_type_id, deck_id, created_at, updated_at)
               VALUES ('n1', 'o1', '${SYSTEM_NOTE_TYPE_IDS.basic}', 'gibt-es-nicht', 0, 0)`),
    ).toThrow(/FOREIGN KEY/);
  });

  it('nimmt eine Vokabel mit Karte und Lernantwort auf', () => {
    const db = freshDb();
    db.exec(`
      INSERT INTO decks (id, organization_id, name, kind, lang, created_at, updated_at)
        VALUES ('d1', 'o1', 'Vokabeln', 'vocabulary', 'en', 1, 1);
      INSERT INTO notes (id, organization_id, note_type_id, deck_id, fields, level, lang, dedupe_key, created_at, updated_at)
        VALUES ('n1', 'o1', '${SYSTEM_NOTE_TYPE_IDS.vocabulary}', 'd1', '{"word":"house","meaning":"Haus"}',
                'B1', 'en', 'house', 1, 1);
      INSERT INTO cards (id, organization_id, note_id, template_ord, deck_id, due_at, created_at, updated_at)
        VALUES ('c1', 'o1', 'n1', 0, 'd1', 1, 1, 1);
      INSERT INTO review_logs (id, organization_id, card_id, rating, state, due_at, stability, difficulty,
                               scheduled_days, reviewed_at, created_at)
        VALUES ('r1', 'o1', 'c1', 3, 0, 1, 0, 0, 0, 2, 2);
    `);
    const row = db.prepare("SELECT json_extract(fields, '$.word') AS word FROM notes WHERE id = 'n1'").get() as {
      word: string;
    };
    expect(row.word).toBe('house');
  });

  it('lehnt ungueltiges Niveau ab', () => {
    const db = freshDb();
    db.exec("INSERT INTO decks (id, organization_id, name, created_at, updated_at) VALUES ('d1', 'o1', 'x', 1, 1)");
    expect(() =>
      db.exec(`INSERT INTO notes (id, organization_id, note_type_id, deck_id, level, created_at, updated_at)
               VALUES ('n1', 'o1', '${SYSTEM_NOTE_TYPE_IDS.basic}', 'd1', 'D9', 1, 1)`),
    ).toThrow(/CHECK/);
  });

  it('Migration 4: Lektion und Verweis der Notiz bleiben erhalten, Spur daily ist erlaubt', async () => {
    // Stand vor Migration 4 aufbauen, mit Lektion und Notiz, die auf sie zeigt
    const db = createNodeLocalDb();
    for (const sql of LOCAL_DB_MIGRATIONS.slice(0, 3)) db.raw.exec(sql);
    db.raw.exec(`
      PRAGMA user_version = 3;
      INSERT INTO decks (id, organization_id, name, created_at, updated_at) VALUES ('d1', 'o1', 'TM', 1, 1);
      INSERT INTO lessons (id, organization_id, deck_id, code, track, level, title, body, position, read_at,
                           created_at, updated_at)
        VALUES ('l1', 'o1', 'd1', 'P001', 'process', 1, 'Einordnung', 'Text', 1, 5, 1, 2);
      INSERT INTO notes (id, organization_id, note_type_id, deck_id, lesson_id, created_at, updated_at)
        VALUES ('n1', 'o1', '${SYSTEM_NOTE_TYPE_IDS.knowledge}', 'd1', 'l1', 1, 1);
    `);

    await migrate(db, 4);

    expect(db.raw.prepare('PRAGMA user_version').get()).toEqual({ user_version: 4 });
    expect(db.raw.prepare('PRAGMA foreign_keys').get()).toEqual({ foreign_keys: 1 });
    expect(db.raw.prepare("SELECT code, read_at, body FROM lessons WHERE id = 'l1'").get()).toEqual({
      code: 'P001',
      read_at: 5,
      body: 'Text',
    });
    db.raw.exec(`INSERT INTO lessons (id, organization_id, deck_id, code, track, level, title, position,
                                      created_at, updated_at)
                 VALUES ('l2', 'o1', 'd1', 'D20261203', 'daily', 1, 'Heute', 20261203, 1, 1)`);
    expect(() =>
      db.raw.exec(`INSERT INTO lessons (id, organization_id, deck_id, code, track, level, title, created_at, updated_at)
                   VALUES ('l3', 'o1', 'd1', 'X1', 'other', 1, 'x', 1, 1)`),
    ).toThrow(/CHECK/);
    // Der Verweis notes.lesson_id zeigt auf die neue Tabelle und wird weiter geprueft
    expect(() => db.raw.exec("UPDATE notes SET lesson_id = 'gibt-es-nicht' WHERE id = 'n1'")).toThrow(/FOREIGN KEY/);
    expect(db.raw.prepare('SELECT count(*) AS n FROM sqlite_master WHERE name = ?').get('lessons_deck_idx')).toEqual({
      n: 1,
    });
  });

  it('Migration 7: Lektionen und Abgleichsstand der umgezogenen Tabellen zuruecksetzen, subject weg', async () => {
    const db = createNodeLocalDb();
    for (const sql of LOCAL_DB_MIGRATIONS.slice(0, 6)) db.raw.exec(sql);
    db.raw.exec(`
      PRAGMA user_version = 6;
      INSERT INTO decks (id, organization_id, name, subject, created_at, updated_at) VALUES ('d1', 'o1', 'TM', 'SAP', 1, 1);
      INSERT INTO lessons (id, organization_id, deck_id, code, track, level, title, created_at, updated_at)
        VALUES ('l1', 'o1', 'd1', 'P001', 'process', 1, 'a', 1, 1), ('l2', 'o1', 'd1', 'P002', 'process', 1, 'b', 1, 1);
      INSERT INTO notes (id, organization_id, note_type_id, deck_id, lesson_id, created_at, updated_at)
        VALUES ('n1', 'o1', '${SYSTEM_NOTE_TYPE_IDS.knowledge}', 'd1', 'l1', 1, 1);
      INSERT INTO sync_state (table_name, last_pulled_at) VALUES ('decks', 'x'), ('lessons', 'x'), ('note_types', 'x');
      INSERT INTO sync_outbox (table_name, row_id, op, created_at) VALUES ('notes', 'n1', 'upsert', 1),
        ('deck_configs', 'c1', 'upsert', 1);
    `);

    await migrate(db, 7);

    expect(db.raw.prepare('PRAGMA user_version').get()).toEqual({ user_version: 7 });
    expect(db.raw.prepare('SELECT count(*) AS n FROM lessons').get()).toEqual({ n: 0 });
    expect(db.raw.prepare("SELECT lesson_id FROM notes WHERE id = 'n1'").get()).toEqual({ lesson_id: null });
    expect(db.raw.prepare('SELECT table_name FROM sync_state').all()).toEqual([{ table_name: 'note_types' }]);
    expect(db.raw.prepare('SELECT table_name FROM sync_outbox').all()).toEqual([{ table_name: 'deck_configs' }]);
    expect(() => db.raw.exec("UPDATE decks SET subject = 'x'")).toThrow(/subject/);
    // one lesson per section deck; deleted lessons do not count
    const lesson = (id: string, deletedAt: string) =>
      `INSERT INTO lessons (id, organization_id, deck_id, code, track, level, title, created_at, updated_at, deleted_at)
       VALUES ('${id}', 'o1', 'd1', '${id}', 'process', 1, 't', 1, 1, ${deletedAt})`;
    db.raw.exec(lesson('l3', 'NULL'));
    db.raw.exec(lesson('l4', '5'));
    expect(() => db.raw.exec(lesson('l5', 'NULL'))).toThrow(/UNIQUE/);
  });

  it('Migration 6: Bibliotheksebenen mit Standardwerten, ungueltige Ebene wird abgelehnt', () => {
    const db = freshDb();
    db.exec(`INSERT INTO deck_configs (id, organization_id, name, created_at, updated_at) VALUES ('c1', 'o1', 'Buch', 0, 0);
             INSERT INTO decks (id, organization_id, name, config_id, created_at, updated_at)
             VALUES ('d1', 'o1', 'Altbestand', 'c1', 0, 0)`);
    expect(db.prepare("SELECT tier, on_desk, is_open FROM decks WHERE id = 'd1'").get()).toEqual({
      tier: null,
      on_desk: 0,
      is_open: 1,
    });
    expect(
      db.prepare("SELECT new_card_order, level_filter, require_reading FROM deck_configs WHERE id = 'c1'").get(),
    ).toEqual({ new_card_order: 'sequential', level_filter: null, require_reading: 1 });
    expect(() => db.exec("UPDATE decks SET tier = 'floor' WHERE id = 'd1'")).toThrow();
    expect(() => db.exec("UPDATE deck_configs SET new_card_order = 'random' WHERE id = 'c1'")).toThrow();
  });

  it('Migration 9: Vokabel bekommt eigene Felder, alte Felder und Karten bleiben', () => {
    const db = new DatabaseSync(':memory:');
    db.exec('PRAGMA foreign_keys = ON;');
    LOCAL_DB_MIGRATIONS.slice(0, 8).forEach((sql) => db.exec(sql));
    db.exec(`INSERT INTO decks (id, organization_id, name, kind, created_at, updated_at)
               VALUES ('d1', 'o1', 'Vokabeln', 'vocabulary', 0, 0);
             INSERT INTO notes (id, organization_id, note_type_id, deck_id, fields, created_at, updated_at)
               VALUES ('n1', 'o1', '${SYSTEM_NOTE_TYPE_IDS.vocabulary}', 'd1', '{"word":"die Bank","meaning":"- بانک"}', 1, 1);
             INSERT INTO cards (id, organization_id, note_id, template_ord, deck_id, due_at, reps, created_at, updated_at)
               VALUES ('c1', 'o1', 'n1', 0, 'd1', 5, 7, 1, 1);`);
    const before = db.prepare("SELECT front_template FROM card_templates WHERE id = '00000000-0000-4000-8000-000000000304'").get();
    expect(before).toEqual({ front_template: '{{word}}' });

    db.exec(LOCAL_DB_MIGRATIONS[8]);
    const fields = db
      .prepare('SELECT id, ord, field_key, name FROM note_type_fields WHERE note_type_id = ? ORDER BY ord')
      .all(SYSTEM_NOTE_TYPE_IDS.vocabulary);
    expect(fields.map((f) => f.field_key)).toEqual([
      'word', 'meaning', 'example', 'article', 'word_class', 'plural', 'forms', 'government',
      'sense1_note', 'sense1_translation', 'sense1_example', 'sense2_note', 'sense2_translation', 'sense2_example',
      'sense3_note', 'sense3_translation', 'sense3_example',
    ]);
    expect(fields[0]).toEqual({ id: '00000000-0000-4000-8000-000000000205', ord: 0, field_key: 'word', name: 'Wort' });
    expect(fields[1].name).toBe('Bedeutung (alt)');
    expect(fields[3].id).toBe('00000000-0000-4000-8000-000000000212');
    expect(fields[16].id).toBe('00000000-0000-4000-8000-000000000225');
    const front = db.prepare("SELECT front_template FROM card_templates WHERE id = '00000000-0000-4000-8000-000000000304'").get();
    expect(front).toEqual({ front_template: '{{article}} {{word}}\n{{government}}' });
    expect(db.prepare("SELECT reps, due_at FROM cards WHERE id = 'c1'").get()).toEqual({ reps: 7, due_at: 5 });

    // nochmal mit schon geholten Zeilen (Abgleich vor der Migration): kein Fehler
    expect(() => db.exec(LOCAL_DB_MIGRATIONS[8])).not.toThrow();
  });

  it('Migration 1 legt die Vokabel weiter im alten Stand an (ausgelieferte Migration unveraendert)', () => {
    const db = new DatabaseSync(':memory:');
    db.exec(LOCAL_DB_MIGRATIONS[0]);
    const count = db
      .prepare('SELECT count(*) AS n FROM note_type_fields WHERE note_type_id = ?')
      .get(SYSTEM_NOTE_TYPE_IDS.vocabulary) as { n: number };
    expect(count.n).toBe(3);
    expect(db.prepare("SELECT name FROM note_type_fields WHERE field_key = 'meaning'").get()).toEqual({ name: 'Bedeutung' });
  });

  it('Server-Migration 20261210100000 hat dieselben Felder und Vorlagen wie die App', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require('node:fs') as { readFileSync(path: string, encoding: string): string };
    const sql = fs.readFileSync(
      `${__dirname}/../../../../../backend/supabase/migrations/20261210100000_vocabulary_fields.sql`,
      'utf8',
    );
    const vocabulary = SYSTEM_NOTE_TYPES.find((type) => type.key === 'vocabulary')!;
    for (const field of vocabulary.fields.filter((f) => f.migration === 9)) {
      expect(sql).toContain(`('${field.id}', null, '${vocabulary.id}', ${String(field.ord).padStart(2)}, '${field.fieldKey}',`);
      expect(sql).toMatch(new RegExp(`'${field.fieldKey}',\\s*'${field.name}'\\)`));
    }
    // E'...' || E'...' der Vorlagen zusammensetzen
    const literal = (part: string) =>
      [...part.matchAll(/E'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\n/g, '\n')).join('');
    for (const template of vocabulary.templates.filter((t) => t.changed?.migration === 9)) {
      const start = sql.indexOf('update public.card_templates', sql.indexOf(`-- ${template.ord === 0 ? 'Vorwaerts' : 'Rueckwaerts'}`));
      const block = sql.slice(start, sql.indexOf(`where id = '${template.id}'`, start));
      const [front, back] = block.split('back_template');
      expect(literal(front)).toBe(template.front);
      expect(literal(back)).toBe(template.back);
    }
  });
  it('Migration 10 legt Stil, Synonyme, Merkhilfe an, gleich wie die Server-Migration 20261210110000', () => {
    const db = new DatabaseSync(':memory:');
    LOCAL_DB_MIGRATIONS.forEach((sql) => db.exec(sql));
    const rows = db
      .prepare('SELECT id, ord, field_key, name FROM note_type_fields WHERE note_type_id = ? AND ord >= 17 ORDER BY ord')
      .all(SYSTEM_NOTE_TYPE_IDS.vocabulary);
    expect(rows).toEqual([
      { id: '00000000-0000-4000-8000-000000000226', ord: 17, field_key: 'style', name: 'Stil' },
      { id: '00000000-0000-4000-8000-000000000227', ord: 18, field_key: 'synonyms', name: 'Synonyme' },
      { id: '00000000-0000-4000-8000-000000000228', ord: 19, field_key: 'mnemonic', name: 'Merkhilfe' },
    ]);
    expect(() => db.exec(LOCAL_DB_MIGRATIONS[9])).not.toThrow();

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require('node:fs') as { readFileSync(path: string, encoding: string): string };
    const sql = fs.readFileSync(
      `${__dirname}/../../../../../backend/supabase/migrations/20261210110000_vocabulary_extra_fields.sql`,
      'utf8',
    );
    const vocabulary = SYSTEM_NOTE_TYPES.find((type) => type.key === 'vocabulary')!;
    for (const field of vocabulary.fields.filter((f) => f.migration === 10)) {
      expect(sql).toMatch(
        new RegExp(`\\('${field.id}', null, '${vocabulary.id}', ${field.ord}, '${field.fieldKey}',\\s*'${field.name}'\\)`),
      );
    }
  });
});
