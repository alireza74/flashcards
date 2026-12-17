// Lektionsdatei (Format: docs/fachkarten-prompt.md) lesen und den Sendeplan bauen.
// Reine Logik ohne Datenbank und ohne App-Abhaengigkeiten - genutzt vom Sende-Skript
// (frontend/scripts/send-cards.ts) und von den Tests.
//
// Aufbau einer Datei:
//   ---                         Kopf: bereich, lektion, datum; fuer eine Lektion mit Text dazu nummer, stufe
//                               (Tageslektion: nummer D + Datum, z. B. D20261203; stufe entfaellt)
//   bereich: SAP TM > Planung         (optional quellen)
//   lektion: T012 BOPF lesen
//   nummer: T012
//   stufe: 1
//   ---
//   # Lernziel                  Lektionstext (eigenes Markdown, auch mit #-Ueberschriften):
//   ...                         alles zwischen Kopf und der ersten "## Karte"
//   ## Karte                    je Karte; Felder Bereich (optional), Frage, Antwort, Erklaerung, Quelle
//   Frage: ...                  Inhalt in derselben Zeile und/oder den Zeilen darunter
//   Art: erklaeren              optional: Erklaerkarte (Schlagwort "erklaeren", Punkt 29); sonst normale Fachkarte
// Feldnamen und "## Karte" in Codebloecken zaehlen nicht (```...```).
// Ohne Lektionstext: nur Karten, wie vor dem Baustein "Lektionen".
// Vokabeldatei (Kopf "art: vokabel", optional "sprache: de"; "lektion" entfaellt): je Karte Wort, Niveau,
// Bedeutung, optional Beispiel und Schlagwoerter (Komma); kein Lektionstext (docs/lernen/20-karten-senden.md).
// Vokabelkarten im neuen Format (Artikel, Wortart, Plural, ... je eigene Zeile): send/vocabulary-file.ts.

import { normalizeDedupeKey } from '../data/dedupe-key';
import { localImageProblem } from '../study/lesson-images';
import { findImageRefs, findQuizProblems } from '../study/rich-text';
import { MAX_SENSES, senseKey } from '../study/vocabulary-fields';
import { NEW_FORMAT_LABELS, readVocabularyFields, vocabularyQuestion } from './vocabulary-file';

export type LessonCard = {
  /** Zeile von "## Karte" (fuer Meldungen) */
  line: number;
  areaPath: string[];
  question: string;
  answer: string;
  explanation: string;
  source: string;
  /** Niveau A1-C2 (only vocabulary files), null = none */
  level: string | null;
  /** Schlagwoerter without spaces: vocabulary files; knowledge files only "erklaeren" (line "Art: erklaeren") */
  tags: string[];
  /**
   * Vocabulary card in the new format: note fields (article, word, word_class, sense1_translation, ...);
   * question is then the duplicate text ("die Filiale"), answer is empty. null = old format / knowledge card.
   */
  vocabularyFields?: Record<string, string> | null;
  /** Card's own "Bereich" text as written (null = header area); the file converter writes it back */
  areaText?: string | null;
};

/** Card kind of a file: knowledge = Fachkarte (default), vocabulary = Vokabel (header "art: vokabel"). */
export type FileKind = 'knowledge' | 'vocabulary';

export type LessonTrack = 'process' | 'technical' | 'daily';

/** Lektion mit Text (nur wenn die Datei einen Lektionstext hat). */
export type LessonInfo = {
  /** Nummer im Lehrplan, z. B. P001 / T001, oder Tageslektion D20261203 (Grossbuchstaben) */
  code: string;
  /** P = Prozess, T = Technik, D = Tageslektion */
  track: LessonTrack;
  level: 1 | 2 | 3;
  /** Lektionsname ohne vorangestellte Nummer */
  title: string;
  body: string;
  sources: string | null;
  /** Zahl aus der Nummer (P012 -> 12, D20261203 -> 20261203), Reihenfolge in der Liste */
  position: number;
  /** Bereich der Lektion (aus dem Kopf) */
  areaPath: string[];
};

export type LessonFile = {
  kind: FileKind;
  /** Language of vocabulary notes (header "sprache", default de); null for knowledge files */
  lang: string | null;
  lesson: string;
  date: string | null;
  info: LessonInfo | null;
  cards: LessonCard[];
  problems: string[];
};

const CARD_START = /^##\s*Karte\b/i;
const FIELD = /^(Bereich|Frage|Antwort|Erkl(?:ä|ae)rung|Quelle|Art)\s*:\s?(.*)$/i;
// "Art" of a knowledge card: only explain cards (tag EXPLAIN_TAG in data/notes.ts)
const EXPLAIN_KIND = /^erkl(?:ä|ae)ren$/i;
const EXPLAIN_TAG = 'erklaeren';
// Vocabulary files (art: vokabel): Wort -> question, Bedeutung -> answer, Beispiel -> explanation
const VOCABULARY_FIELD =
  /^(Bereich|Artikel|Wort|Wortart|Plural|Formen|Rektion|Stil|Synonyme|Merkhilfe|Niveau|Bedeutung|Beispiel|Schlagw(?:ö|oe)rter)\s*:\s?(.*)$/i;
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const LANG = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const FENCE = /^\s*```/;
const LESSON_CODE = /^([PT])(\d{1,4})$/i;
// Tageslektion: D + Datum JJJJMMTT
const DAILY_CODE = /^D(\d{4})(\d{2})(\d{2})$/i;
// Vorangestellte Nummer im Lektionsnamen ("T012 BOPF lesen", "D20261203 Heute gelernt")
const CODE_PREFIX = /^(?:[PT]\d{1,4}|D\d{8})\s+/i;

/** Echtes Kalenderdatum? (D20260231 ist keins) */
function isRealDate(year: number, month: number, day: number): boolean {
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
// Zusammenfassung der Sitzung nach den Karten ("**Nicht aufgenommen:** ...") gehoert nicht zur letzten Karte
const END_OF_CARDS = /^\*\*(Nicht aufgenommen|Anzahl)/i;

// new vocabulary labels keep their lowercase label as name ('artikel', 'wortart', ...)
type FieldName = 'area' | 'question' | 'answer' | 'explanation' | 'source' | 'level' | 'tags' | 'kind' | string;

function fieldName(label: string): FieldName {
  const lower = label.toLowerCase();
  if (NEW_FORMAT_LABELS.includes(lower)) return lower;
  if (lower === 'bereich') return 'area';
  if (lower === 'art') return 'kind';
  if (lower === 'wort') return 'question';
  if (lower === 'bedeutung') return 'answer';
  if (lower === 'beispiel') return 'explanation';
  if (lower === 'niveau') return 'level';
  if (lower.startsWith('schlagw')) return 'tags';
  if (lower === 'frage') return 'question';
  if (lower === 'antwort') return 'answer';
  if (lower === 'quelle') return 'source';
  return 'explanation';
}

export function parseAreaPath(text: string): string[] {
  return text
    .split('>')
    .map((part) => part.trim())
    .filter((part) => part !== '');
}

/** Leere Zeilen am Anfang und Ende weg, Inhalt sonst unveraendert (Einrueckung in Code bleibt). */
function trimBlock(lines: string[]): string {
  let start = 0;
  let end = lines.length;
  while (start < end && lines[start].trim() === '') start++;
  while (end > start && lines[end - 1].trim() === '') end--;
  return lines
    .slice(start, end)
    .map((line) => line.replace(/\s+$/, ''))
    .join('\n');
}

export function parseLessonFile(text: string): LessonFile {
  let lines = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');

  // Aus dem Chat kopiert: aeusserer Rahmen ```` ... ```` weg
  const first = lines.findIndex((line) => line.trim() !== '');
  if (first !== -1 && /^````/.test(lines[first].trim())) {
    const last = lines.map((line) => line.trim()).lastIndexOf('````');
    lines = lines.slice(first + 1, last > first ? last : undefined);
  }

  const problems: string[] = [];
  const header: Record<string, string> = {};
  let index = 0;
  while (index < lines.length && lines[index].trim() === '') index++;
  if (lines[index]?.trim() === '---') {
    const close = lines.findIndex((line, i) => i > index && line.trim() === '---');
    if (close === -1) {
      problems.push('Kopf: schliessendes --- fehlt');
    } else {
      for (const line of lines.slice(index + 1, close)) {
        const match = /^\s*([a-zäöü]+)\s*:\s*(.*)$/i.exec(line);
        if (match) header[match[1].toLowerCase()] = match[2].trim();
      }
      index = close + 1;
    }
  }
  const headerArea = parseAreaPath(header.bereich ?? '');
  const art = (header.art ?? '').toLowerCase();
  const kind: FileKind = art === 'vokabel' ? 'vocabulary' : 'knowledge';
  if (art && art !== 'vokabel' && art !== 'fachkarte')
    problems.push(`Kopf: art "${header.art}" ungueltig (vokabel oder fachkarte)`);
  const vocabulary = kind === 'vocabulary';
  const lang = vocabulary ? (header.sprache || 'de').toLowerCase() : null;
  if (lang !== null && !LANG.test(lang)) problems.push(`Kopf: sprache "${header.sprache}" ungueltig (z. B. de)`);
  // vocabulary files need no "lektion": the label is the last part of the area path (the section)
  const lesson = header.lektion ?? (vocabulary ? (headerArea[headerArea.length - 1] ?? '') : '');
  if (!lesson) problems.push(vocabulary ? 'Kopf: "bereich" fehlt' : 'Kopf: "lektion" fehlt');
  const fieldPattern = vocabulary ? VOCABULARY_FIELD : FIELD;
  const questionLabel = vocabulary ? 'Wort' : 'Frage';
  const answerLabel = vocabulary ? 'Bedeutung' : 'Antwort';

  // Lektionstext: vom Kopf bis zur ersten "## Karte" ausserhalb eines Codeblocks
  let bodyEnd = index;
  for (let inBodyCode = false; bodyEnd < lines.length; bodyEnd++) {
    if (!inBodyCode && CARD_START.test(lines[bodyEnd])) break;
    if (FENCE.test(lines[bodyEnd])) inBodyCode = !inBodyCode;
  }
  const body = trimBlock(lines.slice(index, bodyEnd));
  index = bodyEnd;
  if (vocabulary && body) problems.push('Vokabeldatei: kein Lektionstext erlaubt (nur "## Karte")');
  const info = body && !vocabulary ? readLessonInfo(header, lesson, headerArea, body, problems) : null;

  const cards: LessonCard[] = [];
  let current: { line: number; fields: Partial<Record<FieldName, string[]>> } | null = null;
  let field: FieldName | null = null;
  let inCode = false;

  const finish = () => {
    if (!current) return;
    const get = (name: FieldName) => trimBlock(current!.fields[name] ?? []);
    const areaText = get('area');
    const newFormat = vocabulary && NEW_FORMAT_LABELS.some((label) => current!.fields[label] !== undefined);
    let vocabularyFields: Record<string, string> | null = null;
    if (newFormat) {
      const raw: Record<string, string> = { wort: get('question'), bedeutung: get('answer') };
      for (const label of NEW_FORMAT_LABELS) raw[label] = get(label);
      const fieldProblems: string[] = [];
      vocabularyFields = readVocabularyFields(raw, fieldProblems);
      for (const problem of fieldProblems) problems.push(`Karte Zeile ${current!.line}: ${problem}`);
    }
    const card: LessonCard = {
      line: current.line,
      areaPath: areaText ? parseAreaPath(areaText) : headerArea,
      question: vocabularyFields ? vocabularyQuestion(vocabularyFields) : get('question'),
      answer: vocabularyFields ? '' : get('answer'),
      explanation: get('explanation'),
      source: get('source'),
      level: get('level').toUpperCase() || null,
      tags: vocabulary
        ? get('tags')
            .split(',')
            .map((tag) => tag.trim().replace(/\s+/g, '_'))
            .filter((tag) => tag !== '')
        : EXPLAIN_KIND.test(get('kind'))
          ? [EXPLAIN_TAG]
          : [],
      vocabularyFields,
      areaText: areaText || null,
    };
    const kindText = get('kind');
    if (kindText && !vocabulary && !EXPLAIN_KIND.test(kindText))
      problems.push(`Karte Zeile ${current.line}: Art "${kindText}" ungueltig (nur erklaeren)`);
    if (!card.question) problems.push(`Karte Zeile ${card.line}: ${questionLabel} fehlt`);
    if (vocabularyFields) {
      const hasTranslation = Array.from({ length: MAX_SENSES }, (_, i) => vocabularyFields![senseKey(i + 1, 'translation')]);
      if (!hasTranslation.some(Boolean)) problems.push(`Karte Zeile ${card.line}: ${answerLabel} fehlt`);
    } else if (!card.answer) problems.push(`Karte Zeile ${card.line}: ${answerLabel} fehlt`);
    if (vocabulary && !card.level) problems.push(`Karte Zeile ${card.line}: Niveau fehlt`);
    if (card.level && !LEVELS.includes(card.level))
      problems.push(`Karte Zeile ${card.line}: Niveau "${card.level}" ungueltig (A1 bis C2)`);
    if (card.areaPath.length === 0) problems.push(`Karte Zeile ${card.line}: Bereich fehlt (Kopf oder Karte)`);
    cards.push(card);
    current = null;
  };

  for (; index < lines.length; index++) {
    const line = lines[index];
    if (!inCode && CARD_START.test(line)) {
      finish();
      current = { line: index + 1, fields: {} };
      field = null;
      continue;
    }
    if (!inCode && (END_OF_CARDS.test(line) || /^#/.test(line))) {
      // andere Ueberschrift oder Zusammenfassung: Karte endet, Text bis zur naechsten Karte ignorieren
      finish();
      field = null;
      continue;
    }
    if (!current) continue;
    const match = inCode ? null : fieldPattern.exec(line);
    if (match) {
      field = fieldName(match[1]);
      current.fields[field] = [...(current.fields[field] ?? []), match[2]];
      continue;
    }
    if (FENCE.test(line)) inCode = !inCode;
    if (field) current.fields[field]!.push(line);
  }
  finish();

  if (body) for (const problem of findQuizProblems(body)) problems.push(`Lektionstext ${problem}`);
  for (const ref of fileImageRefs(body, cards)) {
    const problem = localImageProblem(ref.src);
    if (problem) problems.push(`${ref.where}: ${problem}`);
  }

  if (cards.length === 0 && !body) problems.push('keine Karte gefunden ("## Karte")');
  return { kind, lang, lesson, date: header.datum || null, info, cards, problems };
}

export type FileImageRef = { src: string; caption: string; where: string };

function fileImageRefs(body: string, cards: LessonCard[]): FileImageRef[] {
  const refs: FileImageRef[] = findImageRefs(body).map((ref) => ({ ...ref, where: `Lektionstext Zeile ${ref.line}` }));
  for (const card of cards) {
    for (const text of [card.question, card.answer, card.explanation]) {
      for (const ref of findImageRefs(text)) refs.push({ ...ref, where: `Karte Zeile ${card.line}` });
    }
  }
  return refs;
}

/** Alle Bilder einer Lektionsdatei (Lektionstext und Karten), fuer cards:check und cards:send. */
export function lessonImageRefs(file: LessonFile): FileImageRef[] {
  return fileImageRefs(file.info?.body ?? '', file.cards);
}

/** Kopfangaben der Lektion pruefen (nur bei vorhandenem Lektionstext). */
function readLessonInfo(
  header: Record<string, string>,
  lesson: string,
  areaPath: string[],
  body: string,
  problems: string[],
): LessonInfo | null {
  const before = problems.length;
  const nummer = header.nummer ?? '';
  const daily = DAILY_CODE.exec(nummer);
  const code = daily ? null : LESSON_CODE.exec(nummer);
  if (!nummer) problems.push('Kopf: "nummer" fehlt (Lektionstext vorhanden, z. B. nummer: P001)');
  else if (daily && !isRealDate(Number(daily[1]), Number(daily[2]), Number(daily[3])))
    problems.push(`Kopf: nummer "${nummer}" ist kein gueltiges Datum (D + JJJJMMTT, z. B. D20261203)`);
  else if (!daily && !code)
    problems.push(`Kopf: nummer "${nummer}" ungueltig (P oder T und Zahl, z. B. P001, oder D + Datum, z. B. D20261203)`);
  // Tageslektion: keine Stufe (gespeichert als 1); eine angegebene Stufe muss trotzdem gueltig sein
  const level = header.stufe ? Number(header.stufe) : daily ? 1 : NaN;
  if (!header.stufe && !daily) problems.push('Kopf: "stufe" fehlt (Lektionstext vorhanden, 1 bis 3)');
  else if (![1, 2, 3].includes(level)) problems.push(`Kopf: stufe "${header.stufe}" ungueltig (1 bis 3)`);
  if (areaPath.length === 0) problems.push('Kopf: "bereich" fehlt (fuer die Lektion)');
  if (problems.length > before || (!daily && !code)) return null;

  // "T012 BOPF lesen" -> Titel "BOPF lesen" (eine vorangestellte Nummer faellt weg)
  const title = lesson.replace(CODE_PREFIX, '').trim() || lesson;
  const track: LessonTrack = daily ? 'daily' : code![1].toUpperCase() === 'P' ? 'process' : 'technical';
  return {
    code: nummer.toUpperCase(),
    track,
    level: level as 1 | 2 | 3,
    title: title.slice(0, 200),
    body,
    sources: header.quellen ? header.quellen.slice(0, 2000) : null,
    position: daily ? Number(`${daily[1]}${daily[2]}${daily[3]}`) : Number(code![2]),
    areaPath,
  };
}

// ---------------------------------------------------------------------------
// Sendeplan: welche Bereiche fehlen, welche Karten sind neu, welche gibt es schon
// ---------------------------------------------------------------------------

export type ExistingDeck = { id: string; parent_id: string | null; name: string; tier?: DeckTier | null };

export type PlannedDeck = {
  id: string;
  parent_id: string | null;
  name: string;
  path: string[];
  tier: DeckTier | null;
  position: number;
};

type DeckTier = 'department' | 'shelf' | 'book' | 'chapter' | 'section';

const TIER_BELOW: Record<DeckTier, DeckTier> = {
  department: 'shelf',
  shelf: 'book',
  book: 'chapter',
  chapter: 'section',
  section: 'section',
};

// Where the first name of an area path is looked for: top level first, then the library levels
// (after the library move "SAP TM" is a book, "Tageslektionen" a chapter).
const START_ORDER: (DeckTier | null)[] = [null, 'department', 'shelf', 'book', 'chapter', 'section'];

export type ExistingLesson = { id: string; deck_id: string; code: string };

/**
 * Lektion anlegen (isNew) oder vorhandene mit gleicher Nummer im selben Bereich aktualisieren.
 * deckId: the section deck of the lesson (one lesson per section, below the area of the lesson).
 */
export type PlannedLesson = { id: string; isNew: boolean; deckId: string; info: LessonInfo };

export type PlannedNote = {
  noteId: string;
  /** Lektion der Datei (null = Datei ohne Lektionstext) */
  lessonId: string | null;
  cardId: string;
  deckId: string;
  dedupeKey: string;
  tag: string;
  lesson: string;
  card: LessonCard;
  kind: FileKind;
  /** Language of the note (vocabulary), null for knowledge cards */
  lang: string | null;
};

export type SkippedCard = { card: LessonCard; lesson: string; reason: 'exists' | 'twice' };

export type SendPlan = {
  newDecks: PlannedDeck[];
  lessons: PlannedLesson[];
  notes: PlannedNote[];
  skipped: SkippedCard[];
};

/** Kennzeichen (Tag) aus dem Lektionsnamen: ohne Leerzeichen, wie bei Anki. */
export function lessonTag(lesson: string): string {
  return `lektion::${lesson.trim().replace(/\s+/g, '_')}`.slice(0, 100);
}

export function dedupeKeyOf(question: string, lang: string | null = null): string {
  return normalizeDedupeKey(question, lang).slice(0, 500);
}

/** Key of a vocabulary note in the set of existing keys: language and dedupe key ("de|bank"). */
export function vocabularyKey(lang: string, dedupeKey: string): string {
  return `${lang}|${dedupeKey}`;
}

/** Deck ids of the given decks and all decks below them (e.g. the book "Anki-Altbestand"). */
export function subtreeIds(decks: Pick<ExistingDeck, 'id' | 'parent_id'>[], rootIds: string[]): Set<string> {
  const ids = new Set(rootIds);
  for (let grew = true; grew; ) {
    grew = false;
    for (const deck of decks) {
      if (deck.parent_id !== null && ids.has(deck.parent_id) && !ids.has(deck.id)) {
        ids.add(deck.id);
        grew = true;
      }
    }
  }
  return ids;
}

// Book of the old Anki deck: its words are rewritten as new vocabulary cards (not a duplicate, not deleted by
// cards:delete; the book is deleted as a whole later)
const OLD_ANKI_BOOK = 'anki-altbestand';

/** Deck ids of the book "Anki-Altbestand" and all decks below it. */
export function oldAnkiBookIds(decks: ExistingDeck[]): Set<string> {
  const roots = decks.filter((deck) => deck.name.trim().toLowerCase() === OLD_ANKI_BOOK).map((deck) => deck.id);
  return subtreeIds(decks, roots);
}

export function planSend(
  files: (Pick<LessonFile, 'lesson' | 'cards'> & {
    info?: LessonInfo | null;
    kind?: FileKind;
    lang?: string | null;
  })[],
  existingDecks: ExistingDeck[],
  existingKeys: ReadonlySet<string>,
  newId: () => string,
  existingLessons: ExistingLesson[] = [],
  /** Existing vocabulary notes as vocabularyKey ("de|bank"); existingKeys covers notes without language */
  existingVocabularyKeys: ReadonlySet<string> = new Set(),
): SendPlan {
  const decks: ExistingDeck[] = [...existingDecks];
  const newDecks: PlannedDeck[] = [];
  const lessons: PlannedLesson[] = [];
  const notes: PlannedNote[] = [];
  const skipped: SkippedCard[] = [];
  const seen = new Set<string>();

  const sameName = (deck: ExistingDeck, name: string) => deck.name.trim().toLowerCase() === name.toLowerCase();
  const tierOf = (id: string | null) => (id === null ? null : (decks.find((deck) => deck.id === id)?.tier ?? null));

  const addDeck = (parent: string | null, name: string, path: string[]): string => {
    const parentTier = tierOf(parent);
    const created: PlannedDeck = {
      id: newId(),
      parent_id: parent,
      name: name.slice(0, 100).trim(),
      path,
      tier: parentTier ? TIER_BELOW[parentTier] : null,
      position: decks.filter((deck) => deck.parent_id === parent).length,
    };
    decks.push(created);
    newDecks.push(created);
    return created.id;
  };

  // The first name of an area path is looked for on the top level, then on the library levels (START_ORDER).
  const findStart = (name: string) =>
    START_ORDER.map((tier) =>
      decks.find((deck) => sameName(deck, name) && (tier === null ? deck.parent_id === null : deck.tier === tier)),
    ).find((deck) => deck !== undefined);

  // An unknown first name would become a new area outside the library (e.g. a typo like "SAP FI"):
  // stop before anything is planned and name all unknown areas with their lesson.
  const unknownAreas = new Map<string, Set<string>>();
  for (const file of files) {
    const paths = [file.info?.areaPath ?? [], ...file.cards.map((card) => card.areaPath)];
    for (const path of paths) {
      if (path.length === 0 || findStart(path[0])) continue;
      const lessons = unknownAreas.get(path[0]) ?? new Set<string>();
      lessons.add(file.lesson);
      unknownAreas.set(path[0], lessons);
    }
  }
  if (unknownAreas.size > 0) {
    const list = [...unknownAreas].map(([name, lessons]) => `"${name}" (${[...lessons].join(', ')})`).join('; ');
    throw new Error(
      `Unbekannter Bereich: ${list}. Der erste Name in "Bereich:" muss in der Bibliothek stehen ` +
        '(Abteilung, Regal, Buch, Kapitel oder Abschnitt). Namen korrigieren oder erst in der App anlegen. ' +
        'Nichts gesendet.',
    );
  }

  // Bereich nach Pfad suchen (Name ohne Gross/Klein), fehlende Stufen unterhalb des ersten Namens anlegen.
  const deckFor = (path: string[]): string => {
    let parent: string | null = null;
    path.forEach((name, depth) => {
      const found =
        depth === 0 ? findStart(name) : decks.find((deck) => deck.parent_id === parent && sameName(deck, name));
      parent = found ? found.id : addDeck(parent, name, path.slice(0, depth + 1));
    });
    return parent!;
  };

  // Lektion: gleiche Nummer im selben Bereich -> aktualisieren (auch zweimal in diesem Lauf), sonst neu.
  // The lesson lies on its own section deck below the area; an existing lesson keeps its section.
  const parentOf = (id: string) => decks.find((deck) => deck.id === id)?.parent_id ?? null;
  const lessonFor = (info: LessonInfo): PlannedLesson => {
    const areaId = deckFor(info.areaPath);
    const planned = lessons.find((lesson) => parentOf(lesson.deckId) === areaId && lesson.info.code === info.code);
    if (planned) {
      planned.info = info;
      return planned;
    }
    const existing = existingLessons.find(
      (lesson) => parentOf(lesson.deck_id) === areaId && lesson.code.trim().toUpperCase() === info.code,
    );
    const deckId = existing?.deck_id ?? addDeck(areaId, `${info.code} ${info.title}`, [...info.areaPath, info.code]);
    const lesson: PlannedLesson = { id: existing?.id ?? newId(), isNew: !existing, deckId, info };
    lessons.push(lesson);
    return lesson;
  };

  for (const file of files) {
    const lesson = file.info ? lessonFor(file.info) : null;
    const lessonId = lesson?.id ?? null;
    const lessonArea = lesson ? parentOf(lesson.deckId) : null;
    const kind = file.kind ?? 'knowledge';
    const lang = kind === 'vocabulary' ? (file.lang ?? 'de') : null;
    for (const card of file.cards) {
      const dedupeKey = dedupeKeyOf(card.question, lang);
      const scopedKey = vocabularyKey(lang ?? '', dedupeKey);
      if (lang === null ? existingKeys.has(dedupeKey) : existingVocabularyKeys.has(scopedKey)) {
        skipped.push({ card, lesson: file.lesson, reason: 'exists' });
        continue;
      }
      if (seen.has(scopedKey)) {
        skipped.push({ card, lesson: file.lesson, reason: 'twice' });
        continue;
      }
      seen.add(scopedKey);
      notes.push({
        noteId: newId(),
        lessonId,
        cardId: newId(),
        // cards in the area of the lesson go to its section; others (daily lessons) stay in their area
        deckId: lesson && deckFor(card.areaPath) === lessonArea ? lesson.deckId : deckFor(card.areaPath),
        dedupeKey,
        tag: lessonTag(file.lesson),
        lesson: file.lesson,
        card,
        kind,
        lang,
      });
    }
  }
  return { newDecks, lessons, notes, skipped };
}
