import { dedupeKeyOf, parseLessonFile } from './lesson-file';
import { convertVocabularyFile } from './vocabulary-file-convert';
import { vocabularyQuestion, writeVocabularyCard } from './vocabulary-file';

const HEADER = ['---', 'bereich: Deutsch > Wortschatz > Test', 'art: vokabel', '---', ''];

describe('Vokabeldatei neues Format', () => {
  it('liest Felder, Bedeutungen mit Zusatz und Duplikat-Text', () => {
    const file = parseLessonFile(
      [
        ...HEADER,
        '## Karte',
        'Artikel: die',
        'Wort: Filiale',
        'Wortart: Nomen',
        'Plural: Filialen',
        'Stil: gehoben',
        'Synonyme: Zweigstelle',
        'Merkhilfe: Filia = Tochter',
        'Niveau: B2',
        'Schlagwörter: Bank',
        'Bedeutung:',
        '- شعبه *Die Filiale ist zu.*',
        '- [auf dem Schlauch stehen] نفهمیدن',
        '',
        '## Karte',
        'Wort: freuen',
        'Wortart: Verb',
        'Rektion: sich über + Akk',
        'Niveau: B1',
        'Bedeutung:',
        '- خوشحال شدن',
      ].join('\n'),
    );
    expect(file.problems).toEqual([]);
    const [noun, verb] = file.cards;
    expect(noun.vocabularyFields).toEqual({
      article: 'die',
      word: 'Filiale',
      word_class: 'noun',
      plural: 'Filialen',
      style: 'gehoben',
      synonyms: 'Zweigstelle',
      mnemonic: 'Filia = Tochter',
      sense1_translation: 'شعبه',
      sense1_example: 'Die Filiale ist zu.',
      sense2_note: 'auf dem Schlauch stehen',
      sense2_translation: 'نفهمیدن',
    });
    expect(noun.question).toBe('die Filiale');
    expect(noun.answer).toBe('');
    expect(noun.tags).toEqual(['Bank']);
    expect(verb.question).toBe('sich freuen');
  });

  it('meldet ungueltige Werte und fehlende Uebersetzung', () => {
    const file = parseLessonFile(
      [...HEADER, '## Karte', 'Artikel: dem', 'Wort: X', 'Wortart: Ding', 'Niveau: B2', 'Bedeutung:', '- *nur Beispiel*'].join('\n'),
    );
    expect(file.problems).toEqual([
      'Karte Zeile 6: Artikel "dem" ungueltig (der, die, das, mehrere mit /)',
      expect.stringContaining('Karte Zeile 6: Wortart "Ding" ungueltig'),
      'Karte Zeile 6: Bedeutung 1: Uebersetzung fehlt',
      'Karte Zeile 6: Bedeutung fehlt',
    ]);
  });

  it('altes Format bleibt wie bisher', () => {
    const file = parseLessonFile([...HEADER, '## Karte', 'Wort: die Bank', 'Niveau: B1', 'Bedeutung:', '- بانک'].join('\n'));
    expect(file.cards[0].vocabularyFields).toBeNull();
    expect(file.cards[0].question).toBe('die Bank');
    expect(file.cards[0].answer).toBe('- بانک');
  });

  it('Duplikat-Text wie das alte Wort', () => {
    expect(vocabularyQuestion({ article: 'der/das', word: 'Teil' })).toBe('der/das Teil');
    expect(vocabularyQuestion({ word: 'verirren', government: 'sich' })).toBe('sich verirren');
    expect(vocabularyQuestion({ word: 'sich Zeit lassen', word_class: 'phrase' })).toBe('sich Zeit lassen');
  });

  it('schreibt Wortart immer, leere Felder nicht', () => {
    expect(writeVocabularyCard({ fields: { word: 'nackt', sense1_translation: 'برهنه' }, level: 'B2', area: null, tags: [] })).toEqual([
      '## Karte',
      'Wort: nackt',
      'Wortart:',
      'Niveau: B2',
      'Bedeutung:',
      '- برهنه',
    ]);
  });
});

describe('convertVocabularyFile', () => {
  const OLD = [
    ...HEADER,
    '## Karte',
    'Wort: die Filiale',
    'Niveau: B2',
    'Bedeutung:',
    '- die Filiale, die Filialen: شعبه *Die Filiale ist zu.*',
    '',
    '## Karte',
    'Bereich: Deutsch > Wortschatz > Anders',
    'Wort: sich verirren',
    'Niveau: B2',
    'Schlagwörter: Weg',
    'Bedeutung:',
    '- گم شدن',
    '',
    '**Nicht aufgenommen:** nichts',
    '',
  ].join('\r\n');

  it('wandelt alte Karten um, Rest der Datei und Zeilenenden bleiben', () => {
    const result = convertVocabularyFile(OLD);
    expect(result.skipped).toBeNull();
    expect(result.kept).toEqual([]);
    expect(result.converted.map((c) => c.word)).toEqual(['die Filiale', 'sich verirren']);
    expect(result.text).toBe(
      [
        ...HEADER,
        '## Karte',
        'Artikel: die',
        'Wort: Filiale',
        'Wortart: Nomen',
        'Plural: Filialen',
        'Niveau: B2',
        'Bedeutung:',
        '- شعبه *Die Filiale ist zu.*',
        '',
        '## Karte',
        'Bereich: Deutsch > Wortschatz > Anders',
        'Wort: verirren',
        'Wortart: Verb',
        'Rektion: sich',
        'Niveau: B2',
        'Schlagwörter: Weg',
        'Bedeutung:',
        '- گم شدن',
        '',
        '**Nicht aufgenommen:** nichts',
        '',
      ].join('\r\n'),
    );
    // gleiche Duplikat-Schluessel wie vorher
    const before = parseLessonFile(OLD).cards.map((c) => dedupeKeyOf(c.question, 'de'));
    const after = parseLessonFile(result.text).cards.map((c) => dedupeKeyOf(c.question, 'de'));
    expect(after).toEqual(before);
    // zweiter Lauf aendert nichts
    const again = convertVocabularyFile(result.text);
    expect(again.text).toBe(result.text);
    expect(again.alreadyNew).toBe(2);
  });

  it('laesst Karten mit mehr als 3 Bedeutungen alt, ueberspringt Fachkarten', () => {
    const many = [...HEADER, '## Karte', 'Wort: x', 'Niveau: B2', 'Bedeutung:', '- a', '- b', '- c', '- d', ''].join('\n');
    const result = convertVocabularyFile(many);
    expect(result.text).toBe(many);
    expect(result.kept).toHaveLength(1);
    expect(convertVocabularyFile('---\nbereich: A\nlektion: L\n---\n\n## Karte\nFrage: a\nAntwort: b\n').skipped).toBe(
      'keine Vokabeldatei',
    );
  });
});
