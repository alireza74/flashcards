// Formatierter Kartentext: kleine, feste Teilmenge von Markdown, selbst gelesen (keine Bibliothek).
//
// Bloecke (je Zeile erkannt):
//   ```            Codeblock bis zur naechsten ```-Zeile (Inhalt bleibt genau so, wie er ist)
//   ```diagram     Ablaufdiagramm (Kaesten und Pfeile), Regeln in study/diagram.ts
//   # / ## / ###   Ueberschrift (Stufe 1-3, Leerzeichen nach # noetig)
//   - / * / 1.     Listenpunkt
//   ---            Trennlinie; alles danach ist "Nebeninfo" (kleiner, grau) - z. B. Erklaerung, Quelle
//                  (im Lektionstext nur eine Linie, siehe components/rich-text.tsx variant="document")
//   sonst          Absatz; Leerzeile trennt Absaetze, einfacher Zeilenumbruch bleibt erhalten
// Im Text:
//   **fett**   `Code`   [Text](https://...) = Link   \* \` \\ \[ = Zeichen ohne Formatierung
//
// Bewusst NICHT: _kursiv_ (Unterstriche stehen in SAP-Namen wie /SCMTMS/C_PLN_UI). Bilder kommen spaeter.
// Links nur mit http:// oder https:// - alles andere bleibt normaler Text.

import { diagramToPlain, parseDiagram, type Diagram } from './diagram';

export type Inline = { text: string; bold?: boolean; code?: boolean; link?: string };

export type Block =
  | { type: 'paragraph'; lines: Inline[][] }
  | { type: 'heading'; level: 1 | 2 | 3; text: Inline[] }
  | { type: 'list'; ordered: boolean; items: Inline[][] }
  | { type: 'code'; text: string; lang: string | null }
  | { type: 'diagram'; diagram: Diagram }
  | { type: 'rule' };

const FENCE = /^\s*```\s*([\w+-]*)\s*$/;
const BULLET = /^\s*[-*]\s+(.*)$/;
const NUMBERED = /^\s*\d{1,3}[.)]\s+(.*)$/;
const RULE = /^\s*-{3,}\s*$/;
const HEADING = /^\s*(#{1,3})\s+(.+?)\s*$/;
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

/** Reiner Text ohne Formatzeichen - fuer Listen, Vergleichsschluessel und kurze Vorschauen. */
export function richTextToPlain(source: string): string {
  return parseRichText(source)
    .map((block) => {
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
        case 'rule':
          return '';
      }
    })
    .filter((text) => text !== '')
    .join('\n');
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
