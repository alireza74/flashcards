# Verbesserungen - priorisierte Liste (Stand 15.12.2026)

Grundlage: Code-Sichtung per grep (nicht alles gelesen), `docs/Karteikarten-Wissen.md`, `MY-APPS-Wissen.md` 6.1.
Nur belegte Befunde. Pfade relativ zu `frontend/src/features/flashcards/`, sofern nicht anders angegeben.
Aufwand: klein (unter 1 Std.), mittel (eine Sitzung), gross (mehrere Sitzungen / Migration Server + App).
Nichts davon ist umgesetzt; jeder Punkt erst nach Freigabe, mit Plan vorher.

## Prioritaet 1 - Daten und Logik

### 1. Vom Server abgelehnte Aenderungen werden nie erneut gesendet
- Befund: `sync/push.ts:40-41` setzt `failed = 1`; kein Code setzt `failed` zurueck oder loescht diese Zeilen
  (grep `UPDATE sync_outbox` / `DELETE FROM sync_outbox`: nur push.ts:31, review.ts:84, test-mode.ts:153,
  Migration schema.ts:314). Anzeige nur als Dauermeldung `components/sync-notice.tsx:14`
  ("{{count}} Aenderungen wurden vom Server abgelehnt.", ohne Aktion).
- Folge: Wird eine Aenderung abgelehnt, weil die Server-Migration noch fehlt (Reihenfolge-Regeln in
  Wissensdatei 7a, z. B. Lektionen, Bibliothek), bleibt sie auch nach der Server-Migration lokal haengen. Erst
  eine neue Aenderung derselben Zeile sendet sie wieder.
- Vorschlag: Knopf "Erneut senden" in der Meldung (setzt `failed = 0`), optional automatisch nach App-Update;
  Fehlertext (`last_error`) anzeigen.
- Nutzen: hoch (kein stiller Datenrueckstand in der Cloud). Aufwand: klein bis mittel.

### 2. Falsche Antwort im Spiel/Test verbraucht das Tageslimit neuer Karten
- Befund: Spiel (`study/games/game.ts:180`) und Test "Fehler ins Lernen" (`screens/test-screen.tsx:388`) rufen
  `relearnCards` (`study/test-mode.ts:160-181`) - das ist eine echte Antwort "Nochmal" (`answerCard` ohne
  `isTest`, also `is_test = 0`). Das Protokoll enthaelt den Zustand VOR der Antwort (`study/scheduler.ts:106`),
  bei einer neuen Karte also `state = 0`. Der Lernstapel zaehlt genau diese Eintraege als "heute neu gelernt"
  (`study/queue.ts:249-255`, `r.state = 0`, `is_test = 0`). Spiel und Test koennen neue Karten enthalten
  (`study/test-mode.ts:37-44`, Bereich `all`/`new`).
- Folge: Jede falsch geratene neue Karte im Spiel zaehlt gegen "20 neue pro Tag" des Buches; nach einem Spiel
  mit vielen neuen Woertern kommen im Lernen weniger oder keine neuen Karten.
- Zusatz: Spiel/Test filtern keine gesperrten Lektionskarten (kein `lesson`/`unlockedCardSql` in `test-mode.ts`,
  `games/game.ts`); eine falsche Antwort startet dann das Lernen einer Karte aus einer ungelesenen Lektion.
  Betrifft heute nur Fachkarten im Test (Spiele nur Vokabeln).
- Entscheidung noetig: (a) neue Karten bei falscher Antwort nicht "Nochmal" setzen, nur merken;
  (b) so lassen, aber nicht aufs Limit zaehlen; (c) so lassen.
- Nutzen: hoch fuer den Wortschatz (Spiele sind fuer Vokabeln gebaut). Aufwand: klein.

### 3. Kein Index fuer "heute gelernt" in review_logs
- Befund: Indizes auf review_logs nur `(card_id, reviewed_at)` (`db/schema.ts:197`) und `(source, card_id)`
  (`db/schema.ts:324`). Abfragen mit `reviewed_at >= ?` ohne Kartenbezug: `study/queue.ts:236` und `:253`
  (bei jedem Aufbau des Lernstapels), `data/statistics.ts:124`, `:174`, `data/stats.ts:106`.
- Folge: Diese Abfragen lesen die ganze Lernhistorie; die waechst mit jeder Antwort (200 Lektionen + Wortschatz).
- Vorschlag: lokale Migration `CREATE INDEX review_logs_reviewed_idx ON review_logs (reviewed_at)` (nur
  Geraet, Server braucht ihn fuer den Abgleich nicht).
- Nutzen: mittel (Startseite und Lernstart bleiben schnell). Aufwand: klein.

## Prioritaet 2 - Lernmethodik

### 4. FSRS-Einstellungen sind in der App nicht einstellbar
- Befund: `deck_configs` hat `desired_retention`, `learning_steps`, `relearning_steps`, `maximum_interval`,
  `answer_buttons` (`db/schema.ts:76-88`). Speichern geht nur fuer `new_per_day`, `reviews_per_day`,
  `new_card_order`, `level_filter` (`data/pensum.ts:177-179`). `answer_buttons` wird nur gelesen
  (`screens/study-screen.tsx:117`: 2 -> Nochmal/Gewusst/Einfach, 4 -> mit Schwer).
- Folge: Zielquote (Standard 90 %) und Lernschritte (1 min, 10 min) gelten fuer alle Buecher gleich; der Knopf
  "Schwer" ist nicht zuschaltbar (Wissensdatei Abschnitt 2: "Schwer/Einfach optional zuschaltbar").
- Vorschlag: im Blatt "Buch-Einstellungen" ein Bereich "Fortgeschritten": Zielquote, Lernschritte,
  Knopfzahl 3/4. Spalten gibt es schon, keine Migration.
- Nutzen: mittel bis hoch (z. B. SAP-Lektionen mit hoeherer Zielquote als Wortschatz). Aufwand: mittel.

### 5. Keine Erkennung hartnaeckiger Karten (Leech)
- Befund: Wissensdatei Abschnitt 6 "Leech: nach 8-mal vergessen markieren"; grep `leech` im Code: 0 Treffer.
  `cards.lapses` wird gefuehrt (`db/schema.ts:170`).
- Vorschlag: Filter "oft vergessen" (lapses >= 8) in der Kartenliste, Hinweis beim Lernen ("Karte umformulieren?"),
  optional automatisch aussetzen (`suspended`).
- Nutzen: mittel (schlechte Karten werden sichtbar statt endlos wiederholt). Aufwand: klein (Filter) bis mittel.

### 6. FSRS rechnet mit Standardgewichten
- Befund: `study/scheduler.ts:33-42` uebergibt keine Modellparameter an `DefaultScheduler`; keine Tabelle/Spalte
  fuer eigene Parameter. Lernhistorie ist vollstaendig da (`review_logs`, Grundsatz 3).
- Vorschlag: spaeter (Wissensdatei 7, KI-Stufe A) Parameter aus der eigenen Historie berechnen. Werkzeug,
  Mindestmenge an Bewertungen und Lizenz vor dem Bau pruefen (in ts-fsrs 6.0.1 nicht geprueft).
- Nutzen: erst mit genug Historie. Aufwand: gross.

## Prioritaet 3 - Uebersicht und Texte

### 7. Offline-Hinweis widerspricht dem Offline-Lernen
- Befund: `core/i18n/de.ts:5` "Keine Verbindung - Aenderungen koennen gerade nicht gespeichert werden." Die App
  speichert offline lokal (Wissensdatei 1, Punkt 8, offen).
- Vorschlag: Text "Offline - wird abgeglichen, sobald wieder Netz da ist." (DE/EN/FA).
- Nutzen: mittel (verunsichert sonst beim Lernen ohne Netz). Aufwand: klein.

### 8. Einfuehrungsseiten noch Platzhalter der Basis
- Befund: `core/i18n/de.ts:188` "Hier steht kurz, wofuer die App da ist." (`config/onboarding.ts`; Wissensdatei 1,
  Punkt 5, offen).
- Vorschlag: 3 Seiten: Schreibtisch/Bibliothek, Lernen mit Knoepfen, Offline und Abgleich.
- Nutzen: gering (Einzelnutzer). Aufwand: klein.

## Prioritaet 4 - Code-Qualitaet

### 9. Fehler beim Lernen/Test/Spiel werden ohne Protokoll verschluckt
- Befund: `catch {}` mit nur `common.error`: `screens/study-screen.tsx:196`, `screens/test-screen.tsx:226`,
  `screens/game-screen.tsx:250`. Die Basis hat ein Fehlerprotokoll (`src/core/monitoring/`).
- Nutzen: mittel (Fehler am iPhone nachvollziehbar). Aufwand: klein.

### 10. Standardwerte der Lerneinstellungen an mehreren Stellen
- Befund: gleiche Werte in `db/schema.ts:80-86`, `data/decks.ts:86-92` (fest eingetragen), `study/queue.ts:76-84`
  (`DEFAULT_CONFIG`) und der Server-Migration.
- Vorschlag: `data/decks.ts` nutzt `DEFAULT_CONFIG`.
- Nutzen: gering (eine Quelle bei Aenderung). Aufwand: klein.

### 11. Ungenutzte Datei der Basis
- Befund: `src/core/home/home-screen.tsx` (`HomeScreen`) wird nirgends importiert (grep).
- Nutzen: gering. Aufwand: klein. Hinweis: Basis-Datei; beim naechsten Abgleich mit base-app beachten.

### 12. Grosse Bildschirmdateien
- Befund: `screens/deck-screen.tsx` 586 Zeilen, `test-screen.tsx` 471, `import-screen.tsx` 466,
  `game-screen.tsx` 456, `study-screen.tsx` 410.
- Vorschlag: Teile in `components/` auslagern, wenn ohnehin daran gearbeitet wird; kein eigener Umbau.
- Nutzen: gering. Aufwand: mittel.

### 13. Jede Schreibaktion laedt alle lokalen Abfragen neu (nur nach Messung angehen)
- Befund: `data/use-local-data.ts:63` invalidiert `['local', userId]` nach jeder Mutation.
- Ob das spuerbar bremst, ist nicht gemessen. Erst messen (Zeit Antippen bis Anzeige am iPhone), dann entscheiden.
- Aufwand: mittel.

## Zweitmeinung (Analyse der Kurzfassung, 15.12.2026) - noch nicht von Alireza entschieden

- Reihenfolge: Punkt 7 (Offline-Text) sofort, Punkt 3 (Index) jederzeit nebenbei. Vorschlag "Punkt 9 vor Punkt 1"
  greift nicht ganz: der Ablehnungsgrund des Servers wird schon gespeichert (`sync_outbox.last_error`,
  `sync/push.ts:40`); Punkt 9 betrifft Fehler in Lernen/Test/Spiel, nicht den Abgleich. Punkt 1 kann `last_error`
  direkt anzeigen.
- Punkt 2: Variante (a) - neue Karten bei falscher Auswahl-Antwort nicht auf "Nochmal"; bei schon gelernten
  Karten "Nochmal" beibehalten; gesperrte Lektionskarten in Test und Spiel ausfiltern. Richtige Auswahl-Antwort
  soll nicht als "Gewusst" zaehlen - ist heute schon so (nur Testeintrag `is_test = 1`, Karte unveraendert).
  Methodische Begruendung, keine Vorgabe aus der FSRS-Doku.
- Punkt 4: Zielquote im Bereich 0,70-0,97 (Standard 0,90; Anki-Empfehlung fuer FSRS, vor dem Bau in der
  Anki-Doku pruefen). Lernschritte nur aus einer Auswahlliste, keine Schritte von 1 Tag oder laenger.
- Punkt 5: markieren und Umformulieren vorschlagen, Aussetzen nur als Option. Ankis Standard-Leech-Aktion
  (Aussetzen oder nur markieren) vor dem Bau in der Anki-Doku pruefen.
- Punkt 6: Mindestmenge an Bewertungen und Werkzeuge (`fsrs-rs`, `fsrs-optimizer`) aus dem Gedaechtnis genannt;
  Lizenz, aktuelle Mindestmenge und Zusammenspiel mit ts-fsrs 6.0.1 vor dem Bau pruefen.
- Vorgeschlagene Bau-Reihenfolge: 7, 3, 2(a), 1, 9, 5, 4, dann der Rest.

## Vertiefte Analyse (15.12.2026, Kernlogik gelesen) - noch nicht von Alireza entschieden

Gelesen: `study/queue.ts`, `study/review.ts`, `study/lesson-lock.ts`, `study/games/game.ts` (Kopf), `sync/push.ts`,
`sync/pull.ts`, `data/stats.ts` (Zaehlungen). Nichts gemessen.

### 14. Spiel bewertet die falsche Karte
- Befund: Spiele haengen an der Karte "Wort -> Bedeutung" (Vorlage 0, `study/games/game.ts:4-10`). Eine falsche
  Antwort im Artikel-Spiel ist ein echtes "Nochmal" auf dieser Karte (`relearnCards`).
- Folge: falscher Artikel setzt den Lernstand der Bedeutung zurueck, obwohl die Bedeutung nicht gefragt war;
  `lapses` steigt (verfaelscht Punkt 5); die Historie wird fuer Punkt 6 unsauber.
- Vorschlag: Grundregel "ein Spiel aendert nur die Karte, deren Wissen es abfragt". Artikel: eigene Kartenvorlage
  am Notiztyp Vokabel. Da der/die/das der ganze Antwortraum ist, kann das Spiel diese Karte vollwertig bewerten
  (auch richtige Antworten). Preis: eine Karte mehr je Nomen.
- Einteilung neuer Spiele:
  - Antwortraum vollstaendig (Artikel, Pluraltyp): eigene Karte, volle Bewertung.
  - Auswahl mit falschen Antworten (Bedeutung waehlen, Rektion `government`, Synonym, Luecke im Beispielsatz,
    Stilebene): nur Uebung; "Nochmal" nur, wenn das Spiel dieselbe Karte abfragt.
  - Schreiben (Wort mit Artikel tippen): volle Bewertung der Karte "Bedeutung -> Wort"; braucht Texteingabe im
    Spielrahmen.
  - Fachkarten (SAP): keine automatisch erzeugten Auswahlantworten; Quiz-Runde je Kapitel aus den vorhandenen
    Quizfragen (`study/quiz.ts`).
- Ersetzt fuer das Artikel-Spiel die Varianten a/b/c aus Punkt 2. Entscheidung Alireza noetig. Aufwand: mittel
  bis gross (neue Vorlage, Migration Server + App, Karten fuer vorhandene Nomen).

### 15. Schreibtisch und Buchseite bauen den Lernstapel mehrfach
- Befund: jede Zaehlung ruft `loadStudyCards` (`data/stats.ts:58`). Schreibtisch: einmal gesamt, je Buchzeile, je
  pausiertem Buch (`screens/today-screen.tsx:43`, `:78`, `:93`); Buchseite je Unterdeck
  (`screens/deck-screen.tsx:94`). Jeder Aufbau: zwei Abfragen auf die heutige Lernhistorie
  (`study/queue.ts:234`, `:249`) und eine Abfrage je aktivem Deck fuer neue Karten (`study/queue.ts:290-303`).
  Nach jeder Schreibaktion laeuft alles neu (Punkt 13).
- Vorschlag: einmal laden, Zahlen je Buch im Speicher bilden; neue Karten in einer Abfrage statt Schleife.
  Vorher messen (zusammen mit Punkt 3 und 13).
- Nutzen: unbekannt bis gemessen. Aufwand: mittel.

### 16. Abgleich mit zwei Geraeten
- Befund: Karten gelten als ganze Zeile, neuere gewinnt (`sync/pull.ts:55`). Wird dieselbe Karte auf zwei
  Geraeten vor dem Abgleich gelernt, bleiben beide Protokolleintraege, der Kartenstand kennt nur eine Antwort.
- Vorschlag: zuerst nur zaehlen (Protokolleintrag mit `is_test = 0` neuer als `cards.last_review_at`); erst bei
  Treffern Neuberechnung aus der Historie pruefen.
- Zu Punkt 1: wird ein Buch abgelehnt, scheitern auch seine Notizen/Karten am Fremdschluessel; "Erneut senden"
  muss alle abgelehnten Zeilen zugleich zuruecksetzen (Sendereihenfolge `sync/push.ts:55` stimmt dann).
- Erster Abgleich auf neuem Geraet: je Zeile eine Pruefabfrage plus Schreiben (`sync/pull.ts:48-62`); bei leerer
  Tabelle koennte die Pruefung entfallen. Nicht gemessen.

### 17. Kein Gesamtlimit fuer neue Karten
- Befund: in einem Buch begrenzt nur das Buch (`study/queue.ts:13-19`); mehrere Buecher in "Lerne ich gerade"
  addieren sich (3 Buecher = 60 neue pro Tag).
- Vorschlag: Obergrenze ueber alle Buecher in den Lerneinstellungen. Aufwand: klein bis mittel.

### 18. Kleinere Punkte
- Pausenbeginn speichern (`paused_at` am Buch), damit "x ueberfaellig seit der Pause" stimmt (Wissensdatei 4b).
- Reihenfolge der Wiederholungen bei Rueckstand: heute aelteste Termine zuerst (`study/queue.ts:281`); ob eine
  andere Reihenfolge besser ist, vor dem Bau in der FSRS-Doku pruefen.
- Lernserie auf dem Schreibtisch zeigen (wird berechnet, `data/statistics.ts`, Anzeige nur in der Statistik).
- Zurueckstellen von Geschwisterkarten gibt es schon (`study/queue.ts:233-241`) - kein Handlungsbedarf.

## Uebersicht und Struktur (15.12.2026, Bildschirme im Code gesichtet) - noch nicht von Alireza entschieden

Gesichtet: `screens/today-screen.tsx`, Texte/Routen in `deck-screen.tsx`, `library-screen.tsx`, `lessons-screen.tsx`,
`card-settings-screen.tsx`, `stats-screen.tsx`, Routen in `src/app/`. Nicht am Geraet angesehen.

### 19. Buchseite ist ueberladen
- Befund: eine Seite traegt Testen, Spielen, Statistik, Karten, "Weiter bei", Zustandsschalter mit Erklaertexten,
  Lektion, Inhaltsverzeichnis, Unterdecks, Buch-Einstellungen, Pensum, Kartenzahl, Fussleiste und Menue "..."
  (`screens/deck-screen.tsx`, 586 Zeilen).
- Idee: drei sichtbare Reiter. Inhalt (Standard: "Weiter bei" + Inhaltsverzeichnis), Ueben (Lernen, Testen,
  Spielen), Verwalten (Zustand, Einstellungen, Pensum, Karten, Statistik).

### 20. Drei Lern-Ebenen auf dem Schreibtisch
- Befund: "Alles lernen", je Regal "Regal lernen", je Buch "Buch lernen", dazu oeffnet die Zeile die Buchseite
  (`screens/today-screen.tsx:203-236`). Der Ring fuehrt in die Statistik, die ohnehin ein Tab ist (`:159-162`).
- Idee: ein Hauptknopf oben, je Buch ein kleines Start-Symbol in der Zeile, Regal-Knopf nur in der Bibliothek,
  Ring ohne Sprung.

### 21. Lektionen haben zwei Eingaenge
- Befund: Liste `/lessons` mit eigenen Filtern (`screens/lessons-screen.tsx`, Zeile in der Bibliothek
  `library-screen.tsx:133-135`) und der Abschnitt im Buch (`deck-screen.tsx:316-318`) zeigen denselben Inhalt.
- Idee: das Buch ist der einzige Ort; statt der Liste ein Schritt auf dem Schreibtisch "Naechste Lektion lesen:
  <Titel>". Erklaert zugleich, warum ohne gelesene Lektion keine neuen Karten kommen.

### 22. Zwei Gliederungen nebeneinander
- Befund: Bibliothek (Abteilung, Regal, Buch) und alte "Bereiche ohne Bibliothek" mit "Unterdecks"
  (`library-screen.tsx:187`, `deck-screen.tsx:374`).
- Idee: alte Bereiche in die Bibliothek ueberfuehren, danach ein Modell und ein Vokabular. Vorher pruefen, ob es
  solche Bereiche noch gibt.

### 23. Uebungsarten ohne klare Wirkung
- Befund: Lernen, Testen, Spielen, Lektions-Quiz; nicht sichtbar, was den Lernstand aendert.
- Idee: zwei Begriffe. "Lernen" zaehlt, "Ueben" (Test, Spiele, Quiz) zaehlt nicht. Passt zur Grundregel aus
  Punkt 14 und zum Reiter "Ueben" aus Punkt 19.

### 24. Einstellungen an vier Orten
- Befund: Lerneinstellungen (`/card-settings`), Blatt Buch-Einstellungen, Pensum im Detail (`/pensum`), Profil;
  Punkt 4 und 17 kaemen dazu.
- Idee: zwei Orte. Global im Profil als Vorgabe, je Buch als Abweichung; Pensum geht in den Buch-Einstellungen auf.

### 25. Ordner `study/` mischt Themen
- Befund: Terminlogik, Kartenanzeige, Wortschatz, Spiele und Lektionen in einem Ordner.
- Idee: `scheduling/`, `content/`, `vocabulary/`, `practice/`. Nur wenn ohnehin daran gearbeitet wird (wie Punkt 12).

Vorgeschlagene Reihenfolge: 20 und 21 (Schreibtisch als Tagesplan), dann 19 und 23 zusammen, danach 22 und 24.

## Weitere Ideen (15.12.2026) - noch nicht von Alireza entschieden

Nicht im Code geprueft, ob es einzelne davon schon gibt. Vor dem Bau jeweils pruefen.

### 26. Fehlerheft
- Idee: Uebungsrunde "heute falsch" / "diese Woche falsch", zaehlt nicht fuer den Lernstand. Den Filter "zuletzt
  falsch" gibt es bisher nur je Spiel (`study/games/game.ts:67-73`).

### 27. Eselsbruecke bei hartnaeckigen Karten
- Idee: wird eine Karte zum Problemfall (Punkt 5), nach einer Eselsbruecke fragen (Feld `mnemonic` gibt es,
  `study/vocabulary-fields.ts:44-54`), statt nur zu markieren.

### 28. Karte beim Lernen markieren
- Idee: Knopf "unklar / fehlerhaft" waehrend der Sitzung; spaeter in der Kartenliste filtern und korrigieren.
  Ablage z. B. in `notes.tags`.

### 29. Erklaer-Karten fuer SAP
- Idee: Kartentyp "Erklaere in eigenen Worten" mit Selbstbewertung, je Lektion ein bis zwei Stueck. Prueft
  Verstaendnis statt Wiedererkennen von Formulierungen.

### 30. Aufholmodus nach einer Pause
- Idee: Rueckstand ueber mehrere Tage verteilen statt alles am ersten Tag; solange keine neuen Karten.

### 31. Hinweis bei verfehlter Zielquote
- Idee: Statistik zeigt erreichte Quote und Ziel (`screens/stats-screen.tsx:147-149`); daraus je Buch ein Hinweis,
  wenn die Quote deutlich unter dem Ziel liegt.

### 32. Auswirkung vor dem Aendern zeigen
- Idee: beim Verstellen von "neue pro Tag" die erwartete Zahl an Wiederholungen anzeigen (Grundlage: 7-Tage-
  Prognose der Statistik).

### 33. Export
- Idee: Karten und Lernhistorie als Datei (CSV oder Anki-Format), unabhaengig von Supabase.

Einschaetzung: groesste Wirkung bei kleinem Aufwand bei 28 und 26.

## Vorschlaege aus der Gesamtsicht (17.12.2026)

Grundlage: docs/App-Ueberblick.md. Pfade relativ zu frontend/src/features/flashcards/. Nichts gemessen.
Umgesetzt am 17.12.2026 (am Geraet noch nicht geprueft):
- 37: "Karten lernen" startet /study mit deck = Abschnitt der Lektion.
- 43: beginSyncPause() in sync/sync-triggers.tsx; Lernen, Test, Spiel pausieren den Abgleich, beim Verlassen ein Abgleich.
- 40: Blatt speichert Wiederholungen pro Tag; Link zum Pensum entfernt; Niveau-Filter nur bei Notizen mit Niveau
  im Buch (oder schon gesetztem Filter).
- 41: Ziele nur Buch, Kapitel, Abschnitt und Bereiche ohne Bibliothek, in Gliederungsreihenfolge.
- 38: Statistik-Auswahl = Alle, Buecher in "Lerne ich gerade", Bereiche ohne Bibliothek.
- 34 (teilweise): Seitentitel "Schreibtisch"; "Kapitel/Abschnitt anlegen" je Ebene; "Loeschen" statt "Deck loeschen".
  Offen: "Unterdecks" und "Lernpensum" bleiben fuer Bereiche ohne Bibliothek (faellt mit 35 weg). "Gelernt" heisst
  ueberall "mindestens einmal gelernt" (state <> 0 bzw. reps > 0), gefestigt heisst "sicher"; die Konzeptstelle
  "gelernt = gefestigt" ist damit ueberholt.
Umgesetzt am 17.12.2026, Block 2 (am Geraet noch nicht geprueft; tsc, eslint ohne Befund, jest 270 gruen):
- 35: Einrichtung = Abteilung, Regal (vorhanden oder neu), Buchname; Buch kommt auf den Schreibtisch
  (data/areas.ts createSetupBook). Fehlen Abteilungen (neues Konto), legt die Einrichtung die vier festen an.
  "Neuer Bereich" im "+" entfaellt, Sprach-Unterdecks mit eigenen Lernoptionen ebenso. Alte Bereiche in der
  Cloud (Englisch mit 3 Unterdecks, 0 Karten; SAP FI mit Organisation, 1 Karte): Alireza verschiebt die Karte
  und loescht beide in der App (Entscheidung 17.12.). Anzeige fuer Decks ohne Ebene bleibt als Rueckfall;
  createArea dient nur noch den Tests.
- 36: je Buch auf dem Schreibtisch Zeile "Naechste Lektion: <Titel>" (erste ungelesene Lektion in
  Gliederungsreihenfolge, nicht in pausierten Kapiteln/Abschnitten; data/bookshelf.ts nextLessonOf). Die
  Lektionsliste in der Bibliothek bleibt wie bisher (Entscheidung 17.12.).
- 39: Abschnitt = Lektion lesen, Pausieren, Kartei-Box, Knopf "Karten"; Kapitel = Pausieren, Inhalt, Knopf
  "Karten"; Buch = Weiter bei, Knopfreihe, Inhalt, aufklappbar "Verwalten" (Zustand, Kartei-Box,
  Buch-Einstellungen, Kartenzahl). Decks ausserhalb Buch/Kapitel/Abschnitt behalten die volle Seite.

#### Uebersicht und Struktur
34. Begriffe vereinheitlichen. Beleg: Tab "Schreibtisch", Seitentitel "Heute", Ueberschrift "Schreibtisch"
    (core/i18n/de.ts:87, :213, :230); auf der Buchseite "Unterdeck anlegen", "Deck loeschen", "Unterdecks",
    "Lernpensum" (screens/deck-screen.tsx:229, :239, :374, :407). "Gelernt" hat drei Bedeutungen: Bibliothek
    state <> 0 (data/bookshelf.ts:97-98), Lektion reps > 0 (data/lessons.ts:8), Konzept "gelernt = gefestigt"
    (Wissensdatei 5). Nutzen: eine Sprache in der ganzen App. Aufwand: klein.
35. Ein Modell statt zwei (schaerft Punkt 22). Beleg: leere App leitet zur Einrichtung (screens/today-screen.tsx:136),
    die einen Bereich ohne Ebene anlegt (Wissensdatei 4a); "+" bietet "Neuer Bereich" weiter an
    (components/create-menu.tsx:18). Solche Bereiche stehen nicht auf dem Schreibtisch, zaehlen aber in Ring und
    "Alles lernen" mit (today-screen.tsx:89-90, study/library-scope.ts:66-68). Vorschlag: Einrichtung legt Regal und
    Buch in einer Abteilung an, "Neuer Bereich" entfaellt. Ob es heute noch alte Bereiche gibt: nicht geprueft.
    Nutzen: ein Vokabular, erklaerbare Zahlen. Aufwand: mittel.
36. Lektionen ins Buch und auf den Schreibtisch (ergaenzt Punkt 21). Beleg: Liste kennt nur die drei festen Spuren
    (data/lessons.ts:17, Server-Pruefung lernen/23), ist buchuebergreifend und nur ueber die Bibliothek erreichbar
    (screens/library-screen.tsx:131-136); der Schreibtisch zeigt keine Lektionen (today-screen.tsx:5), obwohl neue
    SAP-Karten nur nach dem Lesen kommen (study/lesson-lock.ts). Vorschlag: Schreibtisch-Zeile "Naechste Lektion:
    <Titel>" je Buch; Liste nur noch fuer Tageslektionen. Aufwand: mittel.
37. Fehler: "Karten lernen (n)" zaehlt anders, als die Sitzung startet. Beleg: Zaehlung mit Startdeck = Abschnitt
    (screens/lesson-screen.tsx:41-47), Start ohne Deck (lesson-screen.tsx:92, screens/study-screen.tsx:62-65); ohne
    Startdeck gelten Schreibtisch- und Pausenregel (library-scope.ts:59-69). Buch im Regal oder pausiert, Kapitel
    pausiert: Knopf zeigt n, Sitzung ist leer. Aus dem Code abgeleitet, nicht am Geraet geprueft. Aufwand: klein.
38. Statistik-Auswahl zeigt Abteilungen. Beleg: Auswahl = oberste Decks (screens/stats-screen.tsx:34, :48-52).
    Vorschlag: Alle plus Buecher in "Lerne ich gerade". Aufwand: klein.
39. Buchseite je Ebene abspecken (Alternative zu den Reitern aus Punkt 19). Beleg: eine Datei zeichnet Buch,
    Kapitel, Abschnitt und alten Bereich mit denselben Bloecken (deck-screen.tsx:269-411). Vorschlag: Abschnitt =
    Lektion, Lernen, Karten; Kapitel = Abschnitte; Buch = Weiter bei, Inhalt, Rest unter "Verwalten". Aufwand: mittel.
40. Buch-Einstellungen vollstaendig, Pensum-Seite fuer Buecher streichen (schaerft Punkt 24). Beleg: das Blatt
    speichert Wiederholungen pro Tag nicht (data/bookshelf.ts:294-299); dafuer fuehrt ein Link zum Pensum, das fuer
    ein Buch genau eine Zeile zeigt (data/pensum.ts:99-104). Niveau-Filter erscheint bei jedem Buch
    (deck-screen.tsx:447-451), Niveau gibt es nur bei Sprachen (lernen/12). Aufwand: klein.
41. Karte anlegen: nur sinnvolle Ziele. Beleg: Zielliste = alle Decks nach Anlegezeit, auch Abteilungen und Regale
    (screens/note-editor-screen.tsx:69-80); eine Karte dort liegt in keinem Buch (library-scope.ts:73-80). Vorschlag:
    nur Buch, Kapitel, Abschnitt, in Gliederungsreihenfolge. Aufwand: klein.

#### Lernmethodik
42. Knopfzahl bei "Alles lernen" kommt aus der aeltesten Lernoption. Beleg: study/queue.ts:91-105,
    study-screen.tsx:117; Termine dagegen je Buch der Karte (:115-116). Heute ohne Folge, weil die Knopfzahl nicht
    einstellbar ist; mit Punkt 4 zusammen loesen. Aufwand: klein.
43. Abgleich kann in eine Lernsitzung fallen. Beleg: Absicht "waehrend der Sitzung nicht" (study/review.ts:6), die
    Ausloeser Vordergrund und Netz kennen die Sitzung nicht (sync/sync-triggers.tsx:46-57); danach ist Rueckgaengig
    nicht mehr moeglich (review.ts:78-82). Nicht am Geraet geprueft. Aufwand: klein.
44. Lernbestimmende Einstellung nur je Geraet. Beleg: Schreibtisch-Reihenfolge in AsyncStorage
    (data/desk-order.ts:3). Aufwand: mittel (Migration); niedrige Prioritaet.

#### Performance (nicht gemessen)
45. Ergaenzung zu Punkt 15: je Buch auf dem Schreibtisch laedt getOutline alle Decks, alle Kartenzahlen und alle
    Lektionen (bookshelf.ts:113-124, today-screen.tsx:50); jeder Aufbau des Lernstapels laedt alle Lernoptionen und
    den Deckbaum (queue.ts:197-206), der Ring den Baum noch einmal (data/stats.ts:109); der Karteneditor fragt den
    Pfad je Deck einzeln ab (note-editor-screen.tsx:74-79). Erst messen.

#### Pruefung der Punkte 14-33
- Punkt 2 (Zusatz) bestaetigt: Test und Spiel filtern weder Lektionssperre noch Pause (study/test-mode.ts:63-68,
  study/games/game.ts:116-123).
- Punkt 21 stimmt mit zwei Eingaengen; der Schreibtisch hat seit dem 10.12. keinen.
- Punkt 24: Speicherorte sind deck_configs, decks (Zustand), AsyncStorage, local_meta.
- Punkt 28: Bearbeiten beim Lernen gibt es schon (study-screen.tsx:253-255), Markieren nicht.
- Weitere Spiele: nichts ueber Punkt 14 hinaus; erst die Entscheidung dort.

#### Beginn (hoechstens fuenf)
1. Punkt 37 - Fehler im Hauptweg der SAP-Lektionen, klein.
2. Punkt 35 mit 34 - ein Modell und eine Sprache; Grundlage fuer alles Weitere an der Uebersicht.
3. Punkt 36 - der Schreibtisch zeigt, warum keine neuen Karten kommen.
4. Punkt 40 - ein Ort fuer die Buch-Einstellungen, eine Seite weniger.
5. Punkt 2/14 - Entscheidung zur Wirkung der Spiele, vor jedem weiteren Spiel.

## Blockplan fuer alle offenen Punkte (17.12.2026, von Alireza bestaetigt)

Je Block eine neue Sitzung, nacheinander (nie parallel). Vor dem Bau kurzer Plan, nach dem Bau tsc, eslint, jest
im Ordner frontend, Stand hier nachtragen, Alireza sagen, was er pruefen soll. Build, Deploy macht Alireza.
Erledigt bzw. ersetzt: 19 (durch 39), 21 (durch 36; Lektionsliste bleibt), 22 (durch 35), 24 teilweise (durch 40),
34-41, 43.

Entscheidungen 17.12.2026:
- Punkt 2: Variante (a). Falsche Antwort in Test/Spiel setzt bei NEUEN Karten kein "Nochmal" (kein Tageslimit
  verbraucht); schon gelernte Karten weiter "Nochmal"; gesperrte Lektionskarten aus Test und Spiel ausfiltern.
- Punkt 14: ja, eigene Artikel-Karte je Nomen (neue Vorlage, Migration Server + App).
- Punkt 6: spaeter, nicht in diesen Bloecken.
- cards:send: bei unbekanntem ersten Namen in "Bereich:" abbrechen statt Bereich ohne Bibliothek anzulegen
  (Anlass: "SAP FI" aus fachkarten-p087).

| Block | Punkte | Hinweis |
|---|---|---|
| 3 Daten und Texte | 1 (mit Zusatz aus 16: alle abgelehnten Zeilen zugleich zuruecksetzen), 3, 7, 9, 10, 11, cards:send-Abbruch | klein |
| 4 Lernmethodik | 2 (a), 5, 27, 4 mit 42, 17 | 4/5: Anki-Doku vorher pruefen (Zielquote-Bereich, Leech-Aktion) |
| 5 Uebersicht | 20, 23, 24 (Rest), 18, 31, 32 | 18 paused_at braucht Migration Server + App |
| 6 Ueben | 26, 28, 29 | |
| 7 Artikel-Karte | 14 | Migration Server + App, Karten fuer vorhandene Nomen |
| 8 Performance | 13, 15, 45 | erst nach Messung am Geraet durch Alireza |
| 9 Rest | 30, 33, 16, 44, 8 | |
| spaeter | 6 | |
| nebenbei | 12, 25 | nur wenn ohnehin an der Datei gearbeitet wird |

## Stand Block 3 (17.12.2026, umgesetzt, nicht committet, am Geraet noch nicht geprueft)

- 1 + Zusatz 16: `sync/sync-engine.ts` `retryFailedChanges()` setzt alle Zeilen mit `failed = 1` zugleich auf 0;
  `updateCounts` liest den letzten `last_error` (`failedError` in `sync/sync-status.ts`).
  `components/sync-notice.tsx` zeigt "Letzter Fehler: ..." und Knopf "Erneut senden" (danach `requestSync()`;
  bei offener Lernsitzung erst nach deren Ende). Neue Schluessel `flashcards.sync.lastError`, `.retry`.
- 3: lokale Migration 11 `review_logs_reviewed_idx ON review_logs (reviewed_at)` (`db/schema.ts`).
- 7: `offline` in de/en/fa: "Offline - wird abgeglichen, sobald wieder Netz da ist."
- 9: study-, test-, game-screen melden den Fehler per `reportError` (Quelle `flashcards study/test/game answer`).
- 10: `data/decks.ts` createConfig nutzt `DEFAULT_CONFIG` (`study/queue.ts`); new_card_order, level_filter,
  require_reading bleiben dort, weil `DEFAULT_CONFIG` sie nicht kennt.
- 11: `src/core/home/home-screen.tsx` entfernt (grep: nirgends importiert); `docs/lernen/00-ueberblick.md`
  angepasst. i18n-Schluessel `home.*` bleiben. Beim naechsten Abgleich mit base-app beachten.
- cards:send: `planSend` (`send/lesson-file.ts`) prueft vorab den ersten Namen jedes Bereichs (Kopf und Karten)
  und bricht mit "Unbekannter Bereich: "<Name>" (<Lektion>) ... Nichts gesendet." ab. Tests angepasst, neuer
  Test fuer den Abbruch.
- Pruefung: `npx tsc --noEmit` ok, `npx expo lint` ok, `npx jest` 35 Suiten / 271 Tests ok.
- Naechster Block: 4 (Lernmethodik).

## Stand Block 4 (17.12.2026, umgesetzt, nicht committet, am Geraet noch nicht geprueft)

Anki-Doku geprueft: Zielquote im Anki-Quelltext (`ts/routes/deck-options/FsrsOptions.svelte`) min 0.70, max 0.99,
Handbuch empfiehlt unter 97 %. Leech (Handbuch "Leeches"): Schwelle 8 Lapses, danach Warnung alle 4 (12, 16, ...),
Standard markieren und aussetzen. ts-fsrs 6.0.1: Lernschritt-Einheiten m, h, d.

- 2 (a): `relearnCards` (`study/test-mode.ts`) aendert nur Karten mit `state <> 0`; neue Karten bleiben neu (nur
  Testeintrag `is_test = 1`, "zuletzt falsch" im Spiel geht weiter). `pickTestCards` und `pickGameQuestions` filtern
  mit `unlockedCardSql('c')`. Testergebnis: Knopf zaehlt nur gelernte falsche Karten, Hinweistext ergaenzt.
- 4 + 42: Buch-Einstellungen, Bereich "Fortgeschritten": Zielquote 70-99 %, Lernschritte, Lernschritte vergessener
  Karten (Text "1m 10m", `parseSteps` in `data/bookshelf.ts`, ungueltig = Speichern gesperrt), Antwortknoepfe 3/4.
  Keine Migration. Befund: Kapitel haben eigene `config_id`, die beim Kopieren der Buch-Konfiguration alt bleibt.
  Darum `effectiveConfigId` (`study/queue.ts`): in einem Buch gelten die Lernoptionen des Buches fuer Termine und
  Knoepfe, ausserhalb die des Decks; `StudyCard.config_id` traegt diesen Wert (auch `loadStudyCardById`).
  42: Knopfzahl je aktueller Karte (`study-screen.tsx`).
- 5: `study/leech.ts` (Schwelle 8, Warnung bei 8, 12, 16 ...). Kein automatisches Aussetzen (keine Oberflaeche zum
  Wieder-Einsetzen; Entscheidung 17.12.2026). Kartenliste: Filter "Oft vergessen" (`lapses >= 8`). Lernen: Hinweis
  nach einem "Nochmal", das die Schwelle erreicht.
- 27: im Hinweis Knopf "Eselsbruecke notieren" (Vokabel: Editor mit `show=mnemonic`, Feld auch wenn in den
  Einstellungen ausgeblendet) bzw. "Karte bearbeiten".
- 17: Gesamtlimit neue Karten pro Tag in den Lerneinstellungen (Karte Schreibtisch), 0 = aus, je Geraet
  (`data/new-total-limit.ts`, AsyncStorage; abgeglichen erst mit Punkt 44). `loadStudyCards` nimmt es ueber
  `StudyFilter.newTotalLimit`; Lernen, Lektion, Schreibtisch, Buchseite und Statistik geben es mit.
- Pruefung: `npx tsc --noEmit` ok, `npx expo lint` ok, `npx jest` 36 Suiten / 278 Tests ok.
- Naechster Block: 5 (Uebersicht).

## Stand Block 5 (17.12.2026, umgesetzt, nicht committet, am Geraet noch nicht geprueft)

Entscheidungen 17.12.2026: Wiederholungen "Termin, dann zufaellig"; Hinweis Zielquote ab 10 Prozentpunkten und
30 Wiederholungen; Prognose mit ts-fsrs (Annahme "Gut"); Pensum-Seite streichen.

- 20: Schreibtisch (`screens/today-screen.tsx`): Ring/Kopf nicht mehr antippbar, darunter "Lernserie: x Tage in
  Folge" (18). Ein Hauptknopf "Alles lernen"; je Regal nur noch die Ueberschrift (Regal lernen gibt es in der
  Bibliothek); je Buch ein Start-Symbol (`IconButton`, neues Icon `play` in `shared/ui/icons.tsx`) rechts neben der
  Zeile statt der Link-Zeile "Lernen". `shared/ui/list-row.tsx` unveraendert. Beim Abgleich mit base-app: Icon `play`.
- 23: Buchseite: Testen und Spielen unter "Ueben" mit Hinweis "zaehlt nicht als Lernen ..." (`deck.practice`,
  `deck.practiceHint`). Spiele-Texte an Block 4 angepasst (neue Karten bleiben neu); Ergebnis zeigt "x Karten kommen
  bald wieder" nur fuer falsche, schon gelernte Karten (`GameAnswer.relearned`, `study/games/game.ts`).
- 24 Rest: Pensum-Seite entfernt (`screens/pensum-screen.tsx`, `app/pensum.tsx`, Stack-Eintrag). Zwei Orte: Profil >
  Lerneinstellungen (Geraet) und Buch-Einstellungen. Bereiche ohne Bibliothek haben keine Einstellungszeile mehr.
  i18n: `pensum.*` bis auf newPerDay, reviewsPerDay, decrease, increase entfernt, `deck.pensum` und `stats.open`
  entfernt, `desk.learnShelf` entfernt, `desk.learnBook` = Beschriftung des Start-Symbols. `data/pensum.ts` bleibt
  (`getPensum` fuer die Prognose und Tests, `setDeckConfig`, `MAX_PER_DAY`). Noch veraltet beschrieben in
  `docs/lernen/15-lernpensum.md`, `docs/App-Ueberblick.md`, `docs/Karteikarten-Wissen.md` (nicht angepasst).
- 18 paused_at: Server `backend/supabase/migrations/20261217090000_deck_paused_at.sql` (timestamptz), App Migration 12
  (`db/schema.ts`), `sync/table-specs.ts` (time), `core/supabase/database.types.ts`, `Deck.paused_at`.
  `setBookState` und `setDeckFlag('is_open')` setzen den Beginn beim Pausieren, behalten ihn, solange pausiert, und
  leeren ihn beim Fortsetzen. "x ueberfaellig seit der Pause" = Karten in Lernen/Wiederholen mit Termin zwischen
  paused_at und jetzt, ohne Tageslimit (`countDueSincePause`, `data/stats.ts`). Vor dem 17.12. pausierte Buecher
  (paused_at leer) zaehlen wie bisher. Rollout: erst Server-Migration, dann App.
- 18 Reihenfolge: Anki-Handbuch "Review Sort Order": Standard "Due date, then random", empfohlen ohne grossen
  Rueckstand; bei grossem Rueckstand mit FSRS "Ascending retrievability". Umgesetzt: `sortReviews` (`study/queue.ts`)
  - aeltere Lerntage zuerst, je Tag gemischt; die Mischung ist je Tag fest (Hash aus Karten-Id und Tag), damit
  Zaehlung und Sitzung unter Tageslimits dieselben Karten waehlen.
- 18 Lernserie: `getCurrentStreak` (`data/statistics.ts`), gleiche Tage wie die Statistik "Alle".
- 31: Statistik bei gewaehltem Buch/Bereich: Hinweis, wenn die Trefferquote der letzten 30 Tage mindestens 10 Punkte
  unter dem Ziel liegt und mindestens 30 Wiederholungen vorliegen (`isBelowTarget`, `stats.belowTarget`). Nur Befund,
  keine Empfehlung im Text.
- 32: Buch-Einstellungen unter "Neu pro Tag": "Naechste 7 Tage: x Wiederholungen faellig, dazu y Antworten durch z
  neue Karten (gerechnet mit Gut ...)" (`data/review-forecast.ts`). x = Karten des Buches in Lernen/Wiederholen mit
  Termin in den 7 Lerntagen, ohne Tageslimit; z = Tag fuer Tag min(neu pro Tag, wartende) mit den wartenden aus
  `getPensum`; y = Simulation mit ts-fsrs, Lernoptionen aus dem Blatt, ohne Fuzz. Nicht beruecksichtigt: Gesamtlimit
  je Geraet, Nochmal/Schwer. Befund: mit den Standardgewichten springt eine Karte nach dem zweiten "Gut" auf etwa
  10 Tage (Lernschritte 1m 10m), daher bringt jede neue Karte in 7 Tagen nur 1 weitere Antwort (y = z).
- Tests: neue Datei `data/block5.test.ts` (paused_at, Zaehlung seit Pause, sortReviews, isBelowTarget, Prognose),
  `games.test.ts` um `relearned` ergaenzt.
- Pruefung: `npx tsc --noEmit` ok, `npx expo lint` ok, `npx jest` 37 Suiten / 285 Tests ok.
- Naechster Block: 6 (Ueben: 26, 28, 29).

## Stand Block 6 (17.12.2026, umgesetzt, nicht committet, am Geraet noch nicht geprueft)

Entscheidungen 17.12.2026 (Alireza: "mach du, was logischer ist"): Erklaerkarte = Fachkarte mit Schlagwort statt
eigenem Notiztyp (keine Migration); nur Hinweis, kein Textfeld; Fehlerheft nur im Test (Schreibtisch bleibt schlank).
Keine Migration in diesem Block.

- 26 Fehlerheft: Test-Seite (`screens/test-screen.tsx`) Auswahl "Fehlerheft: Alle / Heute falsch / Letzte 7 Tage
  falsch". `TestOptions.mistakes`, `mistakesSince` (`study/test-mode.ts`): Karte mit `review_logs.rating = 1` (Lernen,
  Test oder Spiel) seit Beginn des Lerntags bzw. 6 Lerntage davor. Waehlt man einen Zeitraum, springt "Karten" auf
  "Alle", weil falsche neue Karten neu bleiben (Block 4, Punkt 2 a). Zaehlt wie jeder Test nicht als Lernen.
- 28 Markieren: Lernen, Kopfzeile Symbol Fahne (neues Icon `flag`, `shared/ui/icons.tsx`; beim Abgleich mit base-app
  beachten). Tippen setzt/entfernt Schlagwort `markiert` in `notes.tags` (`setNoteMarked`, `data/notes.ts`; abgeglichen),
  Hinweis "Markiert. Du findest die Karte ...". Kartenliste: Filter "Markiert" (`BrowseBox 'marked'`,
  `data/card-browser.ts`). Editor: bei markierter Notiz Text "Markiert ..." und Knopf "Markierung entfernen".
  `getNote` liefert jetzt `tags`.
- 29 Erklaerkarten: Fachkarte mit Schlagwort `erklaeren`. Lernen zeigt vor dem Aufdecken "Erklaerkarte: erst in
  eigenen Worten erklaeren ..., dann aufdecken und ehrlich bewerten"; Bewertung mit den normalen Knoepfen.
  Lektionsdatei: Zeile `Art: erklaeren` (auch `erklären`) je Karte (`send/lesson-file.ts`), anderer Wert = Fehler,
  nichts gesendet. `scripts/send-cards.ts` schreibt `tags: [Lektions-Tag, ...card.tags]`. `docs/fachkarten-prompt.md`:
  Kartenart "Erklaeren", je Lektion ein bis zwei. Schon gesendete Karten bleiben ohne Schlagwort.
  Geprueft: in `lektionen/` steht "Art :" nur im Lektionstext von p019 (kein Kartenfeld, unkritisch).
- i18n de/en/fa: `study.mark`, `.unmark`, `.markedHint`, `.explainHint`, `browse.marked`, `note.marked`,
  `test.mistakes`, `.mistakesAll`, `.mistakesToday`, `.mistakesWeek`, `.mistakesHint`.
- Tests: neue Datei `data/block6.test.ts` (Zeitraum, Fehlerauswahl, Markieren mit Filter und Outbox, Lektionsdatei).
- Pruefung: `npx tsc --noEmit` ok, `npx expo lint` ok, `npx jest` 38 Suiten / 290 Tests ok.
- Naechster Block: 7 (Artikel-Karte, Punkt 14; Migration Server + App, naechste lokale Nummer 13).

## Stand Block 7 (17.12.2026, umgesetzt, nicht committet, am Geraet noch nicht geprueft)

Entscheidung 17.12.2026: Artikel-Karten erscheinen auch beim normalen Lernen (wie jede Karte, Tageslimit neue
Karten gilt). Grundregel: ein Spiel aendert nur die Karte, deren Wissen es abfragt.

- Vorlage: Notiztyp Vokabel, dritte Vorlage ord 2 "Artikel" (ID ...307, vorne `{{word}}`, hinten
  `{{article}} {{word}}`). Server `backend/supabase/migrations/20261217100000_vocabulary_article_template.sql`, App
  Migration 13 (`db/system-note-types.ts`, `ARTICLE_TEMPLATE_ORD`; `SystemTemplate.migration` neu, damit
  `systemNoteTypeSql` spaeter hinzugefuegte Vorlagen anlegt). Rollout: erst Server-Migration, dann App; alte
  App-Versionen legen nach dem Abgleich fuer jede Vokabel eine Karte ord 2 an, also alle Geraete zeitnah aktualisieren.
- Karten: `data/article-cards.ts` `syncArticleCards` - nur fuer passende Nomen (Regel des Spiels: ein Artikel, ein
  Wort, nicht "nur Plural", nicht mehrdeutig ueber alle Vokabeln). Fehlt die Karte: anlegen (Deck der vorhandenen
  Karte der Notiz); geloescht: wiederherstellen mit Lernstand; passt nicht mehr: als geloescht markieren.
  Karten-ID aus der Notiz-ID abgeleitet (`articleCardId`, letzte 12 Stellen per XOR), damit zwei Geraete dieselbe
  Karte erzeugen (Server `unique (note_id, template_ord)`); eine vorhandene Karte wird ueber (note_id, ord) gefunden.
- Aufrufe: `createNote`, `updateNote`, `deleteNote` (Vokabel), Anki-Import (`run-import.ts`), Abgleich
  (`sync/sync-engine.ts` `updateArticleCards`: nach jedem Abgleich mit geholten Zeilen und einmal fuer alle
  vorhandenen Nomen, Merker `article_cards_checked` in `local_meta`). Neue Karten gehen mit dem naechsten Abgleich.
  `createNote` und Import legen ord 2 nicht mehr pauschal an (`cardTemplateOrds`). `cards:send` unveraendert
  (nur Karte 0); die Artikel-Karte entsteht beim Abgleich auf dem Geraet.
- Spiel (`study/games/game.ts`): `Game.templateOrd` und `Game.rating`. Artikel-Spiel: Karte ord 2, `rating 'full'`:
  richtig = "Gewusst", falsch = "Nochmal", echter Lerneintrag (is_test 0, source `game:articles`, `answerCard` hat
  neuen Parameter `source`), zaehlt als Lernen, auch bei neuen Karten. Die Karte "Wort -> Bedeutung" bleibt
  unberuehrt. `rating 'practice'` = bisheriges Verhalten (fuer spaetere Spiele mit Auswahlantworten).
- Lernen (`screens/study-screen.tsx`): Artikel-Karte zeigt vorne das Nomen mit Hinweis "Artikel-Karte: Welcher
  Artikel ...", hinten "die Pest"; alte Notizen werden wie im Spiel zerlegt.
- Test: Artikel-Karten ausgeschlossen (`pickTestCards`).
- i18n de/en/fa: `study.articleHint`, `games.articles.effect` neu; `games.effect` entfernt; `games.intro` und
  `deck.practiceHint` angepasst.
- Tests: neue Datei `data/block7.test.ts` (Vorlage gegen Server-Datei, ID, Regel beim Anlegen/Aendern/Loeschen,
  vorhandene Notizen, Karte anderer ID, Test ohne Artikel-Karten); `games.test.ts` auf volle Bewertung umgestellt
  (plus Fall `practice`); `schema.test.ts` drei Vorlagen.
- Pruefung: `npx tsc --noEmit` ok, `npx expo lint` ok, `npx jest` 39 Suiten / 299 Tests ok.
- Naechster Block: 8 (Performance: 13, 15, 45; erst nach Messung am Geraet durch Alireza).

## Stand Block 8 (17.12.2026, umgesetzt, nicht committet, am Geraet noch nicht geprueft)

Entscheidung 17.12.2026: ohne vorherige Messung am Geraet gebaut (Alireza). Zahlen und Verhalten bleiben gleich,
nur weniger Abfragen.

- Punkt 13 (`data/use-local-data.ts`): `useLocalQuery` setzt `subscribed: useIsFocused()` (TanStack Query 5.108,
  `useIsFocused` aus expo-router). Nach einer Schreibaktion oder einem Abgleich laden sofort nur die Abfragen des
  sichtbaren Bildschirms neu; verdeckte Bildschirme (andere Tabs, Stapel darunter) sind nur als veraltet markiert
  und laden beim Zurueckkehren (veraltet + neuer Beobachter = neu laden). Invalidierung selbst unveraendert.
- Punkt 15 (`study/queue.ts`): `StudySnapshot` / `loadStudySnapshot(db, now)` - Deckbaum, Lernoptionen, heutige
  Antworten (Gegenrichtung) und heute gelernt je Deck einmal lesen. `loadStudyCards` hat neuen letzten Parameter
  `snapshot`; ohne ihn liest es wie bisher alles selbst. Neue Karten je Deck werden im Schnappschuss gehalten
  (laengste gelesene Menge je Deck; kuerzere Grenze = Anfang davon; nicht bei Lektionsfilter). Anderer Zeitpunkt
  als der des Schnappschusses -> Fehler. `loadConfig` (2 Abfragen) ersetzt durch `configOf` im Speicher.
  `data/stats.ts`: `getDeckCounts` (neu `snapshot`, `deckIds`), `getTodayCounts`, `getTodayProgress` (Baum aus dem
  Schnappschuss) nehmen ihn mit. Schreibtisch (`screens/today-screen.tsx`): ein Schnappschuss je Aufbau fuer
  Gesamtzahl, alle Buch-, Regal-, Bereichszeilen und pausierte Buecher; Deckbaum-IDs je Zeile nur noch einmal.
  Buchseite (`screens/deck-screen.tsx`): ein Schnappschuss fuer Deck und Unterdecks.
- Punkt 45 (`data/bookshelf.ts`): `loadOutlineData` (alle Decks, Kartenzahlen, Lektionen) einmal lesen,
  `getOutline(db, rootId, data?)`. Schreibtisch: einmal je Aufbau statt je Buch; Bibliothek nutzt die schon
  gelesene Deckliste. Karteneditor-Pfad: war schon eine rekursive Abfrage (kein Handlungsbedarf).
- Nicht gemacht: neue Karten in einer einzigen SQL-Abfrage statt Schleife je Deck (der Zwischenspeicher deckt
  die Wiederholung ueber mehrere Zaehlungen ab; die erste Zaehlung fragt weiter je Deck).
- Tests: neue Datei `data/block8.test.ts` (Zaehlungen und Ring mit/ohne Schnappschuss gleich, mit Lernkarten,
  Antworten von heute und Tageslimit; Lernstapel-Reihenfolge gleich nach vorheriger kleinerer Grenze; falscher
  Zeitpunkt; Gliederung aus gemeinsamen Daten gleich).
- Pruefung: `npx tsc --noEmit` ok, `npx expo lint` ok, `npx jest` 40 Suiten / 303 Tests ok.
- Naechster Block: 9 (Rest: 30, 33, 16, 44, 8).

## Stand Block 9 (17.12.2026, umgesetzt, nicht committet, am Geraet noch nicht geprueft)

Plan von Alireza bestaetigt (17.12.2026). Kleine Gestaltung selbst entschieden: Aufholmodus 7 Lerntage, Angebot
ab 30 ueberfaelligen Wiederholungen, CSV mit Semikolon, kein Anki-Format.

- 44 Lerneinstellungen abgeglichen: neue Tabelle `study_settings`, eine Zeile je Organisation (`id =
  organization_id`, Server prueft das), Spalten `desk_order`, `new_total_limit`, `catch_up_until`. Server
  `backend/supabase/migrations/20261217110000_study_settings.sql` (Trigger, Index, RLS wie die anderen Tabellen),
  App Migration 14 (`db/schema.ts`), `SYNCED_TABLES` (zuletzt gesendet), `sync/table-specs.ts`,
  `core/supabase/database.types.ts`. Lesen/Schreiben: `data/study-settings.ts` (`loadStudySettings`,
  `saveStudySettings`). `data/desk-order.ts` und `data/new-total-limit.ts` haben nur noch Parser und den alten
  AsyncStorage-Wert; `adoptDeviceSettings` uebernimmt ihn einmal nach dem ersten vollstaendigen Abgleich
  (`sync/sync-engine.ts`, Merker `device_settings_adopted`), nur wenn er vom Standard abweicht und noch keine Zeile
  da ist. Lerneinstellungen-Seite speichert ueber `useLocalMutation` (braucht die Organisation, also einmal
  abgeglichen). Schreibtisch liest die Reihenfolge mit den Zaehlungen. Rollout: erst Server-Migration, dann App.
  Nicht ergaenzt: `export_my_data` (Server) enthaelt `study_settings` nicht (auch `lessons` fehlt dort bisher).
  Je Geraet bleiben: Felder im Editor, Kartenteile.
- 30 Aufholmodus (`study/queue.ts` `loadCatchUp`, `CatchUp`, `countOverdueReviews`, `catchUpDaysLeft`): aktiv,
  solange `catch_up_until` nach dem Beginn des Lerntags liegt und ueberfaellige Wiederholungen (Termin vor heute,
  Decks wie bei "Alles lernen") da sind. Dann keine neuen Karten; heute faellige Wiederholungen zuerst und wie
  bisher; ueberfaellige nur bis zum Tagesanteil = ceil((ueberfaellig jetzt + heute schon beantwortete
  ueberfaellige) / verbleibende Lerntage), aelteste zuerst. "Heute beantwortete ueberfaellige" aus `review_logs`
  (`state = 2`, `due_at` = Termin vor der Antwort, im Test geprueft). Der Anteil gilt ueber alle Decks; die
  Zaehlung je Buch zeigt jeweils bis zum ganzen Anteil (Summe der Buchzeilen kann groesser sein als "Alles").
  Schreibtisch: ab 30 ueberfaelligen Hinweis mit Knopf "Ueber 7 Tage aufholen" (`catchUpEnd`); laeuft der Modus,
  Zeile "Aufholmodus bis ...: heute noch x von y ..." mit "Aufholen beenden". Ist der Rueckstand weg, ruht der
  Modus bis zum Enddatum (kommt bei neuem Rueckstand wieder), kein automatisches Loeschen.
- 33 Export (`data/export-csv.ts`, `data/export-file.ts`): Lerneinstellungen, Bereich "Export", Knoepfe "Karten
  exportieren" (Zeile je Karte: Deckpfad, Notiztyp, Vorlage, alle Felder als Spalten, Schlagwoerter, Niveau,
  Lernstand, Termin, Intervall, Stabilitaet, Schwierigkeit, reps, lapses, ausgesetzt) und "Lernhistorie
  exportieren" (Zeile je review_logs-Eintrag). Aus der lokalen Datenbank, auch offline. UTF-8 mit BOM, Semikolon,
  Zeiten ISO (UTC). Browser = Download, Handy = Teilen-Dialog. Dateien `karten-<Datum>.csv`,
  `lernhistorie-<Datum>.csv`.
- 16 nur Zaehlung (`sync/answer-conflicts.ts` `countAnswersNotInCards`): Lerneintraege (`is_test = 0`) neuer als
  `cards.last_review_at`. Nach jedem Abgleich in `updateCounts` (`SyncStatus.answersNotInCards`); Abgleich-Hinweis
  zeigt "x Antworten von einem anderen Geraet sind im Kartenstand nicht beruecksichtigt", nur wenn > 0. Keine
  Neuberechnung, keine Abkuerzung beim ersten Abgleich (nicht gemessen).
- 8 Einfuehrung: `config/onboarding.ts` Seiten `desk`, `study`, `sync`, `start` (Datenschutz-Satz in `sync`).
  Texte de/en/fa unter `onboarding.pages`; `welcome`, `privacy` entfernt. Beim Abgleich mit base-app beachten.
- i18n de/en/fa: `flashcards.desk.catchUpOffer`, `.catchUpStart`, `.catchUpActive`, `.catchUpEnd`,
  `flashcards.cardSettings.exportTitle`, `.exportHint`, `.exportCards`, `.exportHistory`, `.exportError`,
  `flashcards.sync.answersNotInCards`; `cardSettings.intro` und `desk.newTotalLimitHint` ohne "nur dieses Geraet".
- Tests: neue Datei `data/block9.test.ts`; `bookshelf.test.ts` auf die alten Geraetewerte umgestellt;
  `block7.test.ts` Migrationszahl mindestens 13.
- Pruefung: `npx tsc --noEmit` ok, `npx expo lint` ok, `npx jest` 41 Suiten / 313 Tests ok.
- Offen danach: Punkt 6 (spaeter), nebenbei 12, 25.

## Stand Block 10 (17.12.2026, umgesetzt, nicht committet, am Geraet noch nicht geprueft)

Neue Wuensche von Alireza: Neuigkeiten nach dem Update, Hilfe, Ablage. Plan von Alireza bestaetigt (17.12.2026).
Kleine Gestaltung selbst entschieden: Ablage in der Bibliothek (Zeile nur bei Karten > 0), beim Durchsehen
Vorder- und Rueckseite zusammen, englisch "Archive" und persisch "بایگانی"/"خانه" (Regal heisst dort schon
Shelf/قفسه).

- Ablage (wie Anki "Suspend"): abgelegte Karte = `cards.suspended = 1` (alle Lern-, Zaehl- und Statistikabfragen
  filtern das schon) plus neue Spalten `shelf_bin` (1 komplett unnoetig, 2 koennte sinnvoll sein, 3 sinnvoll) und
  `shelf_seen_at` (Reihenfolge im Fach, aelteste zuerst). Server
  `backend/supabase/migrations/20261217120000_card_shelf.sql`, App Migration 15 (`db/schema.ts`),
  `sync/table-specs.ts`, `core/supabase/database.types.ts`; Abgleich ueber `saveRow` wie jede Kartenaenderung.
  Rollout: erst Server-Migration, dann App. Ausgesetzte Karte ohne Fach (aeltere App) zaehlt als Fach 2.
  Lernstand (FSRS) bleibt beim Ablegen und Zurueckholen unveraendert; eine ueberfaellige Karte ist danach sofort
  faellig. Kein Eintrag in `review_logs`.
- Daten: `data/shelf.ts` (`shelveCard`, `setShelfBin`, `unshelveCard`, `markShelfSeen`, `countShelf`, `listShelf`).
  `data/card-content.ts` (`loadCardContent`) aus `study-screen.tsx` herausgezogen, gemeinsam fuer Lernen und Ablage.
- Lernen: Kopfzeile Symbol "Ablegen" (neues Icon `archive`, `shared/ui/icons.tsx`; beim Abgleich mit base-app
  beachten) -> Blatt mit drei Faechern (`components/shelf-bin-sheet.tsx`). Karte verlaesst sofort die Sitzung
  (`StudySession.remove`, `study/queue.ts`), Hinweis "Abgelegt ...".
- Ablage-Seite `/shelf` (`screens/shelf-screen.tsx`), Bibliothek-Zeile "Ablage": Faecher mit Anzahl, Liste je Fach,
  Tippen = Blatt "Zurueck ins Lernen" / anderes Fach. Durchsehen `/shelf/<bin>` (`screens/shelf-review-screen.tsx`):
  Reihenfolge beim Oeffnen fest, "Zurueck"/"Weiter", je gezeigter Karte `shelf_seen_at = jetzt` (rueckt ans Ende),
  "Fach aendern", "Zurueck ins Lernen". Abgleich pausiert waehrend des Durchsehens, danach einmal.
- Neuigkeiten: `data/whats-new.ts` (eigene Nummer `WHATS_NEW_RELEASE = 1`, weil EAS-Updates die App-Version nicht
  aendern; Merker `whats-new-seen` in AsyncStorage), `components/whats-new.tsx`. Pruefung beim App-Start im
  Wurzel-Layout (`app/_layout.tsx`), Blatt erscheint angemeldet einmal; Neuinstallation (Einfuehrung nicht fertig)
  speichert sofort als gesehen. `core/onboarding/use-onboarding.ts` exportiert dafuer `ONBOARDING_STORAGE_KEY`
  (beim Abgleich mit base-app beachten). Naechstes Mal: Nummer hochzaehlen, `WHATS_NEW_ITEMS` und Texte ersetzen.
- Hilfe `/help` (`screens/help-screen.tsx`): sieben Karten mit Symbol, Titel, ein bis zwei Saetzen (Bibliothek,
  Schreibtisch, Lernen, Lektionen, Markieren und Ueben, Ablage, Offline und Abgleich), unten "Neuigkeiten ansehen".
  Profil > Karten: Knopf "So funktioniert die App" (`core/profile/profile-screen.tsx`).
- i18n de/en/fa: `profile.help`, `flashcards.shelf.*`, `flashcards.help.*`, `flashcards.whatsNew.*`.
- Routen-Typen: `.expo/types/router.d.ts` (nicht im Repo) von Hand um `/shelf`, `/shelf/[bin]`, `/help` ergaenzt;
  der Dev-Server erzeugt die Datei beim naechsten Start neu.
- Tests: neue Datei `data/block10.test.ts`; `test-helpers/rows.ts` um die zwei Spalten ergaenzt.
- Pruefung: `npx tsc --noEmit` ok, `npx expo lint` ok, `npx jest` 42 Suiten / 321 Tests ok.
- Nachtrag 17.12.2026: Absturz beim Oeffnen eines Buches (Web, `reading '0'` in DeckScreen) behoben, Ursache aus Block 5 (React Compiler liest `forecastSteps![0]` beim Darstellen). `screens/deck-screen.tsx`, Eintrag in Karteikarten-Wissen.md Abschnitt 8. tsc, eslint, jest 321 ok.
