// Bildziele einer Lektionsdatei umschreiben (lokaler Pfad -> storage:lesson-images/...), bevor cards:send sie
// in die Cloud schreibt. Reine Logik ohne Dateisystem - genutzt von scripts/send-cards.ts und den Tests.

import { replaceImageSources } from '../study/rich-text';
import type { LessonFile } from './lesson-file';

/**
 * Ersetzt jedes Bildziel, fuer das sourceFor einen Wert liefert, im Lektionstext und in Frage, Antwort und
 * Erklaerung der Karten. Ziele ohne Wert (z. B. schon "storage:...") bleiben.
 */
export function applyImageSources(lesson: LessonFile, sourceFor: (src: string) => string | null): LessonFile {
  const rewrite = (text: string) => (text ? replaceImageSources(text, (src) => sourceFor(src) ?? src) : text);
  return {
    ...lesson,
    info: lesson.info ? { ...lesson.info, body: rewrite(lesson.info.body) } : null,
    cards: lesson.cards.map((card) => ({
      ...card,
      question: rewrite(card.question),
      answer: rewrite(card.answer),
      explanation: rewrite(card.explanation),
    })),
  };
}
