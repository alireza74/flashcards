/// <reference types="node" />
// Convert the vocabulary notes in the cloud from the old fields (word + meaning) to the structured fields
// (Baustein 4 "Vokabel aus Feldern"). Rules: src/features/flashcards/study/vocabulary-convert.ts,
// plan: src/features/flashcards/send/cloud-vocabulary-convert.ts. Explanation: docs/lernen/20-karten-senden.md
// Only notes of language "de" outside "Anki-Altbestand"; notes with new fields are skipped; meaning, example and
// dedupe_key stay. Phone and browser get the change at the next sync (updated_at = now).
// Before --write: sync phone and browser once, so that no local change is pending.
//
// Usage (in the frontend folder):
//   npm run words:convert                         dry run: numbers + list, changes nothing
//   npm run words:convert -- --write              convert (backup of the old fields first)
//   npm run words:convert -- --restore <file>     write the old fields of a backup back
//   Options: --env .env.local (target, default .env.cloud)  --yes (do not ask)
// List: ../wortschatz/quelle/cloud-umwandlung-liste.md, backups: ~/.karteikarten/sicherung/

import type { SupabaseClient } from '@supabase/supabase-js';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';

import { SYSTEM_NOTE_TYPE_IDS } from '../src/features/flashcards/db/system-note-types';
import {
  countByWordClass,
  planCloudConversion,
  planRestore,
  type Backup,
  type CloudVocabularyNote,
} from '../src/features/flashcards/send/cloud-vocabulary-convert';
import { oldAnkiBookIds } from '../src/features/flashcards/send/lesson-file';
import { ask, connect, loadDecks, readEnv, sessionStorage } from './cloud-client';
import { FRONTEND_DIR } from './lesson-files';

const LIST_FILE = path.resolve(FRONTEND_DIR, '..', 'wortschatz', 'quelle', 'cloud-umwandlung-liste.md');
const BACKUP_DIR = path.join(homedir(), '.karteikarten', 'sicherung');
const PARALLEL = 10;

type Options = { envFile: string; write: boolean; restore: string | null; yes: boolean };

function parseArgs(argv: string[]): Options {
  const options: Options = { envFile: '.env.cloud', write: false, restore: null, yes: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--env') options.envFile = argv[++i] ?? options.envFile;
    else if (arg === '--write') options.write = true;
    else if (arg === '--restore') options.restore = argv[++i] ?? null;
    else if (arg === '--yes') options.yes = true;
    else throw new Error(`Unbekannte Option: ${arg}`);
  }
  if (options.write && options.restore) throw new Error('--write und --restore nicht zusammen.');
  return options;
}

/** All vocabulary notes of the organization (not deleted). */
async function loadVocabularyNotes(client: SupabaseClient, organizationId: string): Promise<CloudVocabularyNote[]> {
  const result: CloudVocabularyNote[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await client
      .from('notes')
      .select('id, deck_id, lang, fields')
      .eq('organization_id', organizationId)
      .eq('note_type_id', SYSTEM_NOTE_TYPE_IDS.vocabulary)
      .is('deleted_at', null)
      .order('id')
      .range(from, from + 999);
    if (error) throw new Error(`Vokabeln lesen: ${error.message}`);
    result.push(...(data as CloudVocabularyNote[]));
    if (data.length < 1000) return result;
  }
}

/** Writes the fields per note (updated_at = now), PARALLEL requests at a time. */
async function writeFields(
  client: SupabaseClient,
  entries: { id: string; fields: Record<string, string> }[],
): Promise<void> {
  const now = new Date().toISOString();
  for (let i = 0; i < entries.length; i += PARALLEL) {
    await Promise.all(
      entries.slice(i, i + PARALLEL).map(async (entry) => {
        const { error } = await client
          .from('notes')
          .update({ fields: entry.fields, updated_at: now })
          .eq('id', entry.id)
          .is('deleted_at', null);
        if (error) throw new Error(`Notiz ${entry.id} schreiben: ${error.message} (bis hier geschrieben: ${i})`);
      }),
    );
    if ((i / PARALLEL) % 20 === 19) console.log(`  ${i + PARALLEL} von ${entries.length}`);
  }
}

async function confirm(options: Options, question: string): Promise<boolean> {
  if (options.yes) return true;
  const answer = await ask(`${question} (j/n) `);
  return answer.trim().toLowerCase().startsWith('j');
}

async function restore(options: Options, client: SupabaseClient, organizationId: string, url: string) {
  const file = path.resolve(process.cwd(), options.restore ?? '');
  const backup = JSON.parse(readFileSync(file, 'utf8')) as Backup;
  if (backup.url !== url || backup.organizationId !== organizationId) {
    throw new Error(`Sicherung gehoert zu ${backup.url} (Organisation ${backup.organizationId}), nicht zu diesem Ziel.`);
  }
  const notes = await loadVocabularyNotes(client, organizationId);
  const current = new Map(notes.map((note) => [note.id, note.fields ?? {}]));
  const plan = planRestore(backup, current);
  console.log(`Sicherung vom ${backup.createdAt}: ${backup.notes.length} Notizen`);
  console.log(`Zuruecksetzen: ${plan.restore.length}`);
  console.log(`Seitdem geaendert (bleiben): ${plan.changed.length}`);
  console.log(`Nicht mehr da oder geloescht: ${plan.missing.length}`);
  if (plan.restore.length === 0) return;
  if (!(await confirm(options, `${plan.restore.length} Notizen auf die alten Felder zuruecksetzen?`))) return;
  await writeFields(
    client,
    plan.restore.map((entry) => ({ id: entry.id, fields: entry.oldFields })),
  );
  console.log(`Zurueckgesetzt: ${plan.restore.length}. Handy und Browser holen es beim naechsten Abgleich.`);
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const env = readEnv(options.envFile);
  const { client, organizationId } = await connect(env, sessionStorage(env.url));

  if (options.restore) {
    await restore(options, client, organizationId, env.url);
    return;
  }

  const decks = await loadDecks(client, organizationId);
  const notes = await loadVocabularyNotes(client, organizationId);
  const plan = planCloudConversion(notes, oldAnkiBookIds(decks));
  const unclear = plan.convert.filter((note) => note.issues.length > 0);

  console.log(`Vokabel-Notizen: ${notes.length}`);
  console.log(`Umwandeln: ${plan.convert.length}${options.write ? '' : ' (Probelauf)'}`);
  console.log(
    `  Wortart: ${Object.entries(countByWordClass(plan.convert))
      .map(([code, n]) => `${code || 'leer'} ${n}`)
      .join(', ')}`,
  );
  console.log(`  davon unklar (verlustfrei umgewandelt, Liste): ${unclear.length}`);
  console.log(`Schon neu: ${plan.alreadyNew}, Anki-Altbestand: ${plan.oldAnki}, andere Sprache: ${plan.otherLang}`);
  console.log(`Nicht umgewandelt (Liste): ${plan.failed.length}`);

  const list = [
    `# Umwandlung Vokabeln in der Cloud (${options.write ? 'geschrieben' : 'Probelauf'} ${new Date().toISOString()})`,
    '',
    `## Unklar (${unclear.length}): verlustfrei umgewandelt, bitte in der App nacharbeiten`,
    '',
    ...unclear.map((note) => `- ${note.word}: ${note.issues.join('; ')}`),
    '',
    `## Nicht umgewandelt (${plan.failed.length})`,
    '',
    ...plan.failed.map((note) => `- ${note.word || note.id}: ${note.reason}`),
    '',
    `## Ohne Wortart (${plan.convert.filter((note) => !note.newFields.word_class).length})`,
    '',
    plan.convert
      .filter((note) => !note.newFields.word_class)
      .map((note) => note.word)
      .join(', '),
    '',
  ].join('\n');
  // nothing to convert (e.g. second run): keep the list of the run that converted
  if (plan.convert.length + plan.failed.length === 0) return;
  writeFileSync(LIST_FILE, list, 'utf8');
  console.log(`Liste: ${path.relative(process.cwd(), LIST_FILE)}`);

  if (!options.write || plan.convert.length === 0) return;
  if (!(await confirm(options, `${plan.convert.length} Notizen in der Cloud umwandeln?`))) return;

  const createdAt = new Date().toISOString();
  const backup: Backup = {
    createdAt,
    url: env.url,
    organizationId,
    notes: plan.convert.map((note) => ({ id: note.id, oldFields: note.oldFields, newFields: note.newFields })),
  };
  mkdirSync(BACKUP_DIR, { recursive: true });
  const backupFile = path.join(BACKUP_DIR, `words-convert-${createdAt.replace(/[:.]/g, '-')}.json`);
  writeFileSync(backupFile, JSON.stringify(backup), { mode: 0o600 });
  console.log(`Sicherung: ${backupFile}`);

  await writeFields(
    client,
    plan.convert.map((note) => ({ id: note.id, fields: note.newFields })),
  );
  console.log(`Umgewandelt: ${plan.convert.length}. Handy und Browser holen es beim naechsten Abgleich.`);
  console.log(`Zurueck: npm run words:convert -- --restore "${backupFile}"`);
}

main().catch((error: unknown) => {
  console.error(`\nFehler:${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
