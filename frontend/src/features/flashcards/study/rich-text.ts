// Formatierter Kartentext: kleine, feste Teilmenge von Markdown, selbst gelesen (keine Bibliothek).
//
// Bloecke (je Zeile erkannt):
//   ```            Codeblock bis zur naechsten ```-Zeile (Inhalt bleibt genau so, wie er ist)
//   ```diagram     Ablaufdiagramm (Kaesten und Pfeile), Regeln in study/diagram.ts
//   | a | b |      Tabelle: Kopfzeile, dann Trennzeile |---|:--:|---:| (Ausrichtung), dann Zeilen;
//                  \| ist ein Strich im Zelltext
//   :::art Titel   Kasten bis zur naechsten Zeile ":::" (Inhalt wieder mit diesen Regeln, auch verschachtelt);
//                  art: solution (aufklappbare Loesung), pitfall (Typische Falle), important (Wichtig),
//                  exam (Pruefungsrelevant); Titel optional. Ohne schliessendes ::: normaler Text.
//   :::quiz        Quizfrage bis ":::" (Regeln in study/quiz.ts); fehlerhaft = normaler Text
//   ![Text](ziel)  Bild auf eigener Zeile; die App zeigt nur Ziele "storage:lesson-images/..." (cards:send
//                  laedt eigene Bilder hoch und schreibt das Ziel um); Text = Bildunterschrift
//   # / ## / ###   Ueberschrift (Stufe 1-3, Leerzeichen nach # noetig)
//   - / * / 1.     Listenpunkt
//   ---            Trennlinie; alles danach ist "Nebeninfo" (kleiner, grau) - z. B. Erklaerung, Quelle
//                  (im Lektionstext nur eine Linie, siehe components/rich-text.tsx variant="document")
//   sonst          Absatz; Leerzeile trennt Absaetze, einfacher Zeilenumbruch bleibt erhalten
// Im Text:
//   **fett**   `Code`   [Text](https://...) = Link   \* \` \\ \[ = Zeichen ohne Formatierung
//
// Bewusst NICHT: _kursiv_ (Unterstriche stehen in SAP-Namen wie /SCMTMS/C_PLN_UI).
// Links nur mit http:// oder https:// - alles andere bleibt normaler Text.

import { diagramToPlain, parseDiagram, type Diagram } from './diagram';
import { parseQuiz, type Quiz } from './quiz';

export type Inline = { text: string; bold?: boolean; code?: boolean; link?: string };

export type CalloutKind = 'solution' | 'pitfall' | 'important' | 'exam';
export type CellAlign = 'left' | 'center' | 'right';

export type Block =
  | { type: 'paragraph'; lines: Inline[][] }
  | { type: 'heading'; level: 1 | 2 | 3; text: Inline[] }
  | { type: 'list'; ordered: boolean; items: Inline[][] }
  | { type: 'code'; text: string; lang: string | null }
  | { type: 'diagram'; diagram: Diagram }
  | { type: 'table'; align: CellAlign[]; header: Inline[][]; rows: Inline[][][] }
  | { type: 'callout'; kind: CalloutKind; title: Inline[] | null; blocks: Block[] }
  /** id: laufende Nummer der Quizfragen im ganzen Text (0, 1, ...), auch in Kaesten */
  | { type: 'quiz'; id: number; quiz: Quiz }
  | { type: 'image'; caption: string; src: string }
  | { type: 'rule' };

const FENCE = /^\s*```\s*([\w+-]*)\s*$/;
const BULLET = /^\s*[-*]\s+(.*)$/;
const NUMBERED = /^\s*\d{1,3}[.)]\s+(.*)$/;
const RULE = /^\s*-{3,}\s*$/;
const HEADING = /^\s*(#{1,3})\s+(.+?)\s*$/;
const CALLOUT_OPEN = /^\s*:::\s*(solution|pitfall|important|exam)(?:\s+(.*?))?\s*$/i;
const CALLOUT_ANY_OPEN = /^\s*:::\s*\S/;
const CALLOUT_CLOSE = /^\s*:::\s*$/;
const QUIZ_OPEN = /^\s*:::\s*quiz\s*$/i;
// Bild auf eigener Zeile: ![Bildunterschrift](ziel) - Ziel ohne Leerzeichen
const IMAGE = /^\s*!\[([^\]]*)\]\(([^\s)]+)\)\s*$/;
// Trennzeile einer Tabelle: |---|:--:|---:| (mindestens ein Strich zwischen Zellen)
const TABLE_SEPARATOR = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;

/** Zellen einer Tabellenzeile; \| bleibt ein Strich im Text, Rand-Striche fallen weg. */
function splitRow(line: string): string[] {
  let text = line.trim();
  if (text.startsWith('|')) text = text.slice(1);
  if (text.endsWith('|') && !text.endsWith('\\|')) text = text.slice(0, -1);
  const cells: string[] = [];
  let cell = '';
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\\' && text[i + 1] === '|') {
      cell += '|';
      i++;
    } else if (text[i] === '|') {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += text[i];
    }
  }
  cells.push(cell.trim());
  return cells;
}

function isTableStart(lines: string[], index: number): boolean {
  const line = lines[index];
  const next = lines[index + 1];
  return line.includes('|') && next !== undefined && next.includes('|') && TABLE_SEPARATOR.test(next) &&
    splitRow(line).length === splitRow(next).length;
}

function cellAlign(separatorCell: string): CellAlign {
  const left = separatorCell.startsWith(':');
  const right = separatorCell.endsWith(':');
  return left && right ? 'center' : right ? 'right' : 'left';
}

/** Index der schliessenden ":::"-Zeile zu einem Kasten ab Zeile start (Codebloecke und verschachtelte Kaesten zaehlen mit), sonst -1. */
function findCalloutEnd(lines: string[], start: number): number {
  let depth = 0;
  let inCode = false;
  for (let i = start + 1; i < lines.length; i++) {
    if (FENCE.test(lines[i]) || /^\s*```\s*$/.test(lines[i])) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    if (CALLOUT_CLOSE.test(lines[i])) {
      if (depth === 0) return i;
      depth--;
    } else if (CALLOUT_ANY_OPEN.test(lines[i])) {
      depth++;
    }
  }
  return -1;
}
// [Text](https://adresse) - Text ohne ], Adresse ohne Leerzeichen und ohne )
const LINK = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/;

export function parseInline(text: string): Inline[] {
  const result: Inline[] = [];
  let plain = '';
  let bold = false;
  const flush = () => {
    if (plain) result.push(bold ? { text: plain, bold: true } : { text: plain });
    plain = '';
  };

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const link = char === '[' ? LINK.exec(text.slice(i)) : null;
    if (char === '\\' && i + 1 < text.length && '*`\\['.includes(text[i + 1])) {
      plain += text[i + 1];
      i++;
    } else if (link) {
      flush();
      result.push(bold ? { text: link[1], link: link[2], bold: true } : { text: link[1], link: link[2] });
      i += link[0].length - 1;
    } else if (char === '`') {
      const end = text.indexOf('`', i + 1);
      if (end > i + 1) {
        flush();
        result.push(bold ? { text: text.slice(i + 1, end), code: true, bold: true } : { text: text.slice(i + 1, end), code: true });
        i = end;
      } else {
        plain += char;
      }
    } else if (char === '*' && text[i + 1] === '*') {
      // Nur als Fett werten, wenn es ein Gegenstueck gibt (beim Oeffnen) - sonst bleiben die Sterne stehen
      if (bold || text.indexOf('**', i + 2) > i + 2) {
        flush();
        bold = !bold;
        i++;
      } else {
        plain += '**';
        i++;
      }
    } else {
      plain += char;
    }
  }
  flush();
  return result;
}

export function parseRichText(source: string): Block[] {
  const blocks = parseBlocks(source);
  let next = 0;
  const number = (list: Block[]) => {
    for (const block of list) {
      if (block.type === 'quiz') block.id = next++;
      else if (block.type === 'callout') number(block.blocks);
    }
  };
  number(blocks);
  return blocks;
}

function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const closeParagraph = () => {
    if (paragraph.length > 0) blocks.push({ type: 'paragraph', lines: paragraph.map(parseInline) });
    paragraph = [];
  };
  const closeList = () => {
    if (list) blocks.push({ type: 'list', ordered: list.ordered, items: list.items.map(parseInline) });
    list = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = FENCE.exec(line);
    if (fence) {
      // Codeblock nur, wenn er auch geschlossen wird - sonst ist ``` normaler Text
      const end = lines.findIndex((l, index) => index > i && /^\s*```\s*$/.test(l));
      if (end !== -1) {
        closeParagraph();
        closeList();
        const text = lines.slice(i + 1, end).join('\n');
        const diagram = fence[1].toLowerCase() === 'diagram' ? parseDiagram(text) : null;
        // Ein Diagramm ohne Schritt bleibt als Codeblock sichtbar (statt leer)
        if (diagram && diagram.steps.length > 0) blocks.push({ type: 'diagram', diagram });
        else blocks.push({ type: 'code', text, lang: fence[1] || null });
        i = end;
        continue;
      }
    }
    if (QUIZ_OPEN.test(line)) {
      const end = findCalloutEnd(lines, i);
      const parsed = end === -1 ? null : parseQuiz(lines.slice(i + 1, end).join('\n')).quiz;
      if (parsed) {
        closeParagraph();
        closeList();
        blocks.push({ type: 'quiz', id: -1, quiz: parsed });
        i = end;
        continue;
      }
    }
    const image = IMAGE.exec(line);
    if (image) {
      closeParagraph();
      closeList();
      blocks.push({ type: 'image', caption: image[1].trim(), src: image[2] });
      continue;
    }
    const callout = CALLOUT_OPEN.exec(line);
    if (callout) {
      const end = findCalloutEnd(lines, i);
      if (end !== -1) {
        closeParagraph();
        closeList();
        const title = callout[2]?.trim();
        blocks.push({
          type: 'callout',
          kind: callout[1].toLowerCase() as CalloutKind,
          title: title ? parseInline(title) : null,
          blocks: parseBlocks(lines.slice(i + 1, end).join('\n')),
        });
        i = end;
        continue;
      }
    }
    if (isTableStart(lines, i)) {
      closeParagraph();
      closeList();
      const header = splitRow(line);
      const align = splitRow(lines[i + 1]).map(cellAlign);
      const rows: Inline[][][] = [];
      let next = i + 2;
      for (; next < lines.length && lines[next].trim() !== '' && lines[next].includes('|'); next++) {
        const cells = splitRow(lines[next]);
        // so viele Zellen wie Spalten im Kopf (fehlende leer, ueberzaehlige weg)
        rows.push(header.map((_, column) => parseInline(cells[column] ?? '')));
      }
      blocks.push({ type: 'table', align, header: header.map(parseInline), rows });
      i = next - 1;
      continue;
    }
    const heading = HEADING.exec(line);
    if (heading) {
      closeParagraph();
      closeList();
      blocks.push({ type: 'heading', level: heading[1].length as 1 | 2 | 3, text: parseInline(heading[2]) });
      continue;
    }
    if (RULE.test(line)) {
      closeParagraph();
      closeList();
      blocks.push({ type: 'rule' });
      continue;
    }
    const bullet = BULLET.exec(line);
    const numbered = bullet ? null : NUMBERED.exec(line);
    if (bullet || numbered) {
      closeParagraph();
      const ordered = numbered !== null;
      if (list && list.ordered !== ordered) closeList();
      if (!list) list = { ordered, items: [] };
      list.items.push((bullet ?? numbered)![1]);
      continue;
    }
    if (line.trim() === '') {
      closeParagraph();
      closeList();
      continue;
    }
    closeList();
    paragraph.push(line.trim());
  }
  closeParagraph();
  closeList();

  // Trennlinie ohne etwas dahinter (z. B. leere Erklaerung) und doppelte Trennlinien weglassen
  return blocks.filter(
    (block, index) => block.type !== 'rule' || (index < blocks.length - 1 && blocks[index + 1].type !== 'rule'),
  );
}

const inlineText = (parts: Inline[]) => parts.map((part) => part.text).join('');

function blocksToPlain(blocks: Block[]): string {
  return blocks
    .map((block): string => {
      switch (block.type) {
        case 'paragraph':
          return block.lines.map(inlineText).join('\n');
        case 'heading':
          return inlineText(block.text);
        case 'list':
          return block.items.map((item, index) => `${block.ordered ? `${index + 1}.` : '-'} ${inlineText(item)}`).join('\n');
        case 'code':
          return block.text;
        case 'diagram':
          return diagramToPlain(block.diagram);
        case 'table':
          return [block.header, ...block.rows].map((row) => row.map(inlineText).join(' | ')).join('\n');
        case 'callout':
          return [block.title ? inlineText(block.title) : '', blocksToPlain(block.blocks)]
            .filter((text) => text !== '')
            .join('\n');
        case 'quiz':
          return [inlineText(block.quiz.question), ...block.quiz.options.map((o) => `- ${inlineText(o.text)}`)].join('\n');
        case 'image':
          return block.caption;
        case 'rule':
          return '';
      }
    })
    .filter((text) => text !== '')
    .join('\n');
}

/** Anzahl der (gueltigen) Quizfragen im Text - "gelesen" erst, wenn alle beantwortet sind. */
export function countQuizzes(source: string): number {
  const count = (list: Block[]): number =>
    list.reduce((sum, block) => sum + (block.type === 'quiz' ? 1 : block.type === 'callout' ? count(block.blocks) : 0), 0);
  return count(parseRichText(source));
}

export type ImageRef = { caption: string; src: string; line: number };

/** Geht die Zeilen ausserhalb von Codebloecken durch; visit kann einen Index zurueckgeben, ab dem weitergeht. */
function scanLines(lines: string[], visit: (index: number) => number | void): void {
  let inCode = false;
  for (let i = 0; i < lines.length; i++) {
    if (FENCE.test(lines[i]) || /^\s*```\s*$/.test(lines[i])) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const skipTo = visit(i);
    if (typeof skipTo === 'number') i = skipTo;
  }
}

const splitLines = (source: string) => source.replace(/\r\n?/g, '\n').split('\n');

/** Probleme aller Quiz-Bloecke (Zeilennummern ab 1, bezogen auf den uebergebenen Text). */
export function findQuizProblems(source: string): string[] {
  const lines = splitLines(source);
  const problems: string[] = [];
  scanLines(lines, (i) => {
    if (!QUIZ_OPEN.test(lines[i])) return;
    const end = findCalloutEnd(lines, i);
    if (end === -1) {
      problems.push(`Zeile ${i + 1}: Quiz ohne schliessendes ":::"`);
      return;
    }
    for (const problem of parseQuiz(lines.slice(i + 1, end).join('\n')).problems) {
      problems.push(`Zeile ${i + 1}: ${problem}`);
    }
    return end;
  });
  return problems;
}

/** Alle Bilder (eigene Zeile) ausserhalb von Codebloecken. */
export function findImageRefs(source: string): ImageRef[] {
  const lines = splitLines(source);
  const refs: ImageRef[] = [];
  scanLines(lines, (i) => {
    const image = IMAGE.exec(lines[i]);
    if (image) refs.push({ caption: image[1].trim(), src: image[2], line: i + 1 });
  });
  return refs;
}

/** Bildziele ersetzen (cards:send: lokaler Pfad -> storage:...); Codebloecke bleiben unveraendert. */
export function replaceImageSources(source: string, replace: (src: string) => string): string {
  const lines = splitLines(source);
  scanLines(lines, (i) => {
    const image = IMAGE.exec(lines[i]);
    if (image) lines[i] = `![${image[1]}](${replace(image[2])})`;
  });
  return lines.join('\n');
}

/** Reiner Text ohne Formatzeichen - fuer Listen, Vergleichsschluessel und kurze Vorschauen. */
export function richTextToPlain(source: string): string {
  return blocksToPlain(parseRichText(source));
}

/** Kurzer Text ohne Codeblock/Liste/Trennlinie -> gross und mittig; sonst linksbuendig in Lesegroesse. */
export function isShortText(blocks: Block[]): boolean {
  if (blocks.some((block) => block.type !== 'paragraph')) return false;
  const length = blocks.reduce(
    (sum, block) => sum + (block.type === 'paragraph' ? block.lines.reduce((s, l) => s + inlineText(l).length, 0) : 0),
    0,
  );
  return length <= 120;
}
