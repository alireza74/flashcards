// Quizfrage im Lektionstext (Block ":::quiz" ... ":::", Erkennung in study/rich-text.ts):
//
//   :::quiz
//   Frage: Was erzeugt TM aus Auftraegen und Lieferungen?
//   - [ ] Freight Orders
//   - [x] Freight Units
//   Erklaerung: Freight Units sind die Grundlage der Planung.
//   :::
//
// Regeln: eine Frage je Block; 2 bis 6 Antworten; genau eine mit [x]. Frage und Erklaerung duerfen ueber
// mehrere Zeilen gehen (bis zur naechsten Antwort bzw. zum Ende). **fett** und `Code` wie im uebrigen Text.
// Ein fehlerhafter Block wird in der App als normaler Text gezeigt; parseQuiz nennt die Probleme
// (cards:check und cards:send melden sie).

// Gegenseitiger Import mit rich-text.ts ist unkritisch: beide nutzen die Funktionen erst beim Aufruf.
import { parseInline, type Inline } from './rich-text';

export type QuizOption = { text: Inline[]; correct: boolean };
export type Quiz = { question: Inline[]; options: QuizOption[]; explanation: Inline[] | null };

const QUESTION = /^\s*Frage\s*:\s*(.*)$/i;
const EXPLANATION = /^\s*Erkl(?:ae|ä)rung\s*:\s*(.*)$/i;
const OPTION = /^\s*[-*]\s*\[( |x|X)\]\s*(.*)$/;

export const QUIZ_MIN_OPTIONS = 2;
export const QUIZ_MAX_OPTIONS = 6;

export function parseQuiz(text: string): { quiz: Quiz | null; problems: string[] } {
  const question: string[] = [];
  const explanation: string[] = [];
  const options: { text: string; correct: boolean }[] = [];
  let part: 'none' | 'question' | 'options' | 'explanation' = 'none';
  const problems: string[] = [];

  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    if (line.trim() === '') continue;
    const q = QUESTION.exec(line);
    const o = OPTION.exec(line);
    const e = EXPLANATION.exec(line);
    if (q && part === 'none') {
      part = 'question';
      if (q[1].trim()) question.push(q[1].trim());
    } else if (o && part !== 'explanation') {
      part = 'options';
      options.push({ text: o[2].trim(), correct: o[1].toLowerCase() === 'x' });
    } else if (e && part === 'options') {
      part = 'explanation';
      if (e[1].trim()) explanation.push(e[1].trim());
    } else if (part === 'question') {
      question.push(line.trim());
    } else if (part === 'explanation') {
      explanation.push(line.trim());
    } else if (part === 'options' && options.length > 0) {
      // Fortsetzungszeile einer Antwort
      options[options.length - 1].text += ` ${line.trim()}`;
    } else {
      problems.push(`Quiz: Zeile "${line.trim().slice(0, 40)}" passt nicht (erst "Frage:", dann "- [ ]"/"- [x]")`);
    }
  }

  if (question.length === 0) problems.push('Quiz: "Frage:" fehlt');
  if (options.length < QUIZ_MIN_OPTIONS || options.length > QUIZ_MAX_OPTIONS) {
    problems.push(`Quiz: ${options.length} Antworten (erlaubt ${QUIZ_MIN_OPTIONS} bis ${QUIZ_MAX_OPTIONS})`);
  }
  const correct = options.filter((option) => option.correct).length;
  if (correct !== 1) problems.push(`Quiz: ${correct} richtige Antworten markiert (genau eine mit [x])`);
  if (options.some((option) => option.text === '')) problems.push('Quiz: leere Antwort');
  if (problems.length > 0) return { quiz: null, problems };

  return {
    quiz: {
      question: parseInline(question.join(' ')),
      options: options.map((option) => ({ text: parseInline(option.text), correct: option.correct })),
      explanation: explanation.length > 0 ? parseInline(explanation.join(' ')) : null,
    },
    problems,
  };
}
