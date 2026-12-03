// Ablaufdiagramm aus einem ```diagram-Block (selbst gelesen, keine Bibliothek).
//
//   ```diagram
//   Auftrag (SD/MM) | Lieferung (LE)       eine Zeile = ein Schritt; " | " = Kaesten nebeneinander
//   Freight Unit : nach FUB-Regel          " : " trennt Titel und kleine Notiz im Kasten
//   > Planung                              "> Text" beschriftet den Pfeil zum naechsten Schritt
//   Freight Order | Freight Booking
//   ```
//
// Zwischen zwei Schritten steht immer ein Pfeil nach unten. Titel und Notiz duerfen **fett** und `Code`
// enthalten (wie der Kartentext). Leerzeilen zaehlen nicht. Eine Pfeilbeschriftung vor dem ersten oder
// nach dem letzten Schritt faellt weg.

// Gegenseitiger Import mit rich-text.ts ist unkritisch: beide nutzen die Funktionen erst beim Aufruf.
import { parseInline, type Inline } from './rich-text';

export type DiagramBox = { title: Inline[]; note: Inline[] | null };
/** arrowLabel: Beschriftung des Pfeils, der zu diesem Schritt fuehrt (beim ersten Schritt immer null). */
export type DiagramStep = { boxes: DiagramBox[]; arrowLabel: Inline[] | null };
export type Diagram = { steps: DiagramStep[] };

const ARROW_LABEL = /^>\s*(.*)$/;

function parseBox(text: string): DiagramBox | null {
  const separator = text.indexOf(' : ');
  const title = (separator === -1 ? text : text.slice(0, separator)).trim();
  const note = separator === -1 ? '' : text.slice(separator + 3).trim();
  if (!title) return null;
  return { title: parseInline(title), note: note ? parseInline(note) : null };
}

export function parseDiagram(source: string): Diagram {
  const steps: DiagramStep[] = [];
  let pendingLabel: string | null = null;

  for (const raw of source.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const label = ARROW_LABEL.exec(line);
    if (label) {
      pendingLabel = label[1].trim() || null;
      continue;
    }
    const boxes = line
      .split(' | ')
      .map(parseBox)
      .filter((box): box is DiagramBox => box !== null);
    if (boxes.length === 0) continue;
    steps.push({
      boxes,
      arrowLabel: steps.length > 0 && pendingLabel ? parseInline(pendingLabel) : null,
    });
    pendingLabel = null;
  }
  return { steps };
}

const plain = (parts: Inline[]) => parts.map((part) => part.text).join('');

/** Diagramm als reiner Text (Bildschirmleser, Vorschau): "A / B -> C (Notiz) -> ..." */
export function diagramToPlain(diagram: Diagram): string {
  return diagram.steps
    .map((step) => {
      const boxes = step.boxes
        .map((box) => (box.note ? `${plain(box.title)} (${plain(box.note)})` : plain(box.title)))
        .join(' / ');
      return step.arrowLabel ? `-> ${plain(step.arrowLabel)}: ${boxes}` : boxes;
    })
    .join(' -> ')
    .replace(/ -> -> /g, ' -> ');
}
