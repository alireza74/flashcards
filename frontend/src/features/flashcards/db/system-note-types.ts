// Eingebaute Notiztypen. Dieselben IDs und Inhalte legt die Supabase-Migration
// backend/supabase/migrations/20261127161130_flashcards.sql an - bei Aenderungen beide Stellen anpassen.
// Spaetere Aenderungen: je eine Server-Migration (z. B. 20261210100000_vocabulary_fields.sql,
// 20261210110000_vocabulary_extra_fields.sql).

export const SYSTEM_NOTE_TYPE_IDS = {
  basic: '00000000-0000-4000-8000-000000000101',
  basicReverse: '00000000-0000-4000-8000-000000000102',
  vocabulary: '00000000-0000-4000-8000-000000000103',
  knowledge: '00000000-0000-4000-8000-000000000104',
} as const;

/**
 * Vocabulary template "Artikel" (migration 13): only nouns with one article get this card, so it is not
 * created for every template like the others (data/article-cards.ts).
 */
export const ARTICLE_TEMPLATE_ORD = 2;

/** Rueckseite der Fachkarte - dieselbe Zeichenkette steht in der Supabase-Migration. */
export const KNOWLEDGE_BACK = '{{answer}}\n\n---\n\n{{explanation}}\n\n{{#source}}Quelle: {{source}}{{/source}}';

// Current state of each type. Later changes carry the number of the local migration that makes them,
// so shipped migrations produce the same SQL as before (db/schema.ts, systemNoteTypeSql):
// - field.migration: field added later (default: the type's migration)
// - field.renamed / template.changed: old values (inserted by the earlier migration) and the migration
//   that updates them to the current values. The server migration does the same with the same values.
type SystemField = {
  id: string;
  ord: number;
  fieldKey: string;
  name: string;
  migration?: number;
  renamed?: { migration: number; previousName: string };
};

type SystemTemplate = {
  id: string;
  ord: number;
  /** template added later (default: the type's migration) */
  migration?: number;
  name: string;
  front: string;
  back: string;
  changed?: { migration: number; previousFront: string; previousBack: string };
};

type SystemNoteType = {
  /** Nummer der lokalen Migration, die den Typ anlegt (db/schema.ts) - ausgelieferte Migrationen bleiben gleich. */
  migration: number;
  id: string;
  key: string;
  name: string;
  fields: SystemField[];
  templates: SystemTemplate[];
};

// Vocabulary templates since migration 9 (structured fields, study/vocabulary-fields.ts). The old field
// "meaning" is shown only while no new translation is filled ({{^sense1_translation}}).
// Server migration 20261210100000_vocabulary_fields.sql uses the same strings.
const VOCAB_SENSE_BACK = [1, 2, 3]
  .map((n) => `{{#sense${n}_note}}{{sense${n}_note}}\n{{/sense${n}_note}}{{sense${n}_translation}}\n{{sense${n}_example}}`)
  .join('\n\n');
export const VOCABULARY_FRONT = '{{article}} {{word}}\n{{government}}';
export const VOCABULARY_BACK =
  `{{plural}}\n{{forms}}\n\n${VOCAB_SENSE_BACK}\n\n` +
  '{{^sense1_translation}}{{meaning}}{{/sense1_translation}}\n\n{{example}}';
export const VOCABULARY_REVERSE_FRONT =
  '{{sense1_translation}}{{#sense2_translation}}\n{{sense2_translation}}{{/sense2_translation}}' +
  '{{#sense3_translation}}\n{{sense3_translation}}{{/sense3_translation}}' +
  '{{^sense1_translation}}{{meaning}}{{/sense1_translation}}';
export const VOCABULARY_REVERSE_BACK =
  '{{article}} {{word}}{{#government}}\n{{government}}{{/government}}{{#plural}}\n{{plural}}{{/plural}}' +
  '{{#forms}}\n{{forms}}{{/forms}}\n\n{{example}}';

const VOCAB_SENSE_FIELDS: SystemField[] = [1, 2, 3].flatMap((n) =>
  (['note', 'translation', 'example'] as const).map((part, i) => {
    const index = 5 + (n - 1) * 3 + i; // ords 8..16, ids ...217..225 (word level: 3..7, ids ...212..216)
    const names = { note: 'Zusatz', translation: 'Uebersetzung', example: 'Beispiel' };
    return {
      id: `00000000-0000-4000-8000-000000000${212 + index}`,
      ord: 3 + index,
      fieldKey: `sense${n}_${part}`,
      name: `Bedeutung ${n}: ${names[part]}`,
      migration: 9,
    };
  }),
);

export const SYSTEM_NOTE_TYPES: SystemNoteType[] = [
  {
    migration: 1,
    id: SYSTEM_NOTE_TYPE_IDS.basic,
    key: 'basic',
    name: 'Einfach',
    fields: [
      {
        id: '00000000-0000-4000-8000-000000000201',
        ord: 0,
        fieldKey: 'front',
        name: 'Vorderseite',
      },
      {
        id: '00000000-0000-4000-8000-000000000202',
        ord: 1,
        fieldKey: 'back',
        name: 'Rueckseite',
      },
    ],
    templates: [
      {
        id: '00000000-0000-4000-8000-000000000301',
        ord: 0,
        name: 'Vorwaerts',
        front: '{{front}}',
        back: '{{back}}',
      },
    ],
  },
  {
    migration: 1,
    id: SYSTEM_NOTE_TYPE_IDS.basicReverse,
    key: 'basic_reverse',
    name: 'Einfach mit Rueckrichtung',
    fields: [
      {
        id: '00000000-0000-4000-8000-000000000203',
        ord: 0,
        fieldKey: 'front',
        name: 'Vorderseite',
      },
      {
        id: '00000000-0000-4000-8000-000000000204',
        ord: 1,
        fieldKey: 'back',
        name: 'Rueckseite',
      },
    ],
    templates: [
      {
        id: '00000000-0000-4000-8000-000000000302',
        ord: 0,
        name: 'Vorwaerts',
        front: '{{front}}',
        back: '{{back}}',
      },
      {
        id: '00000000-0000-4000-8000-000000000303',
        ord: 1,
        name: 'Rueckwaerts',
        front: '{{back}}',
        back: '{{front}}',
      },
    ],
  },
  {
    migration: 1,
    id: SYSTEM_NOTE_TYPE_IDS.vocabulary,
    key: 'vocabulary',
    name: 'Vokabel',
    fields: [
      {
        id: '00000000-0000-4000-8000-000000000205',
        ord: 0,
        fieldKey: 'word',
        name: 'Wort',
      },
      {
        id: '00000000-0000-4000-8000-000000000206',
        ord: 1,
        fieldKey: 'meaning',
        name: 'Bedeutung (alt)',
        renamed: { migration: 9, previousName: 'Bedeutung' },
      },
      {
        id: '00000000-0000-4000-8000-000000000207',
        ord: 2,
        fieldKey: 'example',
        name: 'Beispielsatz',
      },
      { id: '00000000-0000-4000-8000-000000000212', ord: 3, fieldKey: 'article', name: 'Artikel', migration: 9 },
      { id: '00000000-0000-4000-8000-000000000213', ord: 4, fieldKey: 'word_class', name: 'Wortart', migration: 9 },
      { id: '00000000-0000-4000-8000-000000000214', ord: 5, fieldKey: 'plural', name: 'Plural', migration: 9 },
      { id: '00000000-0000-4000-8000-000000000215', ord: 6, fieldKey: 'forms', name: 'Formen', migration: 9 },
      { id: '00000000-0000-4000-8000-000000000216', ord: 7, fieldKey: 'government', name: 'Rektion', migration: 9 },
      ...VOCAB_SENSE_FIELDS,
      // migration 10: word level extras (not in the text templates; the vocabulary card shows them)
      { id: '00000000-0000-4000-8000-000000000226', ord: 17, fieldKey: 'style', name: 'Stil', migration: 10 },
      { id: '00000000-0000-4000-8000-000000000227', ord: 18, fieldKey: 'synonyms', name: 'Synonyme', migration: 10 },
      { id: '00000000-0000-4000-8000-000000000228', ord: 19, fieldKey: 'mnemonic', name: 'Merkhilfe', migration: 10 },
    ],
    templates: [
      {
        id: '00000000-0000-4000-8000-000000000304',
        ord: 0,
        name: 'Wort -> Bedeutung',
        front: VOCABULARY_FRONT,
        back: VOCABULARY_BACK,
        changed: { migration: 9, previousFront: '{{word}}', previousBack: '{{meaning}}\n\n{{example}}' },
      },
      {
        id: '00000000-0000-4000-8000-000000000305',
        ord: 1,
        name: 'Bedeutung -> Wort',
        front: VOCABULARY_REVERSE_FRONT,
        back: VOCABULARY_REVERSE_BACK,
        changed: { migration: 9, previousFront: '{{meaning}}', previousBack: '{{word}}\n\n{{example}}' },
      },
      // migration 13: article of a noun, created only for fitting nouns (data/article-cards.ts)
      {
        id: '00000000-0000-4000-8000-000000000307',
        ord: ARTICLE_TEMPLATE_ORD,
        name: 'Artikel',
        front: '{{word}}',
        back: '{{article}} {{word}}',
        migration: 13,
      },
    ],
  },
  {
    // Fachkarte (z. B. SAP TM): Frage, Antwort, Erklaerung und Quelle. Erklaerung/Quelle stehen nach einer
    // Trennlinie und erscheinen deshalb kleiner und grau (components/rich-text.tsx).
    migration: 2,
    id: SYSTEM_NOTE_TYPE_IDS.knowledge,
    key: 'knowledge',
    name: 'Fachkarte',
    fields: [
      { id: '00000000-0000-4000-8000-000000000208', ord: 0, fieldKey: 'question', name: 'Frage' },
      { id: '00000000-0000-4000-8000-000000000209', ord: 1, fieldKey: 'answer', name: 'Antwort' },
      { id: '00000000-0000-4000-8000-000000000210', ord: 2, fieldKey: 'explanation', name: 'Erklaerung' },
      { id: '00000000-0000-4000-8000-000000000211', ord: 3, fieldKey: 'source', name: 'Quelle' },
    ],
    templates: [
      {
        id: '00000000-0000-4000-8000-000000000306',
        ord: 0,
        name: 'Frage -> Antwort',
        front: '{{question}}',
        back: KNOWLEDGE_BACK,
      },
    ],
  },
];
