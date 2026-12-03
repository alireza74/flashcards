/// <reference types="node" />
// Bilder einer Lektionsdatei auf der Festplatte finden und pruefen (cards:check, cards:send).
// Regeln (Typ, Groesse, Ablage): src/features/flashcards/study/lesson-images.ts

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

import {
  IMAGE_TYPES,
  imageExtension,
  localImageProblem,
  MAX_IMAGE_BYTES,
  STORAGE_PREFIX,
} from '../src/features/flashcards/study/lesson-images';
import { lessonImageRefs, type LessonFile } from '../src/features/flashcards/send/lesson-file';

export type LocalImage = {
  /** Ziel wie in der Datei, z. B. bilder/cockpit.png */
  src: string;
  where: string;
  absolutePath: string;
  extension: string;
  contentType: string;
  bytes: number;
  sha256: string;
};

export type ImageCheck = { images: LocalImage[]; problems: string[] };

/** Alle lokalen Bilder einer Lektionsdatei: vorhanden, erlaubter Typ, hoechstens 2 MB. */
export function checkLocalImages(lessonFile: string, lesson: LessonFile): ImageCheck {
  const images: LocalImage[] = [];
  const problems: string[] = [];
  for (const ref of lessonImageRefs(lesson)) {
    if (ref.src.startsWith(STORAGE_PREFIX)) continue; // schon hochgeladen
    if (localImageProblem(ref.src)) continue; // meldet schon parseLessonFile
    const absolutePath = path.resolve(path.dirname(lessonFile), ref.src);
    if (!existsSync(absolutePath) || !statSync(absolutePath).isFile()) {
      problems.push(`${ref.where}: Bild "${ref.src}" nicht gefunden (${absolutePath})`);
      continue;
    }
    const bytes = statSync(absolutePath).size;
    if (bytes > MAX_IMAGE_BYTES) {
      problems.push(`${ref.where}: Bild "${ref.src}" ist ${(bytes / 1024 / 1024).toFixed(1)} MB (hoechstens 2 MB)`);
      continue;
    }
    const extension = imageExtension(ref.src);
    images.push({
      src: ref.src,
      where: ref.where,
      absolutePath,
      extension,
      contentType: IMAGE_TYPES[extension],
      bytes,
      sha256: createHash('sha256').update(readFileSync(absolutePath)).digest('hex'),
    });
  }
  return { images, problems };
}
