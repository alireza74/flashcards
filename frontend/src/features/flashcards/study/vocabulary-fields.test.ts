import { visibleFields } from './card-parts';
import { renderTemplate } from './render';
import {
  formatArticles,
  headword,
  parseArticles,
  readVocabulary,
  showsNounFields,
  toggleArticle,
  usedSenseCount,
} from './vocabulary-fields';
import {
  VOCABULARY_BACK,
  VOCABULARY_FRONT,
  VOCABULARY_REVERSE_BACK,
  VOCABULARY_REVERSE_FRONT,
} from '../db/system-note-types';

describe('articles', () => {
  it('reads and writes several articles in fixed order', () => {
    expect(parseArticles('das / der')).toEqual(['der', 'das']);
    expect(parseArticles('Die')).toEqual(['die']);
    expect(parseArticles('xyz')).toEqual([]);
    expect(parseArticles(undefined)).toEqual([]);
    expect(formatArticles(['das', 'der'])).toBe('der/das');
  });

  it('toggles one article', () => {
    expect(toggleArticle('', 'das')).toBe('das');
    expect(toggleArticle('das', 'der')).toBe('der/das');
    expect(toggleArticle('der/das', 'der')).toBe('das');
  });

  it('shows article and plural for nouns and for no word class', () => {
    expect(showsNounFields('')).toBe(true);
    expect(showsNounFields('noun')).toBe(true);
    expect(showsNounFields('verb')).toBe(false);
  });
});

describe('readVocabulary', () => {
  it('reads the new fields', () => {
    const view = readVocabulary({
      word: 'Teil',
      article: 'das/der',
      word_class: 'noun',
      plural: 'Teile',
      sense1_translation: 'بخش',
      sense1_example: 'Ein Teil fehlt.',
      sense3_note: 'zum Teil',
      sense3_translation: 'تا حدی',
      meaning: '- altes Feld: قدیمی',
    });
    expect(headword(view)).toBe('der/das Teil');
    expect(view.wordClass).toBe('noun');
    expect(view.legacy).toBe(false);
    expect(view.senses).toEqual([
      { note: '', translation: 'بخش', example: 'Ein Teil fehlt.' },
      { note: 'zum Teil', translation: 'تا حدی', example: '' },
    ]);
  });

  it('falls back to the old field "meaning" while no translation is filled', () => {
    const view = readVocabulary({ word: 'die Bank', meaning: '- die Bank, die Banken: بانک *Zur Bank.*' });
    expect(view.legacy).toBe(true);
    expect(headword(view)).toBe('die Bank');
    expect(view.senses).toEqual([{ note: 'die Bank, die Banken', translation: 'بانک', example: 'Zur Bank.' }]);
  });

  it('ignores an unknown word class', () => {
    expect(readVocabulary({ word: 'x', word_class: 'Nomen' }).wordClass).toBeNull();
  });

  it('counts the senses the editor opens', () => {
    expect(usedSenseCount({})).toBe(1);
    expect(usedSenseCount({ sense2_example: 'x' })).toBe(2);
    expect(usedSenseCount({ sense3_note: 'x' })).toBe(3);
  });
});

describe('vocabulary templates', () => {
  const converted = {
    word: 'ärgern',
    word_class: 'verb',
    government: 'sich über + Akk',
    forms: 'ärgerte, hat geärgert',
    sense1_translation: 'عصبانی شدن',
    sense1_example: 'Ich ärgere mich.',
    sense2_note: 'jemanden ärgern',
    sense2_translation: 'اذیت کردن',
    example: 'Ärgere dich nicht!',
  };

  it('renders the structured fields without empty lines', () => {
    expect(renderTemplate(VOCABULARY_FRONT, { word: 'Teil', article: 'der/das' })).toBe('der/das Teil');
    expect(renderTemplate(VOCABULARY_FRONT, converted)).toBe('ärgern\nsich über + Akk');
    expect(renderTemplate(VOCABULARY_BACK, converted)).toBe(
      'ärgerte, hat geärgert\n\nعصبانی شدن\nIch ärgere mich.\n\njemanden ärgern\nاذیت کردن\n\nÄrgere dich nicht!',
    );
    expect(renderTemplate(VOCABULARY_REVERSE_FRONT, converted)).toBe('عصبانی شدن\nاذیت کردن');
    expect(renderTemplate(VOCABULARY_REVERSE_BACK, converted)).toBe(
      'ärgern\nsich über + Akk\närgerte, hat geärgert\n\nÄrgere dich nicht!',
    );
  });

  it('shows the old field for notes that are not converted yet', () => {
    const old = { word: 'die Bank', meaning: '- بانک', example: '' };
    expect(renderTemplate(VOCABULARY_FRONT, old)).toBe('die Bank');
    expect(renderTemplate(VOCABULARY_BACK, old)).toBe('- بانک');
    expect(renderTemplate(VOCABULARY_REVERSE_FRONT, old)).toBe('- بانک');
    expect(renderTemplate(VOCABULARY_REVERSE_BACK, old)).toBe('die Bank');
  });

  it('blanks all sense examples when the part "example" is hidden', () => {
    const shown = visibleFields(converted, 'vocabulary', { vocabulary: ['example'] });
    expect(shown.sense1_example).toBe('');
    expect(shown.example).toBe('');
    expect(shown.sense1_translation).toBe('عصبانی شدن');
  });
});
