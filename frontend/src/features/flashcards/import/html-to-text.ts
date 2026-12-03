// Anki speichert Feldinhalte als HTML. Unsere Karten sind Text mit wenigen Formatzeichen (study/rich-text.ts).
// <br>, <div>, <p> -> Zeilenumbruch; <b>/<strong> -> **fett**; <code> -> `Code`; <pre> -> Codeblock (```);
// <li> -> "- Punkt"; <hr> -> ---; andere Tags weg; Sonderzeichen (&nbsp; &amp; &#233; ...) umwandeln.
// Medien ([sound:...], <img>) fallen weg und werden gemeldet (Bilder und Ton kommen in Stufe 2).

const NAMED_ENTITIES: Record<string, string> = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  shy: '',
  hellip: '…',
  ndash: '–',
  mdash: '—',
  laquo: '«',
  raquo: '»',
  bdquo: '„',
  ldquo: '“',
  rdquo: '”',
  lsquo: '‘',
  rsquo: '’',
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === '#') {
      const value = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(value) && value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : match;
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? match;
  });
}

const BLOCK = '\u0001';
const CODE = '\u0002';
const FENCE = '```';

const stripTags = (html: string) => html.replace(/<[^>]*>/g, '');

/** Inhalt eines <pre>: Zeilen und Einrueckung bleiben, nur Tags weg. */
function preToText(html: string): string {
  return decodeEntities(stripTags(html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(div|p)>/gi, '\n')))
    .replace(/ /g, ' ')
    .replace(/^\n+/, '')
    .replace(/\s+$/, '');
}

export type ConvertedField = { text: string; hadMedia: boolean };

export function htmlToText(html: string): ConvertedField {
  const hadMedia = /\[sound:[^\]]*\]|<img\b|<audio\b|<video\b/i.test(html);
  // Codebloecke vorher herausnehmen, damit Leerzeichen und Zeilen darin nicht zusammengezogen werden
  const codeBlocks: string[] = [];
  const text = decodeEntities(
    html
      .replace(/\[sound:[^\]]*\]/gi, '')
      .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
      .replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (_match, inner: string) => {
        codeBlocks.push(preToText(inner));
        return `${BLOCK}${CODE}${codeBlocks.length - 1}${CODE}${BLOCK}`;
      })
      .replace(/<(b|strong)\b[^>]*>\s*<\/\1>/gi, '')
      .replace(/<\/?(b|strong)\b[^>]*>/gi, '**')
      .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_match, inner: string) =>
        stripTags(inner).trim() ? `\`${stripTags(inner)}\`` : '',
      )
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<hr\b[^>]*>/gi, `${BLOCK}---${BLOCK}`)
      .replace(/<li\b[^>]*>/gi, `${BLOCK}- `)
      // Blockgrenzen erst markieren: "</div><div>" ist EIN Zeilenwechsel, "<br><br>" bleibt eine Leerzeile
      .replace(/<\/?(div|p|li|ul|ol|tr|h[1-6])\b[^>]*>/gi, BLOCK)
      .replace(/<[^>]*>/g, '')
      .replace(new RegExp(`${BLOCK}(\\s*${BLOCK})*`, 'g'), '\n'),
  )
    .replace(/ /g, ' ')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line) => line !== '-') // leerer Listenpunkt
    .join('\n')
    .replace(new RegExp(`${CODE}(\\d+)${CODE}`, 'g'), (_match, index: string) =>
      codeBlocks[Number(index)] ? `\n${FENCE}\n${codeBlocks[Number(index)]}\n${FENCE}\n` : '',
    )
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return { text, hadMedia };
}
