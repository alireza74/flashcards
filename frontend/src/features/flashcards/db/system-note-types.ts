// Eingebaute Notiztypen. Dieselben IDs und Inhalte legt die Supabase-Migration
// backend/supabase/migrations/20261127161130_flashcards.sql an - bei Aenderungen beide Stellen anpassen.

export const SYSTEM_NOTE_TYPE_IDS = {
  basic: '00000000-0000-4000-8000-000000000101',
  basicReverse: '00000000-0000-4000-8000-000000000102',
  vocabulary: '00000000-0000-4000-8000-000000000103',
  knowledge: '00000000-0000-4000-8000-000000000104',
} as const;

/** Rueckseite der Fachkarte - dieselbe Zeichenkette steht in der Supabase-Migration. */
export const KNOWLEDGE_BACK = '{{answer}}\n\n---\n\n{{explanation}}\n\n{{#source}}Quelle: {{source}}{{/source}}';

type SystemNoteType = {
  /** Nummer der lokalen Migration, die den Typ anlegt (db/schema.ts) - ausgelieferte Migrationen bleiben gleich. */
  migration: number;
  id: string;
  key: string;
  name: string;
  fields: { id: string; ord: number; fieldKey: string; name: string }[];
  templates: {
    id: string;
    ord: number;
    name: string;
    front: string;
    back: string;
  }[];
};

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
        name: 'Bedeutung',
      },
      {
        id: '00000000-0000-4000-8000-000000000207',
        ord: 2,
        fieldKey: 'example',
        name: 'Beispielsatz',
      },
    ],
    templates: [
      {
        id: '00000000-0000-4000-8000-000000000304',
        ord: 0,
        name: 'Wort -> Bedeutung',
        front: '{{word}}',
        back: '{{meaning}}\n\n{{example}}',
      },
      {
        id: '00000000-0000-4000-8000-000000000305',
        ord: 1,
        name: 'Bedeutung -> Wort',
        front: '{{meaning}}',
        back: '{{word}}\n\n{{example}}',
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
