/// <reference types="node" />
// Karten vom PC in die Cloud senden: liest Lektionsdateien (Format docs/fachkarten-prompt.md), legt fehlende
// Bereiche an, legt die Lektion (mit Lektionstext) an oder aktualisiert sie, ueberspringt Karten, die es schon
// gibt, und schreibt den Rest als Fachkarten in Supabase (Notizen mit lesson_id).
// Das Handy holt alles beim naechsten Abgleich. Erklaerung: docs/lernen/20-karten-senden.md, 21-lektionen.md
// Bilder (![Text](bilder/x.png)) laedt es vorher in den privaten Bucket lesson-images und schreibt das Ziel
// auf storage:lesson-images/... um (docs/lernen/24-quiz-bilder-filter.md).
//
// Aufruf (im Ordner frontend):
//   npm run cards:send                       alle .md aus ../lektionen, danach nach ../lektionen/gesendet
//   npm run cards:send -- datei.md ...       nur diese Dateien (werden nicht verschoben)
//   Optionen: --env .env.local (Ziel, Standard .env.cloud)  --dry-run (nur zeigen)  --yes (nicht fragen)
//             --logout (gespeicherte Anmeldung loeschen)
//             --inbox wortschatz (Eingang ../wortschatz statt ../lektionen; npm run words:send)
// Vokabeldateien (art: vokabel) werden Vokabel-Notizen mit Niveau und Sprache, nur Karte Wort vorne.
//
// Anmeldung: normales Konto (E-Mail + Passwort einmal im Terminal). Gespeichert wird nur die Sitzung
// (Token) unter ~/.karteikarten/, nie das Passwort. Es gelten dieselben Datenbankregeln wie in der App.

import type { SupabaseClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import path from 'node:path';

import { SYSTEM_NOTE_TYPE_IDS } from '../src/features/flashcards/db/system-note-types';
import {
  dedupeKeyOf,
  parseLessonFile,
  planSend,
  subtreeIds,
  vocabularyKey,
  type ExistingDeck,
  type ExistingLesson,
  type LessonFile,
  type SendPlan,
} from '../src/features/flashcards/send/lesson-file';
import { applyImageSources } from '../src/features/flashcards/send/lesson-image-plan';
import { imageObjectPath, LESSON_IMAGE_BUCKET, storageSrc } from '../src/features/flashcards/study/lesson-images';
import { ask, connect, readEnv, sessionStorage } from './cloud-client';
import { INBOX_DIR, lessonFiles } from './lesson-files';
import { checkLocalImages, type LocalImage } from './lesson-images-node';

const BATCH = 100;

// ---------------------------------------------------------------------------
// Eingaben
// ---------------------------------------------------------------------------

type Options = {
  files: string[];
  envFile: string;
  /** Inbox folder next to lektionen/ (e.g. wortschatz), null = lektionen */
  inbox: string | null;
  dryRun: boolean;
  yes: boolean;
  logout: boolean;
};

function parseArgs(argv: string[]): Options {
  const options: Options = {
    files: [],
    envFile: '.env.cloud',
    inbox: null,
    dryRun: false,
    yes: false,
    logout: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--env') options.envFile = argv[++i] ?? options.envFile;
    else if (arg === '--inbox') options.inbox = argv[++i] ?? null;
    else if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--yes') options.yes = true;
    else if (arg === '--logout') options.logout = true;
    else options.files.push(arg);
  }
  return options;
}

// ---------------------------------------------------------------------------
// Server lesen und schreiben
// ---------------------------------------------------------------------------

async function loadDecks(client: SupabaseClient, organizationId: string): Promise<ExistingDeck[]> {
  const result: ExistingDeck[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await client
      .from('decks')
      .select('id, parent_id, name, tier')
      .eq('organization_id', organizationId)
      .is('deleted_at', null)
      .order('id')
      .range(from, from + 999);
    if (error) throw new Error(`Bereiche lesen: ${error.message}`);
    result.push(...(data as ExistingDeck[]));
    if (data.length < 1000) return result;
  }
}

/** Vorhandene Lektionen (fuer "gleiche Nummer im Bereich -> aktualisieren"). */
async function loadLessons(client: SupabaseClient, organizationId: string): Promise<ExistingLesson[]> {
  const result: ExistingLesson[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await client
      .from('lessons')
      .select('id, deck_id, code')
      .eq('organization_id', organizationId)
      .is('deleted_at', null)
      .order('id')
      .range(from, from + 999);
    if (error) {
      throw new Error(
        `Lektionen lesen: ${error.message}. Fehlt die Migration 20261203120000_lessons.sql auf dem Server?`,
      );
    }
    result.push(...(data as ExistingLesson[]));
    if (data.length < 1000) return result;
  }
}

/** Welche dieser Vergleichsschluessel gibt es schon (Notizen ohne Sprache, nicht geloescht)? */
async function loadExistingKeys(client: SupabaseClient, organizationId: string, keys: string[]): Promise<Set<string>> {
  const found = new Set<string>();
  // kleine Pakete: die Schluessel stehen in der Adresse der Anfrage
  for (let i = 0; i < keys.length; i += 20) {
    const { data, error } = await client
      .from('notes')
      .select('dedupe_key')
      .eq('organization_id', organizationId)
      .is('lang', null)
      .is('deleted_at', null)
      .in('dedupe_key', keys.slice(i, i + 20));
    if (error) throw new Error(`Vorhandene Karten lesen: ${error.message}`);
    for (const row of data as { dedupe_key: string }[]) found.add(row.dedupe_key);
  }
  return found;
}

// Book of the old Anki deck: its words are rewritten as new vocabulary cards, so it does not count as duplicate
const OLD_ANKI_BOOK = 'anki-altbestand';

/**
 * Which vocabulary keys exist already (notes with this language, not deleted, outside "Anki-Altbestand")?
 * Result as vocabularyKey ("de|bank").
 */
async function loadVocabularyKeys(
  client: SupabaseClient,
  organizationId: string,
  keysByLang: Map<string, string[]>,
  decks: ExistingDeck[],
): Promise<Set<string>> {
  const oldBook = decks.filter((deck) => deck.name.trim().toLowerCase() === OLD_ANKI_BOOK).map((deck) => deck.id);
  const excluded = subtreeIds(decks, oldBook);
  const found = new Set<string>();
  for (const [lang, keys] of keysByLang) {
    for (let i = 0; i < keys.length; i += 20) {
      const { data, error } = await client
        .from('notes')
        .select('dedupe_key, deck_id')
        .eq('organization_id', organizationId)
        .eq('lang', lang)
        .is('deleted_at', null)
        .in('dedupe_key', keys.slice(i, i + 20));
      if (error) throw new Error(`Vorhandene Vokabeln lesen: ${error.message}`);
      for (const row of data as { dedupe_key: string; deck_id: string }[]) {
        if (!excluded.has(row.deck_id)) found.add(vocabularyKey(lang, row.dedupe_key));
      }
    }
  }
  return found;
}

async function insertAll(client: SupabaseClient, table: string, rows: Record<string, unknown>[]): Promise<void> {
  for (let i = 0; i < rows.length; i += BATCH) {
    const { error } = await client.from(table).insert(rows.slice(i, i + BATCH));
    if (error) {
      // Tageslektion (Spur daily) auf einem Server ohne die Migration dazu
      const hint = error.message.includes('lessons_track_check')
        ? ' Fehlt die Migration 20261203150000_lessons_daily_track.sql auf dem Server?'
        : '';
      throw new Error(`${table} schreiben: ${error.message}.${hint}`);
    }
  }
}

/** Bilder hochladen (privater Bucket, Name = SHA-256); schon vorhandene Dateien bleiben unangetastet. */
async function uploadImages(client: SupabaseClient, organizationId: string, images: LocalImage[]): Promise<void> {
  const done = new Set<string>();
  for (const image of images) {
    const objectPath = imageObjectPath(organizationId, image.sha256, image.extension);
    if (done.has(objectPath)) continue;
    done.add(objectPath);
    const { error } = await client.storage
      .from(LESSON_IMAGE_BUCKET)
      .upload(objectPath, readFileSync(image.absolutePath), { contentType: image.contentType, upsert: false });
    if (error) {
      const status = String((error as { statusCode?: string | number }).statusCode ?? '');
      if (status === '409' || /already exists|duplicate/i.test(error.message)) continue;
      const hint = /bucket not found/i.test(error.message)
        ? ' Fehlt die Migration 20261203170000_lesson_images.sql auf dem Server?'
        : '';
      throw new Error(`Bild ${image.src} hochladen: ${error.message}.${hint}`);
    }
  }
}

async function send(client: SupabaseClient, organizationId: string, plan: SendPlan): Promise<void> {
  const now = new Date().toISOString();
  const stamp = { created_at: now, updated_at: now };
  // Reihenfolge wegen Fremdschluesseln: Bereiche (Eltern zuerst, so geplant) -> Lektionen -> Notizen -> Karten
  await insertAll(
    client,
    'decks',
    plan.newDecks.map((deck) => ({
      id: deck.id,
      organization_id: organizationId,
      parent_id: deck.parent_id,
      name: deck.name,
      kind: 'general',
      lang: null,
      tier: deck.tier,
      position: deck.position,
      ...stamp,
    })),
  );
  const lessonContent = (info: SendPlan['lessons'][number]['info']) => ({
    code: info.code,
    track: info.track,
    level: info.level,
    title: info.title,
    body: info.body,
    sources: info.sources,
    position: info.position,
  });
  await insertAll(
    client,
    'lessons',
    plan.lessons
      .filter((lesson) => lesson.isNew)
      .map((lesson) => ({
        id: lesson.id,
        organization_id: organizationId,
        deck_id: lesson.deckId,
        ...lessonContent(lesson.info),
        ...stamp,
      })),
  );
  // Vorhandene Lektion: nur den Inhalt ersetzen; read_at (gelesen) bleibt
  for (const lesson of plan.lessons.filter((entry) => !entry.isNew)) {
    const { error } = await client
      .from('lessons')
      .update({ ...lessonContent(lesson.info), updated_at: now })
      .eq('id', lesson.id);
    if (error) throw new Error(`Lektion ${lesson.info.code} aktualisieren: ${error.message}`);
  }
  await insertAll(
    client,
    'notes',
    plan.notes.map((note) => ({
      id: note.noteId,
      organization_id: organizationId,
      deck_id: note.deckId,
      ...(note.kind === 'vocabulary'
        ? {
            // only template 0 (word in front) gets a card, see below
            note_type_id: SYSTEM_NOTE_TYPE_IDS.vocabulary,
            fields: { word: note.card.question, meaning: note.card.answer, example: note.card.explanation },
            tags: note.card.tags,
            level: note.card.level,
            source: null,
          }
        : {
            note_type_id: SYSTEM_NOTE_TYPE_IDS.knowledge,
            fields: {
              question: note.card.question,
              answer: note.card.answer,
              explanation: note.card.explanation,
              source: note.card.source,
            },
            tags: [note.tag],
            source: note.card.source ? note.card.source.slice(0, 200) : null,
          }),
      lang: note.lang,
      dedupe_key: note.dedupeKey,
      lesson_id: note.lessonId,
      ...stamp,
    })),
  );
  await insertAll(
    client,
    'cards',
    plan.notes.map((note) => ({
      id: note.cardId,
      organization_id: organizationId,
      note_id: note.noteId,
      template_ord: 0,
      deck_id: note.deckId,
      ...stamp,
    })),
  );
}

// ---------------------------------------------------------------------------
// Ablauf
// ---------------------------------------------------------------------------

const preview = (text: string) => text.replace(/\s+/g, ' ').slice(0, 70);

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const env = readEnv(options.envFile);
  const storage = sessionStorage(env.url);

  if (options.logout) {
    rmSync(storage.file, { force: true });
    console.log('Abgemeldet.');
    return;
  }

  const inbox = options.inbox ? path.resolve(INBOX_DIR, '..', options.inbox) : INBOX_DIR;
  const sentDir = path.join(inbox, 'gesendet');
  const { files, fromInbox } = lessonFiles(options.files, inbox);
  if (files.length === 0) {
    console.log(`Keine Dateien${fromInbox ? ` in ${inbox}` : ''}.`);
    return;
  }

  // 1. Dateien lesen - bei Fehlern nichts senden
  const parsed = files.map((file) => {
    const lesson = parseLessonFile(readFileSync(file, 'utf8'));
    return { file, lesson, images: checkLocalImages(file, lesson) };
  });
  const broken = parsed.filter((entry) => entry.lesson.problems.length + entry.images.problems.length > 0);
  if (broken.length > 0) {
    for (const entry of broken) {
      console.log(`\n${path.basename(entry.file)}:`);
      for (const problem of [...entry.lesson.problems, ...entry.images.problems]) console.log(`  - ${problem}`);
    }
    throw new Error('Bitte die Dateien korrigieren. Es wurde nichts gesendet.');
  }

  // 2. Anmelden, Organisation, Notiztyp pruefen
  const { client, organizationId } = await connect(env, storage);
  const { data: noteType } = await client
    .from('note_types')
    .select('id')
    .eq('id', SYSTEM_NOTE_TYPE_IDS.knowledge)
    .maybeSingle();
  if (!noteType) throw new Error('Der Server kennt die Fachkarte noch nicht: zuerst die Migration uebertragen.');

  // Bilder: lokales Ziel -> storage:lesson-images/<organisation>/<sha256>.<typ> (vor dem Plan, damit
  // Vergleichsschluessel und gespeicherter Text das endgueltige Ziel enthalten)
  const images = parsed.flatMap((entry) => entry.images.images);
  const lessons: { file: string; lesson: LessonFile }[] = parsed.map((entry) => {
    const bySrc = new Map(entry.images.images.map((image) => [image.src, image] as const));
    return {
      file: entry.file,
      lesson: applyImageSources(entry.lesson, (src) => {
        const image = bySrc.get(src);
        return image ? storageSrc(imageObjectPath(organizationId, image.sha256, image.extension)) : null;
      }),
    };
  });

  // 3. Plan
  const knowledgeQuestions = lessons
    .filter((entry) => entry.lesson.lang === null)
    .flatMap((entry) => entry.lesson.cards.map((card) => card.question));
  const existingKeys = await loadExistingKeys(client, organizationId, [
    ...new Set(knowledgeQuestions.map((question) => dedupeKeyOf(question))),
  ]);
  const keysByLang = new Map<string, string[]>();
  for (const { lesson } of lessons) {
    if (lesson.lang === null) continue;
    const keys = keysByLang.get(lesson.lang) ?? [];
    for (const card of lesson.cards) keys.push(dedupeKeyOf(card.question, lesson.lang));
    keysByLang.set(lesson.lang, [...new Set(keys)]);
  }
  const decks = await loadDecks(client, organizationId);
  const plan = planSend(
    lessons.map((entry) => entry.lesson),
    decks,
    existingKeys,
    randomUUID,
    await loadLessons(client, organizationId),
    await loadVocabularyKeys(client, organizationId, keysByLang, decks),
  );

  console.log(`\nZiel: ${env.url}`);
  for (const entry of lessons) {
    const count = plan.notes.filter((note) => entry.lesson.cards.includes(note.card)).length;
    console.log(`${path.basename(entry.file)} - ${entry.lesson.lesson}: ${count} von ${entry.lesson.cards.length} neu`);
  }
  if (images.length > 0) {
    console.log('Bilder (werden hochgeladen, wenn es sie noch nicht gibt):');
    for (const image of images) console.log(`  + ${image.src} (${Math.ceil(image.bytes / 1024)} KB)`);
  }
  if (plan.lessons.length > 0) {
    console.log('Lektionen:');
    for (const lesson of plan.lessons) {
      const what = lesson.isNew ? 'neu' : 'wird aktualisiert (gelesen-Status bleibt)';
      const level = lesson.info.track === 'daily' ? 'Tageslektion' : `Stufe ${lesson.info.level}`;
      console.log(`  ${lesson.isNew ? '+' : '~'} ${lesson.info.code} ${lesson.info.title} (${level}): ${what}`);
    }
  }
  if (plan.newDecks.length > 0) {
    console.log('Neue Bereiche:');
    for (const deck of plan.newDecks) console.log(`  + ${deck.path.join(' > ')}`);
  }
  if (plan.skipped.length > 0) {
    console.log('Uebersprungen (gleiche Frage gibt es schon):');
    for (const skipped of plan.skipped) {
      const where = skipped.reason === 'exists' ? 'in der App' : 'doppelt in den Dateien';
      console.log(`  - ${preview(skipped.card.question)} (${where})`);
    }
  }
  const summary = `${plan.lessons.length} Lektion(en) und ${plan.notes.length} Karten`;
  if (plan.notes.length === 0 && plan.lessons.length === 0) {
    console.log('\nNichts Neues zu senden.');
  } else {
    if (options.dryRun) {
      console.log(`\nProbelauf: ${summary} wuerden gesendet. Nichts geschrieben.`);
      return;
    }
    const answer = options.yes ? 'j' : await ask(`\n${summary} senden? (j/n) `);
    if (answer.toLowerCase() !== 'j') {
      console.log('Abgebrochen. Nichts gesendet.');
      return;
    }
    await uploadImages(client, organizationId, images);
    await send(client, organizationId, plan);
    console.log(`Gesendet: ${summary}. Das Handy holt sie beim naechsten Oeffnen der App.`);
  }

  // 4. Erledigte Dateien aus dem Eingang verschieben
  if (fromInbox) {
    mkdirSync(sentDir, { recursive: true });
    for (const entry of lessons) renameSync(entry.file, path.join(sentDir, path.basename(entry.file)));
    console.log(`Dateien verschoben nach ${sentDir}`);
  }
}

main().catch((error: unknown) => {
  console.error(`\nFehler: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
