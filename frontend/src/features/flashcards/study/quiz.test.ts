import { parseQuiz } from './quiz';
import { countQuizzes, findQuizProblems, parseRichText, richTextToPlain } from './rich-text';

const QUIZ = [
  ':::quiz',
  'Frage: Was erzeugt TM aus',
  'Auftraegen und Lieferungen?',
  '- [ ] Freight Orders',
  '- [x] **Freight Units**',
  '- [ ] Lieferungen',
  'Erklärung: Grundlage der `Planung`.',
  ':::',
].join('\n');

describe('Quizfrage', () => {
  it('liest Frage (mehrzeilig), Antworten mit Formatierung und Erklaerung', () => {
    const { quiz, problems } = parseQuiz(QUIZ.split('\n').slice(1, -1).join('\n'));
    expect(problems).toEqual([]);
    expect(quiz!.question).toEqual([{ text: 'Was erzeugt TM aus Auftraegen und Lieferungen?' }]);
    expect(quiz!.options.map((o) => o.correct)).toEqual([false, true, false]);
    expect(quiz!.options[1].text).toEqual([{ text: 'Freight Units', bold: true }]);
    expect(quiz!.explanation).toEqual([{ text: 'Grundlage der ' }, { text: 'Planung', code: true }, { text: '.' }]);
  });

  it('meldet Fehler: keine/zwei richtige, zu wenige Antworten, Frage fehlt', () => {
    expect(parseQuiz('Frage: A\n- [ ] x\n- [ ] y').problems).toEqual([
      'Quiz: 0 richtige Antworten markiert (genau eine mit [x])',
    ]);
    expect(parseQuiz('Frage: A\n- [x] x\n- [X] y').problems).toEqual([
      'Quiz: 2 richtige Antworten markiert (genau eine mit [x])',
    ]);
    expect(parseQuiz('Frage: A\n- [x] x').problems).toEqual(['Quiz: 1 Antworten (erlaubt 2 bis 6)']);
    expect(parseQuiz('- [x] x\n- [ ] y').problems).toEqual(['Quiz: "Frage:" fehlt']);
  });

  it('wird als Block erkannt und durchnummeriert, auch im Kasten; fehlerhaft = normaler Text', () => {
    const text = `${QUIZ}\n\n:::important\n${QUIZ}\n:::\n\n:::quiz\nFrage: kaputt\n- [ ] a\n:::`;
    const blocks = parseRichText(text);
    expect(blocks[0]).toMatchObject({ type: 'quiz', id: 0 });
    expect(blocks[1]).toMatchObject({ type: 'callout', blocks: [{ type: 'quiz', id: 1 }] });
    expect(blocks.slice(2).some((b) => b.type === 'quiz')).toBe(false);
    expect(countQuizzes(text)).toBe(2);
  });

  it('Probleme mit Zeilennummer; Quiz im Codeblock zaehlt nicht', () => {
    const text = `Text\n:::quiz\nFrage: A\n- [ ] a\n- [ ] b\n:::\n\`\`\`\n:::quiz\n\`\`\`\n:::quiz\nFrage: offen`;
    expect(findQuizProblems(text)).toEqual([
      'Zeile 2: Quiz: 0 richtige Antworten markiert (genau eine mit [x])',
      'Zeile 10: Quiz ohne schliessendes ":::"',
    ]);
    expect(findQuizProblems(QUIZ)).toEqual([]);
  });

  it('reiner Text: Frage und Antworten', () => {
    expect(richTextToPlain(QUIZ)).toBe(
      'Was erzeugt TM aus Auftraegen und Lieferungen?\n- Freight Orders\n- Freight Units\n- Lieferungen',
    );
  });
});
