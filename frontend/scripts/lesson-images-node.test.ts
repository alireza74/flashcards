/**
 * @jest-environment node
 */
// cards:check / cards:send: Bilder auf der Festplatte pruefen (vorhanden, Groesse, Typ, Hash).

import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { parseLessonFile } from '../src/features/flashcards/send/lesson-file';
import { checkLocalImages } from './lesson-images-node';

describe('Bilder einer Lektionsdatei', () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(path.join(tmpdir(), 'lesson-images-'));
    mkdirSync(path.join(dir, 'bilder'));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it('vorhanden und klein: ok mit Hash; fehlt oder zu gross: Problem', () => {
    const small = Buffer.from('kleines bild');
    writeFileSync(path.join(dir, 'bilder', 'ok.png'), small);
    writeFileSync(path.join(dir, 'bilder', 'gross.jpg'), Buffer.alloc(2 * 1024 * 1024 + 1));
    const file = path.join(dir, 'lektion.md');
    const lesson = parseLessonFile(
      '---\nbereich: SAP TM\nlektion: Test\n---\n\n## Karte\nFrage: F\nAntwort:\n![a](bilder/ok.png)\n![b](bilder/gross.jpg)\n![c](bilder/fehlt.webp)\n',
    );
    const result = checkLocalImages(file, lesson);
    expect(result.images).toHaveLength(1);
    expect(result.images[0]).toMatchObject({
      src: 'bilder/ok.png',
      extension: 'png',
      contentType: 'image/png',
      bytes: small.length,
      sha256: createHash('sha256').update(small).digest('hex'),
    });
    expect(result.problems).toHaveLength(2);
    expect(result.problems[0]).toMatch(/gross\.jpg" ist 2\.0 MB/);
    expect(result.problems[1]).toMatch(/fehlt\.webp" nicht gefunden/);
  });
});
