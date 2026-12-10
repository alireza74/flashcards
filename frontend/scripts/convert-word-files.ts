/// <reference types="node" />
// Vokabeldateien vom alten ins neue Kartenformat umwandeln (docs/lernen/20-karten-senden.md,
// Regeln: src/features/flashcards/study/vocabulary-convert.ts). Aendert nur Dateien, nichts in der Cloud.
//
// Aufruf (im Ordner frontend):
//   npm run words:convert-files                 Probelauf: Zahlen + Liste, schreibt keine Vokabeldatei
//   npm run words:convert-files -- --write      Dateien umschreiben
//   npm run words:convert-files -- datei.md ... nur diese Dateien
// Standard: alle .md in ../wortschatz und ../wortschatz/gesendet (nicht loeschen/: Loeschlisten).
// Liste (unklare Karten, Woerter ohne Wortart, nicht umgewandelte): ../wortschatz/quelle/umwandlung-liste.md
// (Unterordner, wird von words:send nicht gelesen). Rueckgaengig: git checkout -- wortschatz

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import {
  convertVocabularyFile,
  countWordClasses,
  type ConvertedCard,
} from '../src/features/flashcards/send/vocabulary-file-convert';
import { FRONTEND_DIR, lessonFiles } from './lesson-files';

const WORDS_DIR = path.resolve(FRONTEND_DIR, '..', 'wortschatz');
const LIST_FILE = path.join(WORDS_DIR, 'quelle', 'umwandlung-liste.md');

function main() {
  const argv = process.argv.slice(2);
  const write = argv.includes('--write');
  const args = argv.filter((arg) => !arg.startsWith('--'));
  const files =
    args.length > 0
      ? lessonFiles(args).files
      : [...lessonFiles([], WORDS_DIR).files, ...lessonFiles([], path.join(WORDS_DIR, 'gesendet')).files];

  const all: ConvertedCard[] = [];
  const unclear: string[] = [];
  const noClass: string[] = [];
  const kept: string[] = [];
  const skipped: string[] = [];
  let alreadyNew = 0;
  let changedFiles = 0;

  for (const file of files) {
    const name = path.relative(WORDS_DIR, file).replace(/\\/g, '/');
    const text = readFileSync(file, 'utf8');
    const result = convertVocabularyFile(text);
    if (result.skipped) {
      skipped.push(`- ${name}: ${result.skipped}`);
      continue;
    }
    alreadyNew += result.alreadyNew;
    all.push(...result.converted);
    for (const card of result.converted) {
      if (card.issues.length > 0) unclear.push(`- ${name}:${card.line} ${card.word}: ${card.issues.join('; ')}`);
      else if (!card.fields.word_class) noClass.push(card.fields.word ?? card.word);
    }
    for (const card of result.kept) kept.push(`- ${name}:${card.line} ${card.word}: ${card.reason}`);
    if (result.text !== text) {
      changedFiles++;
      if (write) writeFileSync(file, result.text, 'utf8');
    }
  }

  const counts = countWordClasses(all);
  console.log(`${files.length} Dateien, ${changedFiles} mit Aenderungen${write ? ' (geschrieben)' : ' (Probelauf)'}`);
  console.log(`Karten umgewandelt: ${all.length}, schon neu: ${alreadyNew}, alt gelassen: ${kept.length}`);
  console.log(
    `Wortart: ${Object.entries(counts)
      .map(([code, n]) => `${code || 'leer'} ${n}`)
      .join(', ')}`,
  );
  console.log(`Unklar (verlustfrei umgewandelt, Liste): ${unclear.length}`);
  if (skipped.length > 0) console.log(`Dateien uebersprungen:\n${skipped.join('\n')}`);
  if (kept.length > 0) console.log(`Alt gelassen:\n${kept.join('\n')}`);

  const list = [
    `# Umwandlung Vokabeldateien (${write ? 'geschrieben' : 'Probelauf'})`,
    '',
    `## Unklar (${unclear.length}): verlustfrei umgewandelt, bitte nacharbeiten`,
    '',
    ...unclear,
    '',
    `## Alt gelassen (${kept.length})`,
    '',
    ...kept,
    '',
    `## Ohne Wortart (${noClass.length}): aus der Datei nicht ablesbar`,
    '',
    noClass.join(', '),
    '',
  ].join('\n');
  // nothing converted (e.g. second run): keep the list of the run that converted
  if (all.length + kept.length === 0) return;
  writeFileSync(LIST_FILE, list, 'utf8');
  console.log(`Liste: ${path.relative(process.cwd(), LIST_FILE)}`);
}

main();
