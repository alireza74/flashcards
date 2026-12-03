/// <reference types="node" />
// Lektionsdateien pruefen, ohne Anmeldung und ohne Netz: liest jede Datei wie cards:send und zeigt
// Lektion, Nummer/Spur, Zahl der Karten, Quizfragen, Bilder und alle Probleme.
// Exit-Code 1, sobald eine Datei ein Problem hat. Erklaerung: docs/lernen/24-quiz-bilder-filter.md
//
// Aufruf (im Ordner frontend):
//   npm run cards:check                    alle .md aus ../lektionen
//   npm run cards:check -- datei.md ...    nur diese Dateien

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { parseLessonFile } from '../src/features/flashcards/send/lesson-file';
import { countQuizzes } from '../src/features/flashcards/study/rich-text';
import { INBOX_DIR, lessonFiles } from './lesson-files';
import { checkLocalImages } from './lesson-images-node';

const TRACK_NAMES = { process: 'Prozess', technical: 'Technik', daily: 'Tageslektion' } as const;

function main(): number {
  const { files, fromInbox } = lessonFiles(process.argv.slice(2));
  if (files.length === 0) {
    console.log(`Keine Lektionsdateien${fromInbox ? ` in ${INBOX_DIR}` : ''}.`);
    return 0;
  }
  let failed = 0;
  for (const file of files) {
    let text: string;
    try {
      text = readFileSync(file, 'utf8');
    } catch {
      console.log(`\n${path.basename(file)}: Datei nicht lesbar (${file})`);
      failed++;
      continue;
    }
    const lesson = parseLessonFile(text);
    const images = checkLocalImages(file, lesson);
    const problems = [...lesson.problems, ...images.problems];

    console.log(`\n${path.basename(file)}`);
    console.log(`  Lektion: ${lesson.lesson || '(ohne Namen)'}`);
    if (lesson.info) {
      const level = lesson.info.track === 'daily' ? '' : `, Stufe ${lesson.info.level}`;
      console.log(`  Nummer: ${lesson.info.code} (${TRACK_NAMES[lesson.info.track]}${level})`);
      console.log(`  Quizfragen: ${countQuizzes(lesson.info.body)}`);
    } else {
      console.log('  ohne Lektionstext (nur Karten)');
    }
    console.log(`  Karten: ${lesson.cards.length}`);
    for (const image of images.images) {
      console.log(`  Bild: ${image.src} (${Math.ceil(image.bytes / 1024)} KB, ${image.contentType}) - ok`);
    }
    if (problems.length === 0) {
      console.log('  ok');
    } else {
      failed++;
      for (const problem of problems) console.log(`  - ${problem}`);
    }
  }
  console.log(`\n${files.length - failed} von ${files.length} Datei(en) ohne Problem.`);
  return failed > 0 ? 1 : 0;
}

process.exitCode = main();
