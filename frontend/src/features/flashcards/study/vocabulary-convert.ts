// Old vocabulary note (field "word" with article / "sich", field "meaning" with one line per meaning,
// study/vocabulary.ts) -> structured fields (study/vocabulary-fields.ts). Pure logic, used by the file
// converter (scripts/convert-word-files.ts) and later by the cloud conversion (words:convert).
//
// Rules (nothing is guessed; whatever does not fit is kept as text and reported as an issue):
// - word "der|die|das[/...] Xyz" (one capitalised word)  -> article + word, word class noun
// - word "sich xyz" (one word)                          -> word without "sich", government "sich", verb
// - several words without leading article               -> word class phrase, word unchanged (with "sich")
// - article + several words with verb forms ("die Frist einhalten") -> phrase, word unchanged; without: issue
// - one lowercase word                                   -> verb if the forms are verb forms, else no class
// - forms of meaning 1:
//     "die Filiale, die Filialen" (first part = old word)   -> plural "Filialen"
//     "(nur Singular|ohne Plural|kein Plural)"              -> plural "kein Plural"
//     "(Plural|nur Plural)"                                 -> plural "nur Plural"
//     a known style after a comma ("(nur Plural, umgangssprachlich)") -> style
//     "..., hat/ist ..." or "hat/ist ..."                   -> forms (unchanged)
//     anything else                                         -> note of meaning 1 + issue
// - forms of meaning 2/3: dropped if equal to those of meaning 1, else note of that meaning (phrase or own
//   plural, by design)
// - more than MAX_SENSES meanings, a meaning without translation, an article with more words: issue

import { formatArticles, MAX_SENSES, PLURAL_NONE, PLURAL_ONLY, senseKey, type WordClass } from './vocabulary-fields';
import { parseMeanings } from './vocabulary';

/** Style values the converter recognises in old forms (German, as stored). */
export const KNOWN_STYLES = ['umgangssprachlich', 'gehoben', 'veraltet', 'abwertend', 'fachsprachlich'] as const;

export type ConvertedVocabulary = {
  /** New fields (only non-empty values); "meaning" and "example" are not part of it */
  fields: Record<string, string>;
  /** Reasons why the result needs a look by hand; empty = clear */
  issues: string[];
};

const ARTICLE_WORD = /^((?:der|die|das)(?:\/(?:der|die|das))*) (\S.*)$/;
const NOUN = /^[A-ZÄÖÜ]\S*$/;
const LOWER_WORD = /^[a-zäöüß][^\s]*$/;
const SICH_VERB = /^sich ([a-zäöüß]\S*)$/;
const PLURAL_FORM = /^(.+?), die (\S.*)$/;
const PAREN = /^(?:(.+?) )?\(([^)]+)\)$/;
const VERB_FORMS = /(^|, )(hat|ist) \S/;
const NONE_MARKERS = ['nur Singular', 'ohne Plural', 'kein Plural'];
const ONLY_MARKERS = ['Plural', 'nur Plural'];

type Head = {
  article: string;
  word: string;
  wordClass: WordClass | '';
  government: string;
  /** article in front of several words: a verb phrase if verb forms follow, else unclear */
  articlePhrase?: boolean;
};

function parseHead(oldWord: string, issues: string[]): Head {
  const word = oldWord.replace(/\s+/g, ' ').trim();
  const withArticle = ARTICLE_WORD.exec(word);
  if (withArticle) {
    if (NOUN.test(withArticle[2])) {
      const article = formatArticles(withArticle[1].split('/'));
      return { article, word: withArticle[2], wordClass: 'noun', government: '' };
    }
    return { article: '', word, wordClass: '', government: '', articlePhrase: true };
  }
  const sich = SICH_VERB.exec(word);
  if (sich) return { article: '', word: sich[1], wordClass: 'verb', government: 'sich' };
  if (word.includes(' ')) return { article: '', word, wordClass: 'phrase', government: '' };
  if (!LOWER_WORD.test(word)) issues.push('Grossgeschriebenes Wort ohne Artikel');
  return { article: '', word, wordClass: '', government: '' };
}

type WordInfo = { plural?: string; forms?: string; style?: string; isVerb?: boolean };

/** Forms of meaning 1 -> word level; null = not recognised. */
function parseWordForms(forms: string, oldWord: string, head: Head): WordInfo | null {
  const paren = PAREN.exec(forms);
  if (paren && (!paren[1] || paren[1] === oldWord)) {
    const [marker, ...rest] = paren[2].split(',').map((p) => p.trim());
    const style = rest.join(', ');
    if (rest.length > 1 || (style && !(KNOWN_STYLES as readonly string[]).includes(style))) return null;
    if (NONE_MARKERS.includes(marker)) return { plural: PLURAL_NONE, style };
    if (ONLY_MARKERS.includes(marker)) return { plural: PLURAL_ONLY, style };
    return null;
  }
  const plural = PLURAL_FORM.exec(forms);
  if (plural && head.wordClass === 'noun') {
    return plural[1] === oldWord ? { plural: plural[2].trim() } : null;
  }
  if (VERB_FORMS.test(forms) && head.wordClass !== 'noun' && !forms.includes(': ')) {
    return { forms, isVerb: true };
  }
  return null;
}

export function convertLegacyVocabulary(oldWord: string, meaning: string): ConvertedVocabulary {
  const issues: string[] = [];
  const word = oldWord.replace(/\s+/g, ' ').trim();
  const head = parseHead(word, issues);
  const meanings = parseMeanings(meaning);
  const fields: Record<string, string> = {};
  const set = (key: string, value: string | undefined) => {
    if (value && value.trim()) fields[key] = value.trim();
  };

  let wordClass = head.wordClass;
  const firstForms = meanings[0]?.forms ?? '';
  let firstNote = '';
  if (firstForms) {
    const info = parseWordForms(firstForms, word, head);
    if (info) {
      set('plural', info.plural);
      set('forms', info.forms);
      set('style', info.style);
      if (info.isVerb && wordClass === '') wordClass = head.articlePhrase ? 'phrase' : 'verb';
    } else {
      firstNote = firstForms;
      issues.push(`Formen nicht erkannt: "${firstForms}"`);
    }
  }

  if (head.articlePhrase && wordClass === '') issues.unshift('Artikel vor mehreren Woertern');
  set('article', head.article);
  set('word', head.word);
  set('word_class', wordClass);
  set('government', head.government);

  if (meanings.length === 0) issues.push('keine Bedeutung');
  if (meanings.length > MAX_SENSES) issues.push(`${meanings.length} Bedeutungen (hoechstens ${MAX_SENSES})`);
  meanings.forEach((m, i) => {
    const n = i + 1;
    if (n > MAX_SENSES) return;
    if (!m.translation) issues.push(`Bedeutung ${n} ohne Uebersetzung`);
    const note = n === 1 ? firstNote : m.forms && m.forms !== firstForms ? m.forms : '';
    set(senseKey(n, 'note'), note);
    set(senseKey(n, 'translation'), m.translation);
    set(senseKey(n, 'example'), m.example);
  });
  return { fields, issues };
}
