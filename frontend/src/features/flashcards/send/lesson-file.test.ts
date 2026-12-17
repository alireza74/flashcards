import { dedupeKeyOf, lessonTag, parseLessonFile, planSend, subtreeIds } from './lesson-file';

const FILE = [
  '````',
  '---',
  'bereich: SAP TM > Technik > BOPF',
  'lektion: T12 BOPF-Grundlagen',
  'datum: 2026-12-03',
  '---',
  '',
  '## Karte',
  'Frage: Wie heisst das BO fuer Frachtauftraege?',
  'Antwort: `/SCMTMS/TOR`',
  'Erklärung: TOR = Transportation Order.',
  'Quelle: U20',
  '',
  '## Karte',
  'Bereich: SAP TM > Technik > ABAP',
  'Frage: Was fehlt?',
  '```abap',
  'Antwort: das hier ist Code, kein Feld',
  '  lo->modify( lt ).',
  '```',
  'Antwort:',
  '- eins',
  '- zwei',
  'Erklaerung: alte Schreibweise',
  'Quelle: Hilfe',
  '',
  '**Nicht aufgenommen:** nichts',
  '````',
].join('\r\n');

describe('Lektionsdatei lesen', () => {
  it('liest Kopf, Karten, mehrzeilige Felder und Codebloecke', () => {
    const file = parseLessonFile(FILE);
    expect(file.problems).toEqual([]);
    expect(file.lesson).toBe('T12 BOPF-Grundlagen');
    expect(file.date).toBe('2026-12-03');
    expect(file.cards).toHaveLength(2);
    expect(file.cards[0]).toMatchObject({
      areaPath: ['SAP TM', 'Technik', 'BOPF'],
      answer: '`/SCMTMS/TOR`',
      explanation: 'TOR = Transportation Order.',
      source: 'U20',
    });
    expect(file.cards[1].areaPath).toEqual(['SAP TM', 'Technik', 'ABAP']);
    expect(file.cards[1].question).toBe(
      'Was fehlt?\n```abap\nAntwort: das hier ist Code, kein Feld\n  lo->modify( lt ).\n```',
    );
    expect(file.cards[1].answer).toBe('- eins\n- zwei');
    expect(file.cards[1].explanation).toBe('alte Schreibweise');
    expect(file.cards[1].source).toBe('Hilfe'); // Zusammenfassung danach gehoert nicht dazu
  });

  it('meldet fehlende Pflichtangaben', () => {
    const file = parseLessonFile('## Karte\nFrage: nur Frage');
    expect(file.problems).toEqual([
      'Kopf: "lektion" fehlt',
      'Karte Zeile 1: Antwort fehlt',
      'Karte Zeile 1: Bereich fehlt (Kopf oder Karte)',
    ]);
  });
});

describe('Sendeplan', () => {
  it('legt fehlende Bereiche an, nutzt vorhandene und ueberspringt Duplikate', () => {
    const file = parseLessonFile(FILE);
    let n = 0;
    const plan = planSend(
      [file],
      [
        { id: 'tm', parent_id: null, name: 'sap tm' },
        { id: 'tech', parent_id: 'tm', name: 'Technik' },
      ],
      new Set([dedupeKeyOf(file.cards[1].question)]),
      () => `id${++n}`,
    );
    expect(plan.newDecks).toEqual([
      { id: 'id3', parent_id: 'tech', name: 'BOPF', path: ['SAP TM', 'Technik', 'BOPF'], tier: null, position: 0 },
    ]);
    expect(plan.notes).toHaveLength(1);
    expect(plan.notes[0]).toMatchObject({ deckId: 'id3', tag: 'lektion::T12_BOPF-Grundlagen' });
    expect(plan.skipped.map((s) => s.reason)).toEqual(['exists']);
  });

  it('gleiche Frage zweimal in den Dateien: nur einmal senden', () => {
    const file = parseLessonFile(FILE);
    const plan = planSend(
      [file, file],
      [{ id: 'tm', parent_id: null, name: 'SAP TM' }],
      new Set(),
      () => Math.random().toString(),
    );
    expect(plan.notes).toHaveLength(2);
    expect(plan.skipped.map((s) => s.reason)).toEqual(['twice', 'twice']);
    expect(plan.newDecks.map((d) => d.path.join(' > '))).toEqual([
      'SAP TM > Technik',
      'SAP TM > Technik > BOPF',
      'SAP TM > Technik > ABAP',
    ]);
  });

  it('Tag ohne Leerzeichen', () => {
    expect(lessonTag(' T3  Planung ')).toBe('lektion::T3_Planung');
  });
});

const LESSON = [
  '---',
  'bereich: SAP TM > Prozess',
  'lektion: P001 Auftrag bis Abrechnung',
  'nummer: p001',
  'stufe: 1',
  'quellen: [SAP-Hilfe](https://help.sap.com)',
  'datum: 2026-12-03',
  '---',
  '',
  '# Lernziel',
  'Den Ablauf kennen.',
  '',
  '## Ablauf',
  '1. OTR',
  '2. Freight Unit',
  '```',
  '## Karte (im Codeblock, gehoert zum Text)',
  '```',
  '',
  '## Karte',
  'Frage: Was entsteht aus dem OTR?',
  'Antwort: die Freight Unit',
  '',
  '## Karte',
  'Frage: Was folgt auf die Freight Unit?',
  'Antwort: die Freight Order',
].join('\n');

describe('Lektion mit Text', () => {
  it('liest Lektionstext bis zur ersten Karte, auch mit Ueberschriften und Codeblock', () => {
    const file = parseLessonFile(LESSON);
    expect(file.problems).toEqual([]);
    expect(file.info).toEqual({
      code: 'P001',
      track: 'process',
      level: 1,
      title: 'Auftrag bis Abrechnung',
      body: [
        '# Lernziel',
        'Den Ablauf kennen.',
        '',
        '## Ablauf',
        '1. OTR',
        '2. Freight Unit',
        '```',
        '## Karte (im Codeblock, gehoert zum Text)',
        '```',
      ].join('\n'),
      sources: '[SAP-Hilfe](https://help.sap.com)',
      position: 1,
      areaPath: ['SAP TM', 'Prozess'],
    });
    expect(file.cards.map((card) => card.question)).toEqual([
      'Was entsteht aus dem OTR?',
      'Was folgt auf die Freight Unit?',
    ]);
  });

  it('Datei ohne Lektionstext: keine Lektion, Karten wie bisher', () => {
    const file = parseLessonFile(FILE);
    expect(file.info).toBeNull();
    expect(file.cards).toHaveLength(2);
  });

  it('Lektionstext ohne Nummer/Stufe oder mit falschen Werten wird gemeldet', () => {
    const noHeader = parseLessonFile('---\nbereich: SAP TM\nlektion: X\n---\nText\n\n## Karte\nFrage: F\nAntwort: A');
    expect(noHeader.info).toBeNull();
    expect(noHeader.problems).toEqual([
      'Kopf: "nummer" fehlt (Lektionstext vorhanden, z. B. nummer: P001)',
      'Kopf: "stufe" fehlt (Lektionstext vorhanden, 1 bis 3)',
    ]);
    const wrong = parseLessonFile('---\nbereich: SAP TM\nlektion: X\nnummer: X1\nstufe: 4\n---\nText');
    expect(wrong.problems).toEqual([
      'Kopf: nummer "X1" ungueltig (P oder T und Zahl, z. B. P001, oder D + Datum, z. B. D20261203)',
      'Kopf: stufe "4" ungueltig (1 bis 3)',
    ]);
  });

  it('Lektion nur mit Text (ohne Karten) ist erlaubt', () => {
    const file = parseLessonFile('---\nbereich: SAP TM\nlektion: T002 BOPF\nnummer: T002\nstufe: 2\n---\nText');
    expect(file.problems).toEqual([]);
    expect(file.info).toMatchObject({ code: 'T002', track: 'technical', level: 2, title: 'BOPF', position: 2 });
  });

  it('Sendeplan: neue Lektion, Notizen mit lesson_id', () => {
    const file = parseLessonFile(LESSON);
    let n = 0;
    const plan = planSend([file], [{ id: 'tm', parent_id: null, name: 'SAP TM' }], new Set(), () => `id${++n}`);
    expect(plan.newDecks.map((deck) => deck.path.join(' > '))).toEqual(['SAP TM > Prozess', 'SAP TM > Prozess > P001']);
    expect(plan.newDecks[1]).toMatchObject({ id: 'id2', parent_id: 'id1', name: 'P001 Auftrag bis Abrechnung' });
    expect(plan.lessons).toEqual([{ id: 'id3', isNew: true, deckId: 'id2', info: file.info }]);
    expect(plan.notes.map((note) => note.lessonId)).toEqual(['id3', 'id3']);
    // cards in the area of the lesson go to its section
    expect(plan.notes.map((note) => note.deckId)).toEqual(['id2', 'id2']);
  });

  it('Sendeplan in der Bibliothek: Pfad beginnt am Buch, neuer Abschnitt mit Ebene', () => {
    const file = parseLessonFile(LESSON);
    let n = 0;
    const decks = [
      { id: 'dep', parent_id: null, name: 'Beruf und IT', tier: 'department' as const },
      { id: 'shelf', parent_id: 'dep', name: 'SAP', tier: 'shelf' as const },
      { id: 'tm', parent_id: 'shelf', name: 'SAP TM', tier: 'book' as const },
      { id: 'proc', parent_id: 'tm', name: 'Prozess', tier: 'chapter' as const },
      { id: 'p000', parent_id: 'proc', name: 'P000 Einstieg', tier: 'section' as const },
    ];
    const plan = planSend([file], decks, new Set(), () => `id${++n}`);
    expect(plan.newDecks).toEqual([
      {
        id: 'id1',
        parent_id: 'proc',
        name: 'P001 Auftrag bis Abrechnung',
        path: ['SAP TM', 'Prozess', 'P001'],
        tier: 'section',
        position: 1,
      },
    ]);
    expect(plan.lessons[0]).toMatchObject({ isNew: true, deckId: 'id1' });
  });

  it('Sendeplan: gleiche Nummer im selben Bereich wird aktualisiert, in anderem Bereich neu', () => {
    const file = parseLessonFile(LESSON);
    const decks = [
      { id: 'tm', parent_id: null, name: 'SAP TM' },
      { id: 'proc', parent_id: 'tm', name: 'Prozess' },
      { id: 'sec', parent_id: 'proc', name: 'P001 Alt' },
    ];
    const same = planSend([file], decks, new Set(), () => 'neu', [{ id: 'alt', deck_id: 'sec', code: 'P001' }]);
    expect(same.lessons).toEqual([{ id: 'alt', isNew: false, deckId: 'sec', info: file.info }]);
    expect(same.newDecks).toEqual([]);
    expect(same.notes.every((note) => note.lessonId === 'alt')).toBe(true);

    const other = planSend([file], decks, new Set(), () => 'neu', [{ id: 'alt', deck_id: 'tm', code: 'P001' }]);
    expect(other.lessons[0]).toMatchObject({ id: 'neu', isNew: true });
  });

  it('Tageslektion: D + Datum, ohne Stufe, Karten in eigenen Bereichen', () => {
    const file = parseLessonFile(
      [
        '---',
        'bereich: Tageslektionen',
        'lektion: D20261203 Heute gelernt',
        'nummer: d20261203',
        '---',
        'Kurzer Text',
        '',
        '## Karte',
        'Bereich: Claude Code > Skills',
        'Frage: Wo liegen Benutzer-Skills?',
        'Antwort: ~/.claude/skills',
        '',
        '## Karte',
        'Frage: Ohne eigenen Bereich?',
        'Antwort: Bereich der Lektion',
      ].join('\n'),
    );
    expect(file.problems).toEqual([]);
    expect(file.info).toMatchObject({
      code: 'D20261203',
      track: 'daily',
      level: 1,
      title: 'Heute gelernt',
      position: 20261203,
    });
    let n = 0;
    const decks = [
      { id: 'daily', parent_id: null, name: 'Tageslektionen' },
      { id: 'cc', parent_id: null, name: 'Claude Code' },
    ];
    const plan = planSend([file], decks, new Set(), () => `id${++n}`);
    const lessonId = plan.lessons[0].id;
    expect(plan.notes.map((note) => note.lessonId)).toEqual([lessonId, lessonId]);
    const deckPath = (id: string) => plan.newDecks.find((deck) => deck.id === id)?.path.join(' > ');
    expect(plan.notes.map((note) => deckPath(note.deckId))).toEqual([
      'Claude Code > Skills',
      'Tageslektionen > D20261203',
    ]);
    expect(deckPath(plan.lessons[0].deckId)).toBe('Tageslektionen > D20261203');
  });

  it('Tageslektion: ungueltiges Datum und ungueltige Stufe werden gemeldet', () => {
    const head = (nummer: string, stufe = '') =>
      `---
bereich: Tageslektionen
lektion: X
nummer: ${nummer}
${stufe}---
Text`;
    expect(parseLessonFile(head('D20260231')).problems).toEqual([
      'Kopf: nummer "D20260231" ist kein gueltiges Datum (D + JJJJMMTT, z. B. D20261203)',
    ]);
    expect(parseLessonFile(head('D2026123')).info).toBeNull();
    expect(parseLessonFile(head('D20261203', 'stufe: 5\n')).problems).toEqual(['Kopf: stufe "5" ungueltig (1 bis 3)']);
    expect(parseLessonFile(head('D20261203', 'stufe: 2\n')).info).toMatchObject({ track: 'daily', level: 2 });
  });

  it('Datei ohne Lektionstext: Notizen ohne Lektion', () => {
    const plan = planSend(
      [parseLessonFile(FILE)],
      [{ id: 'tm', parent_id: null, name: 'SAP TM' }],
      new Set(),
      () => Math.random().toString(),
    );
    expect(plan.lessons).toEqual([]);
    expect(plan.notes.every((note) => note.lessonId === null)).toBe(true);
  });

  it('unbekannter erster Name in "Bereich:": Abbruch mit Meldung, kein neuer Bereich', () => {
    const file = parseLessonFile(LESSON.replace('bereich: SAP TM > Prozess', 'bereich: SAP FI > Prozess'));
    const decks = [{ id: 'tm', parent_id: null, name: 'SAP TM' }];
    expect(() => planSend([file], decks, new Set(), () => 'neu')).toThrow(
      /Unbekannter Bereich: "SAP FI" \(P001 Auftrag bis Abrechnung\)/,
    );
  });
});

const VOCABULARY = `---
bereich: Deutsch > Wortschatz B2-C2 > Wirtschaft > Bankwesen
art: vokabel
---
## Karte
Wort: die Bank
Niveau: b2
Schlagwörter: Sport, Freizeit und Hobbys
Bedeutung:
- die Bank, die Banken: Geldinstitut
- Beispiel: steht in der Bedeutung

## Karte
Wort: Bank
Niveau: C1
Bedeutung: doppelt (ohne Artikel gleich)

## Karte
Wort: geben
Niveau: C1
Bedeutung: sich geben
Beispiel: Er gab sich gelassen.
`;

describe('Vokabeldatei', () => {
  it('liest Wort, Niveau, Bedeutung, Beispiel und Schlagwoerter', () => {
    const file = parseLessonFile(VOCABULARY);
    expect(file.problems).toEqual([]);
    expect(file.kind).toBe('vocabulary');
    expect(file.lang).toBe('de');
    expect(file.lesson).toBe('Bankwesen');
    expect(file.info).toBeNull();
    expect(file.cards[0]).toMatchObject({
      question: 'die Bank',
      level: 'B2',
      tags: ['Sport', 'Freizeit_und_Hobbys'],
      answer: '- die Bank, die Banken: Geldinstitut\n- Beispiel: steht in der Bedeutung',
      explanation: '',
    });
    expect(file.cards[2]).toMatchObject({ explanation: 'Er gab sich gelassen.' });
  });

  it('meldet fehlendes oder falsches Niveau und Lektionstext', () => {
    const file = parseLessonFile('---\nbereich: Deutsch > W\nart: vokabel\n---\nText\n\n## Karte\nWort: x\nNiveau: D1\nBedeutung: y\n\n## Karte\nWort: z\nBedeutung: y');
    expect(file.problems).toEqual([
      'Vokabeldatei: kein Lektionstext erlaubt (nur "## Karte")',
      'Karte Zeile 7: Niveau "D1" ungueltig (A1 bis C2)',
      'Karte Zeile 12: Niveau fehlt',
    ]);
  });

  it('Fachkarten-Datei kennt die Vokabelfelder nicht', () => {
    const file = parseLessonFile('---\nbereich: SAP TM\nlektion: X\n---\n## Karte\nFrage: F\nAntwort: A\nBeispiel: bleibt Antwort');
    expect(file.kind).toBe('knowledge');
    expect(file.lang).toBeNull();
    expect(file.cards[0].answer).toBe('A\nBeispiel: bleibt Antwort');
  });

  it('Plan: Duplikate nur unter Vokabeln derselben Sprache, ohne Artikel', () => {
    const file = parseLessonFile(VOCABULARY);
    let n = 0;
    const plan = planSend(
      [file],
      [{ id: 'de', parent_id: null, name: 'Deutsch' }],
      new Set(['geben']),
      () => `id${++n}`,
      [],
      new Set(['de|geben']),
    );
    expect(plan.notes.map((note) => note.card.question)).toEqual(['die Bank']);
    expect(plan.notes[0]).toMatchObject({ kind: 'vocabulary', lang: 'de', dedupeKey: 'bank' });
    expect(plan.skipped.map((entry) => entry.reason)).toEqual(['twice', 'exists']);
    expect(plan.newDecks.map((deck) => deck.name)).toEqual(['Wortschatz B2-C2', 'Wirtschaft', 'Bankwesen']);
  });

  it('subtreeIds: Deck mit allen Unterdecks', () => {
    const decks = [
      { id: 'a', parent_id: null },
      { id: 'b', parent_id: 'a' },
      { id: 'c', parent_id: 'b' },
      { id: 'd', parent_id: null },
    ];
    expect([...subtreeIds(decks, ['a'])].sort()).toEqual(['a', 'b', 'c']);
  });
});
