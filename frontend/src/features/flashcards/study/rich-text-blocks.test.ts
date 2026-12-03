import { columnWidths } from '../components/rich-text-blocks';
import { parseLessonFile } from '../send/lesson-file';
import { parseRichText, richTextToPlain, type Block } from './rich-text';

const TABLE = [
  '| Knoten | Tabellentyp | Anzahl |',
  '|:---|:---:|---:|',
  '| ROOT | `/SCMTMS/T_TOR_ROOT_K` | 1 |',
  '| **ITEM_TR** | a \\| b |',
].join('\n');

describe('Tabellen', () => {
  it('liest Kopf, Ausrichtung, Zeilen, Formatierung und \\| im Zelltext', () => {
    const [table] = parseRichText(TABLE);
    expect(table).toEqual({
      type: 'table',
      align: ['left', 'center', 'right'],
      header: [[{ text: 'Knoten' }], [{ text: 'Tabellentyp' }], [{ text: 'Anzahl' }]],
      rows: [
        [[{ text: 'ROOT' }], [{ text: '/SCMTMS/T_TOR_ROOT_K', code: true }], [{ text: '1' }]],
        // fehlende Zelle wird leer aufgefuellt
        [[{ text: 'ITEM_TR', bold: true }], [{ text: 'a | b' }], []],
      ],
    });
  });

  it('Tabelle endet an Leerzeile; ohne Trennzeile ist es normaler Text', () => {
    expect(parseRichText(`${TABLE}\n\nDanach`).map((b) => b.type)).toEqual(['table', 'paragraph']);
    expect(parseRichText('a | b\nc | d').map((b) => b.type)).toEqual(['paragraph']);
    // Trennzeile mit anderer Spaltenzahl: keine Tabelle
    expect(parseRichText('| a | b |\n|---|').map((b) => b.type)).toEqual(['paragraph']);
  });

  it('reiner Text und Spaltenbreiten', () => {
    expect(richTextToPlain('| A | B |\n|---|---|\n| 1 | 2 |')).toBe('A | B\n1 | 2');
    const [table] = parseRichText(TABLE) as Extract<Block, { type: 'table' }>[];
    const widths = columnWidths(table);
    expect(widths[0]).toBe(80); // kurze Spalte: Mindestbreite
    expect(widths[1]).toBeGreaterThan(widths[0]);
    expect(Math.max(...widths)).toBeLessThanOrEqual(240);
  });
});

describe('Kaesten', () => {
  it('liest Art, Titel und Inhalt mit denselben Regeln (auch Codeblock mit ::: darin)', () => {
    const blocks = parseRichText(
      [
        'Vorher',
        ':::pitfall iv_fill_data vergessen',
        'Dann kommen nur **Keys** zurueck.',
        '```abap',
        ':::',
        '```',
        ':::',
        'Nachher',
      ].join('\n'),
    );
    expect(blocks.map((b) => b.type)).toEqual(['paragraph', 'callout', 'paragraph']);
    const callout = blocks[1] as Extract<Block, { type: 'callout' }>;
    expect(callout.kind).toBe('pitfall');
    expect(callout.title).toEqual([{ text: 'iv_fill_data vergessen' }]);
    expect(callout.blocks.map((b) => b.type)).toEqual(['paragraph', 'code']);
  });

  it('verschachtelt: Loesung mit Hinweis darin; Titel optional', () => {
    const blocks = parseRichText([':::solution', 'Antwort', ':::exam', 'Kommt dran', ':::', ':::'].join('\n'));
    const solution = blocks[0] as Extract<Block, { type: 'callout' }>;
    expect(solution).toMatchObject({ kind: 'solution', title: null });
    expect(solution.blocks.map((b) => b.type)).toEqual(['paragraph', 'callout']);
  });

  it('ohne schliessendes ::: oder mit unbekannter Art: normaler Text', () => {
    expect(parseRichText(':::important\nText').map((b) => b.type)).toEqual(['paragraph']);
    expect(parseRichText(':::foo\nText\n:::').map((b) => b.type)).toEqual(['paragraph']);
  });

  it('reiner Text: Titel und Inhalt', () => {
    expect(richTextToPlain(':::important Merke\n- eins\n:::')).toBe('Merke\n- eins');
  });

  it('Lektionsdatei: "## Karte" nach einem Kasten startet weiter die Karten', () => {
    const file = parseLessonFile(
      [
        '---',
        'bereich: SAP TM',
        'lektion: T001 X',
        'nummer: T001',
        'stufe: 1',
        '---',
        ':::solution',
        'Loesung',
        ':::',
        '',
        '## Karte',
        'Frage: F',
        'Antwort: A',
      ].join('\n'),
    );
    expect(file.problems).toEqual([]);
    expect(file.info?.body).toBe(':::solution\nLoesung\n:::');
    expect(file.cards).toHaveLength(1);
  });
});
