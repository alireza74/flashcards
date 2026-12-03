import { diagramToPlain, parseDiagram } from './diagram';
import { parseRichText, richTextToPlain } from './rich-text';

const SOURCE = [
  'Auftrag (SD/MM) | Lieferung (LE)',
  '',
  'Freight Unit : nach **FUB**-Regel',
  '> Planung',
  'Freight Order | Freight Booking',
].join('\n');

describe('Ablaufdiagramm', () => {
  it('liest Schritte, Kaesten nebeneinander, Notiz und Pfeilbeschriftung', () => {
    const { steps } = parseDiagram(SOURCE);
    expect(steps).toHaveLength(3);
    expect(steps[0]).toEqual({
      boxes: [
        { title: [{ text: 'Auftrag (SD/MM)' }], note: null },
        { title: [{ text: 'Lieferung (LE)' }], note: null },
      ],
      arrowLabel: null,
    });
    expect(steps[1].boxes[0].note).toEqual([{ text: 'nach ' }, { text: 'FUB', bold: true }, { text: '-Regel' }]);
    expect(steps[1].arrowLabel).toBeNull();
    expect(steps[2].arrowLabel).toEqual([{ text: 'Planung' }]);
  });

  it('Pfeilbeschriftung vor dem ersten und nach dem letzten Schritt faellt weg', () => {
    const { steps } = parseDiagram('> vorne\nA\nB\n> hinten');
    expect(steps.map((s) => s.arrowLabel)).toEqual([null, null]);
  });

  it('SAP-Namen mit Doppelpunkt ohne Leerzeichen bleiben im Titel', () => {
    const { steps } = parseDiagram('`/SCMTMS/IF_TOR_C=>SC_NODE-ROOT`|x');
    expect(steps[0].boxes).toHaveLength(1);
  });

  it('wird als Block im Text erkannt; leeres Diagramm bleibt Codeblock', () => {
    const blocks = parseRichText('Ablauf:\n```diagram\n' + SOURCE + '\n```');
    expect(blocks.map((b) => b.type)).toEqual(['paragraph', 'diagram']);
    expect(parseRichText('```diagram\n\n```').map((b) => b.type)).toEqual(['code']);
  });

  it('reiner Text fuer Bildschirmleser', () => {
    expect(diagramToPlain(parseDiagram(SOURCE))).toBe(
      'Auftrag (SD/MM) / Lieferung (LE) -> Freight Unit (nach FUB-Regel) -> Planung: Freight Order / Freight Booking',
    );
    expect(richTextToPlain('```diagram\nA\nB\n```')).toBe('A -> B');
  });
});
