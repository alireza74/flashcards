/// <reference types="node" />
// Delete cards in the cloud whose question is in the given card files - only cards WITHOUT a lesson
// (e.g. old files sent without "nummer"). Marks notes and their cards as deleted (deleted_at), like deleting
// in the app; phone and browser drop them at the next sync. The review history stays.
// Explanation: docs/lernen/26-karten-loeschen.md
//
// Usage (in the frontend folder):
//   npm run cards:delete -- file.md ...      files are required (no default folder)
//   Options: --env .env.local (target, default .env.cloud)  --dry-run (only show)  --yes (do not ask)

import type { SupabaseClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { planDelete, questionKeys, type CloudNote } from '../src/features/flashcards/send/delete-plan';
import { parseLessonFile } from '../src/features/flashcards/send/lesson-file';
import { ask, connect, readEnv, sessionStorage } from './cloud-client';

type Options = { files: string[]; envFile: string; dryRun: boolean; yes: boolean };

function parseArgs(argv: string[]): Options {
  const options: Options = { files: [], envFile: '.env.cloud', dryRun: false, yes: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--env') options.envFile = argv[++i] ?? options.envFile;
    else if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--yes') options.yes = true;
    else options.files.push(path.resolve(process.cwd(), arg));
  }
  return options;
}

/** Notes with these comparison keys (without language, not deleted), with their lesson. */
async function loadNotes(client: SupabaseClient, organizationId: string, keys: string[]): Promise<CloudNote[]> {
  const notes: CloudNote[] = [];
  // small batches: the keys are part of the request address
  for (let i = 0; i < keys.length; i += 20) {
    const { data, error } = await client
      .from('notes')
      .select('id, dedupe_key, lesson_id')
      .eq('organization_id', organizationId)
      .is('lang', null)
      .is('deleted_at', null)
      .in('dedupe_key', keys.slice(i, i + 20));
    if (error) throw new Error(`Karten lesen: ${error.message}`);
    notes.push(...(data as CloudNote[]));
  }
  return notes;
}

/** Sets deleted_at on the cards of the notes, then on the notes (like deleteNote in the app). */
async function markDeleted(client: SupabaseClient, noteIds: string[]): Promise<number> {
  const now = new Date().toISOString();
  let cardCount = 0;
  for (let i = 0; i < noteIds.length; i += 20) {
    const ids = noteIds.slice(i, i + 20);
    const { data: cards, error: cardError } = await client
      .from('cards')
      .update({ deleted_at: now, updated_at: now })
      .in('note_id', ids)
      .is('deleted_at', null)
      .select('id');
    if (cardError) throw new Error(`Karten loeschen: ${cardError.message}`);
    cardCount += cards?.length ?? 0;
    const { error: noteError } = await client
      .from('notes')
      .update({ deleted_at: now, updated_at: now })
      .in('id', ids)
      .is('deleted_at', null);
    if (noteError) throw new Error(`Notizen loeschen: ${noteError.message}`);
  }
  return cardCount;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.files.length === 0) throw new Error('Bitte die Dateien nennen: npm run cards:delete -- datei.md ...');

  const parsed = options.files.map((file) => ({ file, lesson: parseLessonFile(readFileSync(file, 'utf8')) }));
  const broken = parsed.filter((entry) => entry.lesson.problems.length > 0);
  if (broken.length > 0) {
    for (const entry of broken) {
      console.log(`\n${path.basename(entry.file)}:`);
      for (const problem of entry.lesson.problems) console.log(`  - ${problem}`);
    }
    throw new Error('Bitte die Dateien korrigieren. Es wurde nichts geloescht.');
  }

  const env = readEnv(options.envFile);
  const { client, organizationId } = await connect(env, sessionStorage(env.url));
  const keys = questionKeys(parsed.map((entry) => entry.lesson));
  const plan = planDelete(keys, await loadNotes(client, organizationId, [...keys.keys()]));

  console.log(`\nZiel: ${env.url}`);
  console.log(`Fragen in den Dateien: ${keys.size}`);
  console.log(`Zu loeschen (ohne Lektion): ${plan.notes.length}`);
  for (const note of plan.notes) console.log(`  - ${keys.get(note.dedupe_key)}`);
  if (plan.inLesson.length > 0) {
    console.log(`Bleiben (gehoeren zu einer Lektion): ${plan.inLesson.length}`);
    for (const question of plan.inLesson) console.log(`  - ${question}`);
  }
  if (plan.notFound.length > 0) console.log(`Nicht in der Cloud (oder schon geloescht): ${plan.notFound.length}`);

  if (plan.notes.length === 0) {
    console.log('\nNichts zu loeschen.');
    return;
  }
  if (options.dryRun) {
    console.log('\nNur Anzeige (--dry-run): nichts geloescht.');
    return;
  }
  const answer = options.yes ? 'j' : await ask(`\n${plan.notes.length} Karten loeschen? (j/n) `);
  if (answer.toLowerCase() !== 'j') {
    console.log('Abgebrochen, nichts geloescht.');
    return;
  }
  const cardCount = await markDeleted(
    client,
    plan.notes.map((note) => note.id),
  );
  console.log(
    `Geloescht: ${plan.notes.length} Notizen, ${cardCount} Karten. Die App uebernimmt das beim naechsten Abgleich.`,
  );
}

main().catch((error: unknown) => {
  console.error(`\nFehler: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
