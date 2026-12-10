import { CARD_PARTS, isPartVisible, parseHiddenCardParts, visibleFields } from './card-parts';
import { isRtl, parseMeaningLine, parseMeanings } from './vocabulary';

describe('parseMeaningLine', () => {
  it('splits forms, translation and example', () => {
    expect(parseMeaningLine('- erbrach, hat erbrochen: استفراغ کردن *Er erbrach alles.*')).toEqual({
      forms: 'erbrach, hat erbrochen',
      translation: 'استفراغ کردن',
      example: 'Er erbrach alles.',
    });
  });

  it('works without forms', () => {
    expect(parseMeaningLine('- بی‌حال، بی‌رمق *Ich fühle mich schlapp.*')).toEqual({
      forms: '',
      translation: 'بی‌حال، بی‌رمق',
      example: 'Ich fühle mich schlapp.',
    });
  });

  it('keeps a colon inside the forms (last ": " before the right-to-left text)', () => {
    expect(
      parseMeaningLine('- wandte, hat gewandt (auch: wendete, hat gewendet): به کسی مراجعه کردن *An wen?*').forms,
    ).toBe('wandte, hat gewandt (auch: wendete, hat gewendet)');
    expect(parseMeaningLine('- nahm wahr, hat wahrgenommen: einen Termin wahrnehmen: حاضر شدن *X*')).toEqual({
      forms: 'nahm wahr, hat wahrgenommen: einen Termin wahrnehmen',
      translation: 'حاضر شدن',
      example: 'X',
    });
  });

  it('splits a left-to-right translation at the first ": "', () => {
    expect(parseMeaningLine('- went, has gone: gehen *She went home.*')).toEqual({
      forms: 'went, has gone',
      translation: 'gehen',
      example: 'She went home.',
    });
  });

  it('keeps a line without the pattern as plain text', () => {
    expect(parseMeaningLine('Geldinstitut')).toEqual({ forms: '', translation: 'Geldinstitut', example: '' });
  });
});

describe('parseMeanings', () => {
  it('returns one block per line and skips empty lines', () => {
    const meanings = parseMeanings('- die Bank, die Banken: بانک *Ich gehe zur Bank.*\n\n- die Bank, die Bänke: نیمکت *Er sitzt auf der Bank.*\r\n');
    expect(meanings.map((m) => m.forms)).toEqual(['die Bank, die Banken', 'die Bank, die Bänke']);
    expect(meanings.map((m) => m.translation)).toEqual(['بانک', 'نیمکت']);
  });
});

describe('isRtl', () => {
  it('detects right-to-left script', () => {
    expect(isRtl('بانک')).toBe(true);
    expect(isRtl('Geldinstitut')).toBe(false);
  });
});

describe('card parts', () => {
  it('shows everything when nothing is hidden', () => {
    expect(isPartVisible({}, 'vocabulary', 'forms')).toBe(true);
    expect(isPartVisible({}, null, 'forms')).toBe(true);
  });

  it('hides parts per note type only', () => {
    const hidden = { vocabulary: ['example'] };
    expect(isPartVisible(hidden, 'vocabulary', 'example')).toBe(false);
    expect(isPartVisible(hidden, 'knowledge', 'example')).toBe(true);
  });

  it('blanks hidden whole-field parts for the template', () => {
    const fields = { question: 'Q', answer: 'A', explanation: 'E', source: 'S' };
    expect(visibleFields(fields, 'knowledge', { knowledge: ['source'] })).toEqual({ ...fields, source: '' });
    expect(visibleFields(fields, 'basic', { knowledge: ['source'] })).toEqual(fields);
  });

  it('reads stored settings and drops unknown or broken values', () => {
    expect(parseHiddenCardParts('{"vocabulary":["forms","nope"],"other":["x"],"knowledge":"x"}')).toEqual({
      vocabulary: ['forms'],
    });
    expect(parseHiddenCardParts('not json')).toEqual({});
    expect(parseHiddenCardParts(null)).toEqual({});
  });

  it('has an i18n-ready key for every part', () => {
    for (const parts of Object.values(CARD_PARTS)) {
      expect(new Set(parts.map((p) => p.key)).size).toBe(parts.length);
    }
  });
});
