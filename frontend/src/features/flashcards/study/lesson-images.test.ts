import { applyImageSources } from '../send/lesson-image-plan';
import { lessonImageRefs, parseLessonFile } from '../send/lesson-file';
import { imageObjectPath, localImageProblem, parseStorageSrc, storageSrc } from './lesson-images';
import { findImageRefs, parseRichText, replaceImageSources } from './rich-text';

const ORG = '0b5a3c4e-1111-4222-8333-444455556666';
const HASH = 'a'.repeat(64);

describe('Bilder im Text', () => {
  it('Bild auf eigener Zeile wird ein Block; im Satz bleibt es Text', () => {
    const blocks = parseRichText('Vorher\n![Das Cockpit](bilder/cockpit.png)\nim Satz ![x](y.png) bleibt');
    expect(blocks.map((b) => b.type)).toEqual(['paragraph', 'image', 'paragraph']);
    expect(blocks[1]).toEqual({ type: 'image', caption: 'Das Cockpit', src: 'bilder/cockpit.png' });
  });

  it('findet Bilder ausserhalb von Codebloecken und schreibt Ziele um', () => {
    const text = '![A](bilder/a.png)\n```\n![B](bilder/b.png)\n```\n![C](bilder/c.webp)';
    expect(findImageRefs(text).map((r) => [r.src, r.line])).toEqual([
      ['bilder/a.png', 1],
      ['bilder/c.webp', 5],
    ]);
    expect(replaceImageSources(text, (src) => `X-${src}`)).toBe(
      '![A](X-bilder/a.png)\n```\n![B](bilder/b.png)\n```\n![C](X-bilder/c.webp)',
    );
  });

  it('erlaubt nur eigene Dateien mit png/jpg/webp, relativ', () => {
    expect(localImageProblem('bilder/a.png')).toBeNull();
    expect(localImageProblem('../bilder/a.JPEG')).toBeNull();
    expect(localImageProblem('https://example.com/a.png')).toMatch(/keine Adressen/);
    expect(localImageProblem('C:/bilder/a.png')).not.toBeNull();
    expect(localImageProblem('/bilder/a.png')).toMatch(/relativ/);
    expect(localImageProblem('bilder/a.gif')).toMatch(/nicht erlaubt/);
    expect(localImageProblem(storageSrc(imageObjectPath(ORG, HASH, 'png')))).toBeNull();
  });

  it('storage-Ziel: Objektpfad und Dateiname; jpeg wird jpg', () => {
    const src = storageSrc(imageObjectPath(ORG, HASH, 'jpeg'));
    expect(src).toBe(`storage:lesson-images/${ORG}/${HASH}.jpg`);
    expect(parseStorageSrc(src)).toEqual({ objectPath: `${ORG}/${HASH}.jpg`, fileName: `${HASH}.jpg` });
    expect(parseStorageSrc('bilder/a.png')).toBeNull();
    expect(parseStorageSrc(`storage:lesson-images/${ORG}/../x.png`)).toBeNull();
  });

  it('Lektionsdatei: Bilder in Text und Karten, Probleme gemeldet, Ziele umgeschrieben', () => {
    const file = parseLessonFile(
      [
        '---',
        'bereich: SAP TM',
        'lektion: P002 Test',
        'nummer: P002',
        'stufe: 1',
        '---',
        '# Text',
        '![Cockpit](bilder/cockpit.png)',
        '![Fremd](https://example.com/x.png)',
        '',
        '## Karte',
        'Frage: Was zeigt das Bild?',
        'Antwort:',
        '![Antwortbild](bilder/antwort.png)',
      ].join('\n'),
    );
    expect(file.problems).toEqual([
      'Lektionstext Zeile 3: Bild "https://example.com/x.png": nur eigene Dateien, keine Adressen (Bild nach lektionen/bilder/ legen)',
    ]);
    expect(lessonImageRefs(file).map((r) => r.src)).toEqual([
      'bilder/cockpit.png',
      'https://example.com/x.png',
      'bilder/antwort.png',
    ]);
    const rewritten = applyImageSources(file, (src) => (src.startsWith('bilder/') ? `storage:${src}` : null));
    expect(rewritten.info!.body).toContain('![Cockpit](storage:bilder/cockpit.png)');
    expect(rewritten.info!.body).toContain('![Fremd](https://example.com/x.png)');
    expect(rewritten.cards[0].answer).toBe('![Antwortbild](storage:bilder/antwort.png)');
  });
});
