# Karteikarten: Ueberblick (Stand 17.12.2026)

Wie die App funktioniert: Ideen, Strukturen, Lernmethodik, Bildschirme. Pfade relativ zu
frontend/src/features/flashcards/. Aus Doku und Code abgeleitet, nicht am Geraet geprueft.

## 1. Ideen und Grundentscheidungen
- Allgemeine Karteikarten (Sprache und Fachwissen), eigene Inhalte plus Anki-Import, ein Nutzer.
- Anki-Logik mit FSRS statt Leitner, Oberflaeche einfacher als Anki.
- Offline zuerst: SQLite auf dem Geraet ist die Hauptquelle, Supabase Sicherung und zweites Geraet, eigener Abgleich.
- Erweiterbar: Notiztypen sind Daten, FSRS nur in study/scheduler.ts, Lernhistorie wird nur angefuegt.
- Niveau, Quelle, Schlagwoerter sind Eigenschaften der Notiz, keine Decks.
- Bibliothek (08.12.) ersetzt die freie Deck-Hierarchie; vier Tabs (10.12.).
- Inhalte entstehen am PC (Lektions- und Wortschatzdateien) und kommen per Skript in die Cloud; bei Lektionen
  gilt Lesen vor Lernen.

## 2. Strukturen
- Gliederung: eine Tabelle decks mit parent_id und tier. Abteilung (fest: Sprachen, Beruf und IT,
  Naturwissenschaften, Sonstiges) > Regal > Buch > Kapitel > Abschnitt. Daneben "Bereiche ohne Bibliothek"
  (tier leer, aus Einrichtung und Anki-Import) mit "Unterdecks". Lerneinstellungen hat nur das Buch (deck_configs).
- Buchzustaende: Lerne ich gerade (on_desk 1, is_open 1), Pausiert (1, 0), Im Regal (on_desk 0). Fertig ist ein
  Kennzeichen (alle Karten mindestens begonnen). Kapitel und Abschnitt: Pausieren/Fortsetzen (is_open).
- Notiztypen: Einfach, Beide Richtungen, Vokabel (Artikel, Wort, Wortart, Plural, Formen, Rektion, bis 3
  Bedeutungen, Stil, Synonyme, Merkhilfe), Fachkarte (Frage, Antwort, Erklaerung, Quelle). Eine Notiz erzeugt je
  Vorlage eine Karte; der Lernstand haengt an der Karte. Gesendete Wortschatzkarten haben nur "Wort vorne".
- Lektion: eigene Zeile, hoechstens eine je Abschnitt; Spur Prozess/Technik/Tageslektion, Stufe 1-3, Text mit
  Diagramm, Tabelle, Kasten, Quiz, Bild; read_at; Notizen zeigen mit lesson_id auf sie.
- Tabellen: deck_configs, decks, note_types, note_type_fields, card_templates, lessons, notes, cards, review_logs
  (is_test, source). Nur Geraet: sync_outbox, sync_state, local_meta (Tag geschafft, Importzuordnung),
  AsyncStorage (Schreibtisch-Reihenfolge, sichtbare Kartenteile, Editorfelder).
- Abgleich: jede Aenderung ueber saveRow/markDeleted in die Warteschlange; Senden in Fremdschluessel-Reihenfolge,
  Pakete 200, abgelehnte Zeile failed = 1; Holen je Tabelle ab letztem Stand minus 5 Minuten, neuere Aenderung
  gewinnt. Ausloeser: Start/Anmeldung, Netz zurueck, Vordergrund (alle 30 s), jede Schreibaktion, Ende von
  Lernen/Test/Spiel/Import.

## 3. Lernmethodik
- FSRS-7 (ts-fsrs), Zielquote 0,90, Lernschritte 1 min und 10 min, Neu lernen 10 min, Fuzz an. Alle Werte je
  Lernoption gespeichert, in der App nicht aenderbar.
- Zustaende: neu, lernen, wiederholen, neu lernen. Kartei-Box: jung unter 21 Tage Abstand, gefestigt ab 21.
- Knoepfe: Nochmal, Gewusst, Einfach (Bewertung 1, 3, 4); mit answer_buttons = 4 zusaetzlich Schwer.
- Lerntag ab 4 Uhr. Sitzung: faellige Lernkarten zuerst, dann Wiederholungen (aelteste zuerst) gleichmaessig
  gemischt mit neuen Karten, am Ende Lernkarten bis 20 Minuten frueher. Gegenrichtung derselben Notiz erst morgen.
  Die Auswahl wird beim Start einmal gebildet.
- Tageslimits je Buch: 20 neue, 200 Wiederholungen. Heute Gelerntes zaehlt mit, egal von wo gestartet. Kein
  Gesamtlimit ueber Buecher. Bereiche ohne Bibliothek: Limit je Deck.
- Wer lernt mit: bei Alles, Abteilung, Regal nur Buecher in "Lerne ich gerade" und nicht pausierte Kapitel und
  Abschnitte. Direkt gestartet (Buch, Kapitel, Abschnitt) wird immer gelernt. Bereiche ohne Bibliothek immer.
- Neue Karten: der Reihe nach (Gliederung, dann Anlegezeit) oder gemischt; Niveau-Filter nur fuer neue Karten;
  mehrere Buecher nacheinander oder abwechselnd.
- Freischalten: Karten einer Lektion sind gesperrt, bis die Lektion gelesen ist; "Gelesen" erst nach allen
  Quizfragen. Karten ohne Lektion sind sofort frei.
- Wirkung der vier Uebungsarten:
  | Art | Protokoll | Aendert den Lernstand |
  |---|---|---|
  | Lernen | is_test 0 | ja |
  | Testen | is_test 1, source test | nein; nur "Nicht gewusste neu lernen" setzt echtes Nochmal |
  | Spielen (Artikel) | is_test 1, source game:articles | falsche Antwort setzt sofort echtes Nochmal |
  | Quiz in der Lektion | nichts | nein; Bedingung fuer "Gelesen" |
- Rueckgaengig geht nur, solange die Antwort noch nicht gesendet ist.

## 4. Bildschirme und Wege
Tabs: Schreibtisch, Bibliothek, Statistik, Profil. Alles andere liegt darueber ohne Tab-Leiste.

- Schreibtisch (/): "+" (Neue Karte, Neues Buch oder Regal), Abgleich-Hinweis, Ring, "Alles lernen",
  je Regal Name und "<Regal> lernen", je Buch Zeile mit Ring, "Naechste Lektion" und "Lernen", Gruppe "Pausiert (n)"
  mit "Weiterlernen".
- Bibliothek (/library): Zeile Lektionen, Abteilungen, Bereiche ohne Bibliothek. Abteilung (/departments/id):
  Regale mit Buechern, "<Regal> lernen", "+ Buch", unten "+ Regal" und "<Abteilung> lernen".
- Buchseite (/decks/id; Buch, Kapitel, Abschnitt, alter Bereich): Pfad, "Weiter bei", Knopfreihe Testen, Spielen,
  Statistik, Karten, Zustand bzw. Pausieren, "Lektion lesen", Kartei-Box, Inhalt, Unterdecks, Buch-Einstellungen
  bzw. Lernpensum, Kartenzahl, unten "+ Karte" und "Lernen", Menue Umbenennen, Unterdeck, Anki-Import, Loeschen.
- Lernen (/study, ?deck, ?lesson, ?order): Bearbeiten, Rueckgaengig, Karte, Knoepfe mit Termin, Abschluss.
- Test (/quiz), Spiele (/games): Auswahl, Lauf, Ergebnis.
- Lektionen (/lessons): Spur, Stufen, Bereichsfilter. Lektion (/lessons/id): Text, Quiz, Quellen, Fortschritt,
  "Gelesen, Karten freischalten" bzw. "Karten lernen (n)", Loeschen.
- Karten (/browse): Suche, Filter, Verschieben. Karte (/cards/new, /cards/id): Deck, Kartentyp, Felder, Niveau.
- Lernpensum (/pensum), Statistik (/stats, /deck-stats), Lerneinstellungen (/card-settings, nur ueber Profil),
  Einrichtung (/setup: Abteilung, Regal, Buch; seit 17.12. keine neuen Bereiche ohne Bibliothek), Anki-Import (/import).

Navigationskarte:
```
Schreibtisch -> Lernen (alles | Regal | Buch) ; Buchseite ; Statistik (Ring) ; "+" -> Karte | Bibliothek | Einrichtung
Bibliothek   -> Lektionen -> Lektion -> Lernen (nur Lektion)
             -> Abteilung -> Lernen (Abteilung | Regal) ; Buchseite
             -> alter Bereich (Buchseite)
Buchseite    -> Kapitel -> Abschnitt -> Lektion
             -> Lernen | Test | Spiele | Statistik | Karten -> Karte | Karte neu | Pensum | Anki-Import
Lernen       -> Karte bearbeiten
Profil       -> Lerneinstellungen
```
