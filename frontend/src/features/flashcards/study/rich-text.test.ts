import { htmlToText } from '../import/html-to-text';
import { KNOWLEDGE_BACK } from '../db/system-note-types';
import { renderTemplate } from './render';
import { isShortText, parseInline, parseRichText, richTextToPlain } from './rich-text';

describe('Formatierter Kartentext', () => {
  it('erkennt fett, Code und Escape-Zeichen im Text', () => {
    expect(parseInline('Die **Freight Unit** heisst `/SCMTMS/TOR`')).toEqual([
      { text: 'Die ' },
      { text: 'Freight Unit', bold: true },
      { text: ' heisst ' },
      { text: '/SCMTMS/TOR', code: true },
    ]);
    expect(parseInline(String.raw`2 ** 3 und \*\* bleibt`)).toEqual([{ text: '2 ** 3 und ** bleibt' }]);
    expect(parseInline('C_PLN_UI_TEST')).toEqual([{ text: 'C_PLN_UI_TEST' }]);
  });

  it('liest Absaetze, Listen, Codebloecke und Trennlinie', () => {
    const blocks = parseRichText(
      'Ablauf:\n- OTR/DTR\n- Freight Unit\n\n```abap\nDATA lv TYPE i.\n  lv = 1.\n```\n---\nQuelle: Hilfe',
    );
    expect(blocks.map((b) => b.type)).toEqual(['paragraph', 'list', 'code', 'rule', 'paragraph']);
    expect(blocks[2]).toEqual({ type: 'code', text: 'DATA lv TYPE i.\n  lv = 1.', lang: 'abap' });
  });

  it('nicht geschlossener Codezaun und Trennlinie am Ende', () => {
    expect(parseRichText('```\nnur Text').map((b) => b.type)).toEqual(['paragraph']);
    expect(parseRichText('Antwort\n\n---').map((b) => b.type)).toEqual(['paragraph']);
  });

  it('liest Ueberschriften und Links', () => {
    const blocks = parseRichText('# Lernziel\n## Teil **eins**\n### Klein\n#ohne Leerzeichen');
    expect(blocks).toEqual([
      { type: 'heading', level: 1, text: [{ text: 'Lernziel' }] },
      { type: 'heading', level: 2, text: [{ text: 'Teil ' }, { text: 'eins', bold: true }] },
      { type: 'heading', level: 3, text: [{ text: 'Klein' }] },
      { type: 'paragraph', lines: [[{ text: '#ohne Leerzeichen' }]] },
    ]);
    expect(parseInline('Siehe [SAP-Hilfe](https://help.sap.com/x_y) und `[a](b)`')).toEqual([
      { text: 'Siehe ' },
      { text: 'SAP-Hilfe', link: 'https://help.sap.com/x_y' },
      { text: ' und ' },
      { text: '[a](b)', code: true },
    ]);
    // nur http(s) wird Link; \[ bleibt Text
    expect(parseInline(String.raw`[x](javascript:alert) \[y](https://a.b)`)).toEqual([
      { text: '[x](javascript:alert) [y](https://a.b)' },
    ]);
    expect(richTextToPlain('## Titel\n[Hilfe](https://help.sap.com)')).toBe('Titel\nHilfe');
    expect(isShortText(parseRichText('# kurz'))).toBe(false);
  });

  it('reiner Text und kurz/lang', () => {
    expect(richTextToPlain('**Haus**\n\n```\nx = 1\n```')).toBe('Haus\nx = 1');
    expect(isShortText(parseRichText('la casa'))).toBe(true);
    expect(isShortText(parseRichText('```\nx\n```'))).toBe(false);
  });
});

describe('Fachkarte', () => {
  it('zeigt Erklaerung und Quelle nach der Trennlinie, leere Teile fallen weg', () => {
    expect(renderTemplate(KNOWLEDGE_BACK, { answer: 'A', explanation: 'E', source: 'S' })).toBe(
      'A\n\n---\n\nE\n\nQuelle: S',
    );
    const onlyAnswer = renderTemplate(KNOWLEDGE_BACK, { answer: 'A' });
    expect(parseRichText(onlyAnswer).map((b) => b.type)).toEqual(['paragraph']);
    expect(renderTemplate('{{^x}}leer{{/x}}{{#x}}voll{{/x}}', { x: '' })).toBe('leer');
  });
});

describe('Anki-Import behaelt Formatierung', () => {
  it('fett, Code, Liste und pre', () => {
    expect(htmlToText('<b>Haus</b> und <code>a &lt; b</code>').text).toBe('**Haus** und `a < b`');
    expect(htmlToText('<ul><li>eins</li><li>zwei</li></ul>').text).toBe('- eins\n- zwei');
    expect(htmlToText('Code:<pre>DATA x.\n  x = 1.</pre>danach').text).toBe(
      'Code:\n\n```\nDATA x.\n  x = 1.\n```\n\ndanach',
    );
    expect(htmlToText('<b></b>leer').text).toBe('leer');
  });
});
