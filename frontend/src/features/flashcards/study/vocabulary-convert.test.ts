import { convertLegacyVocabulary } from './vocabulary-convert';

describe('convertLegacyVocabulary', () => {
  it('Nomen mit Plural, zweite Bedeutung mit Wendung', () => {
    const result = convertLegacyVocabulary(
      'die Filiale',
      '- die Filiale, die Filialen: شعبه *Die Filiale ist zu.*\n- auf dem Schlauch stehen: نفهمیدن *Ich stehe auf dem Schlauch.*',
    );
    expect(result.issues).toEqual([]);
    expect(result.fields).toEqual({
      article: 'die',
      word: 'Filiale',
      word_class: 'noun',
      plural: 'Filialen',
      sense1_translation: 'شعبه',
      sense1_example: 'Die Filiale ist zu.',
      sense2_note: 'auf dem Schlauch stehen',
      sense2_translation: 'نفهمیدن',
      sense2_example: 'Ich stehe auf dem Schlauch.',
    });
  });

  it('kein Plural, nur Plural mit Stil, mehrere Artikel', () => {
    expect(convertLegacyVocabulary('der Stoffwechsel', '- der Stoffwechsel (nur Singular): سوخت‌وساز').fields.plural).toBe(
      'kein Plural',
    );
    expect(convertLegacyVocabulary('die Didaktik', '- die Didaktik (kein Plural): آموزش').fields.plural).toBe('kein Plural');
    const only = convertLegacyVocabulary('die Klamotten', '- (nur Plural, umgangssprachlich): لباس');
    expect(only.fields).toMatchObject({ plural: 'nur Plural', style: 'umgangssprachlich' });
    expect(only.issues).toEqual([]);
    const two = convertLegacyVocabulary('der/die Angestellte', '- der/die Angestellte, die Angestellten: کارمند');
    expect(two.fields).toMatchObject({ article: 'der/die', word: 'Angestellte', plural: 'Angestellten' });
  });

  it('Verb mit Formen, sich-Verb, Wort ohne Formen', () => {
    expect(convertLegacyVocabulary('blasen', '- blies, hat geblasen: دمیدن').fields).toMatchObject({
      word: 'blasen',
      word_class: 'verb',
      forms: 'blies, hat geblasen',
    });
    expect(convertLegacyVocabulary('sich verirren', '- گم شدن').fields).toMatchObject({
      word: 'verirren',
      word_class: 'verb',
      government: 'sich',
    });
    const plain = convertLegacyVocabulary('nackt', '- برهنه *Er war nackt.*');
    expect(plain.fields.word_class).toBeUndefined();
    expect(plain.issues).toEqual([]);
  });

  it('Wendungen: Wort bleibt ganz', () => {
    expect(convertLegacyVocabulary('sich Zeit lassen', '- ließ sich Zeit, hat sich Zeit gelassen: عجله نکردن').fields).toMatchObject({
      word: 'sich Zeit lassen',
      word_class: 'phrase',
      forms: 'ließ sich Zeit, hat sich Zeit gelassen',
    });
    const article = convertLegacyVocabulary('die Frist einhalten', '- hielt ein, hat eingehalten: رعایت مهلت');
    expect(article.fields).toMatchObject({ word: 'die Frist einhalten', word_class: 'phrase' });
    expect(article.fields.article).toBeUndefined();
    expect(article.issues).toEqual([]);
  });

  it('unklar: verlustfrei, mit Grund', () => {
    const noun = convertLegacyVocabulary('der Krach um etwas', '- دعوا');
    expect(noun.fields).toMatchObject({ word: 'der Krach um etwas', sense1_translation: 'دعوا' });
    expect(noun.issues).toEqual(['Artikel vor mehreren Woertern']);
    const forms = convertLegacyVocabulary('löschen', '- den Durst löschen: رفع تشنگی');
    expect(forms.fields).toMatchObject({ sense1_note: 'den Durst löschen', sense1_translation: 'رفع تشنگی' });
    expect(forms.issues).toEqual(['Formen nicht erkannt: "den Durst löschen"']);
    const plural = convertLegacyVocabulary('der Heranwachsende', '- der/die Heranwachsende, die Heranwachsenden: نوجوان');
    expect(plural.fields.sense1_note).toBe('der/die Heranwachsende, die Heranwachsenden');
    expect(plural.issues).toHaveLength(1);
    expect(convertLegacyVocabulary('x', '- a\n- b\n- c\n- d').issues).toContain('4 Bedeutungen (hoechstens 3)');
  });
});
