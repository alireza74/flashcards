/// <reference types="node" />
// Woerter des Buches "Anki-Altbestand" aus der Cloud in eine Textdatei schreiben (Ausgangsliste fuer das Buch
// Wortschatz B2-C2). Liest nur, schreibt nichts in die Cloud.
//
// Aufruf (im Ordner frontend):
//   npm run words:export                     -> ../wortschatz/quelle/altbestand.tsv
//   Optionen: --env .env.local (Ziel, Standard .env.cloud)
//
// Eine Zeile je Notiz: Notiz-ID <Tab> Feldinhalte (ohne HTML, je Feld durch " | " getrennt, gekuerzt).

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { subtreeIds } from '../src/features/flashcards/send/lesson-file';
import { connect, readEnv, sessionStorage } from './cloud-client';
import { INBOX_DIR } from './lesson-files';

const OLD_ANKI_BOOK = 'anki-altbestand';
const OUT_FILE = path.resolve(INBOX_DIR, '..', 'wortschatz', 'quelle', 'altbestand.tsv');
const FIELD_MAX = 200;

function plain(value: unknown): string {
  return String(value ?? '')
    .replace(/<br\s*\/?>/gi, ' / ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, FIELD_MAX);
}

async function main() {
  const argv = process.argv.slice(2);
  const envIndex = argv.indexOf('--env');
  const env = readEnv(envIndex >= 0 ? (argv[envIndex + 1] ?? '.env.cloud') : '.env.cloud');
  const { client, organizationId } = await connect(env, sessionStorage(env.url));

  const { data: decks, error: deckError } = await client
    .from('decks')
    .select('id, parent_id, name')
    .eq('organization_id', organizationId)
    .is('deleted_at', null);
  if (deckError) throw new Error(`Bereiche lesen: ${deckError.message}`);
  const rows = decks as { id: string; parent_id: string | null; name: string }[];
  const book = rows.filter((deck) => deck.name.trim().toLowerCase() === OLD_ANKI_BOOK).map((deck) => deck.id);
  if (book.length === 0) throw new Error('Buch "Anki-Altbestand" nicht gefunden.');
  const deckIds = [...subtreeIds(rows, book)];

  const lines: string[] = [];
  for (let d = 0; d < deckIds.length; d += 50) {
    for (let from = 0; ; from += 1000) {
      const { data, error } = await client
        .from('notes')
        .select('id, fields')
        .eq('organization_id', organizationId)
        .is('deleted_at', null)
        .in('deck_id', deckIds.slice(d, d + 50))
        .order('id')
        .range(from, from + 999);
      if (error) throw new Error(`Notizen lesen: ${error.message}`);
      for (const note of data as { id: string; fields: Record<string, unknown> }[]) {
        const values = Object.values(note.fields ?? {}).map(plain).filter((value) => value !== '');
        lines.push(`${note.id}\t${values.join(' | ')}`);
      }
      if (data.length < 1000) break;
    }
  }

  mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  writeFileSync(OUT_FILE, `${lines.join('\n')}\n`, 'utf8');
  console.log(`${lines.length} Notizen geschrieben nach ${OUT_FILE}`);
}

main().catch((error: unknown) => {
  console.error(`\nFehler: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
