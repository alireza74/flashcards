# Karteikarten - Wissensdatei

Lern-App mit Karteikarten (Arbeitstitel "Karteikarten"). Klon der base-app.

Ablage: `C:\Users\alh\Documents\MY-APPS\flashcards`
Repo: github.com/alireza74/flashcards (privat, seit 27.11.2026), upstream: github.com/alireza74/base-app
Basis: base-app `main` vom 27.11.2026 (Tag v0.3.0 plus Commit dfb2e33 "App-Version 0.3.0")

Stand: 27.11.2026
Diese Datei bei jeder Sitzung lesen und ergaenzen. Wissen zur Basis (Anmeldung, Datenschutz,
Auslieferung, Fehlerprotokoll, Bausteine): `docs/Grundapp-Wissen.md` und `docs/lernen/` - gilt hier unveraendert.
Uebergreifendes: `../MY-APPS-Wissen.md`.

---

## 1. Stand und naechste Schritte

- 27.11.2026: Fachkonzept fuer Version 1 besprochen (Abschnitt 2-6), Klon angelegt:
  Name Karteikarten, Kennung `de.alireza.karteikarten` (festgelegt 27.11. fuer die erste APK; vorher Platzhalter de.example.flashcards), Farbe `#2E9E6B`,
  App-Version 0.1.0, lokales Supabase `project_id = "flashcards"`, `supportEmail` leer (Feedback-Knopf aus),
  `easProjectId` leer bis `eas init`.
- Naechste Schritte:
  1. (erledigt 27.11.) GitHub-Repo angelegt und gepusht.
  2. (erledigt 27.11.) Offline-Abgleich entschieden und gebaut - `docs/lernen/11-abgleich.md`.
  3. (erledigt 27.11.) Datenmodell gebaut - `docs/lernen/10-datenmodell.md`.
  4. (erledigt 27.11.) Erste Oberflaeche - `docs/lernen/12-oberflaeche-1.md`.
     (erledigt 27.11.) Lernen mit FSRS - `docs/lernen/13-lernen.md`. 
     (erledigt 27.11.) Anki-Import (altes .apkg-Format, nur Text) - `docs/lernen/14-anki-import.md`.
     (erledigt 27.11.) Lernpensum: Tageslimits je Deck - `docs/lernen/15-lernpensum.md`.
     (erledigt 27.11.) Kartenliste mit Filtern, Verschieben, Import-Ziel - `docs/lernen/16-kartenliste.md`.
     (erledigt 27.11.) Testmodus (aendert keine Termine) - `docs/lernen/17-testmodus.md`.
     (erledigt 27.11.) Statistikseite - `docs/lernen/18-statistik.md`. Damit ist der Umfang von Version 1 gebaut.
  5. Einfuehrungsseiten (`config/onboarding.ts`) fachlich anpassen - aktuell noch die der Basis.
  6. iPhone-Web-App (03.12.2026 vorbereitet, am iPhone noch nicht bestaetigt): Cloudflare Pages, Header in
     `frontend/public/_headers` (COEP `require-corp`), Manifest/Icons/Service Worker in `frontend/public/`,
     Build `npm run build:web:cloud`. Siehe Abschnitt 7b.
  7. (erledigt 27.11.) Android-Emulator (Expo Go 58): Alireza hat alles durchgetestet - "funktioniert alles".
  8. Basis-Text `common.offline` ("Aenderungen koennen nicht gespeichert werden") passt nicht zum Offline-Lernen.
  9. Integrationstests loeschen ihre Nutzer; deren persoenliche Organisationen mit Testdaten bleiben im lokalen Supabase.

Hinweis lokal: base-app, wandakte und flashcards nutzen dieselben lokalen Ports (Supabase 54321 ff.,
Web 8081) - immer nur ein lokales Supabase gleichzeitig (im anderen `backend/` `npx supabase stop`).
Nach einem anderen Projekt den Dev-Server mit `--clear` starten (geteilter Metro-Cache).
Emulator (Pixel_9_Pro, Expo Go 58): `adb reverse tcp:8081 tcp:8081` und `adb reverse tcp:54321 tcp:54321`
(sonst erreicht das Handy weder Metro noch das lokale Supabase unter 127.0.0.1), dann
`adb shell am start -a android.intent.action.VIEW -d "exp://127.0.0.1:8081" host.exp.exponent`.
Fenster unsichtbar? Lag ausserhalb des Bildschirms (y = -947, frueherer zweiter Monitor) - per
user32 MoveWindow auf den Bildschirm geholt.
`frontend/.env.local` ist aus `.env.example` kopiert; Publishable Key aus `npm run db:status` eintragen.

---

## 2. Grundentscheidungen (27.11.2026)

| Thema | Entscheidung | Begruendung |
|---|---|---|
| Kartenart | allgemein: Vorder-/Rueckseite, jedes Thema (Sprachen, Mathe, Physik ...) | nicht nur Vokabeln |
| Inhalte | eigene Karten + Import (CSV, Anki `.apkg`) | keine Lizenzfragen bei eigenen Inhalten |
| Nutzer | Version 1 nur Einzelnutzer (persoenliche Organisation der Basis) | Teilen/Lerngruppen spaeter |
| Lernlogik | **Anki-Logik mit FSRS statt Leitner** (aendert MY-APPS-Wissen 6.1) | falsche Karten kommen in derselben Sitzung wieder; Abstaende je Karte; passt zum Anki-Import |
| Oberflaeche | einfacher als Anki: standardmaessig 2 Knoepfe "Nochmal" / "Gewusst" | Schwer/Einfach optional zuschaltbar |
| Offline | **Lernen muss ohne Netz gehen** | lokale Datenbank auf dem Geraet als Hauptquelle, Supabase fuer Konto, Sicherung, Abgleich |
| Supabase | bleibt | Anmeldung, Sicherung, mehrere Geraete, spaeter Teilen |
| KI | nicht in Version 1; spaeter eigene/offene Modelle, kein Claude/ChatGPT per API | siehe Abschnitt 7 |

Noch zu pruefen (nicht geraten):
- Bibliothek `ts-fsrs`: aktuelle Version, Lizenz.
- Ob FSRS mit nur 2 Knoepfen (Nochmal/Gewusst) gleich gut rechnet - FSRS-Doku pruefen.
- Formel-Darstellung (LaTeX) in React Native - spaeter, nicht Version 1.

## 3. Erweiterbarkeit - Grundsaetze

1. Notiztypen sind Daten (Felder + Kartenvorlagen), kein Code. Eine Notiz erzeugt eine oder mehrere
   Karten (z. B. vorwaerts/rueckwaerts). Bildet Anki-Decks direkt ab.
2. Lernalgorithmus hinter einer Schnittstelle ("naechster Termin fuer Karte X bei Antwort Y"); heute FSRS.
3. Lernhistorie wird nur angefuegt, nie geaendert (Antwort, Zeitpunkt, Antwortdauer, Kartenzustand).
   Grundlage fuer Statistik, FSRS-Optimierung, spaetere eigene Modelle.
4. Alle Importe (CSV, Anki, spaeter KI) erzeugen ein gemeinsames Zwischenformat, dann Speichern.
5. Inhaltsanzeige ueber austauschbare Bausteine (Text, spaeter Markdown, Formel, Bild, Ton).
6. Rechte wie `decks.manage` schon anlegen, auch wenn Version 1 nur einen Nutzer hat.

## 4. Gliederung, Niveau, Duplikate

- Decks in Ebenen, beliebig tief (z. B. `Sprachen > Englisch > Vokabeln`, `Mathe > Analysis`).
- **Die App legt die Gliederung an:** Start mit "Was moechtest du lernen?" (Sprache, Schulfach,
  Beruf/Pruefung, Frei). Bei Sprache: Sprache waehlen -> Vokabeln, Redewendungen, Grammatik.
  Vorlagen sind Daten.
- Uebersicht: immer nur eine Ebene anzeigen; Startseite "Heute" zaehlt ueber alle Decks.
- **Niveau (A1-C2) ist eine Eigenschaft der Karte, kein Deck.** Filter beim Lernen und Statistik
  je Niveau. Ebenso Thema und Quelle. Regel: eigenes Deck nur fuer das, was man getrennt lernen will.
- **Import mit Abgleich:** Ziel waehlen -> Felder zuordnen (Zuordnung je Quelle merken) -> Niveau
  fuer alle setzen -> Vorschau mit Gruppen neu / gleich / gleich mit anderer Bedeutung / aehnlich ->
  uebernehmen. Bestehende Karten behalten ihren Lernstand.
- Vergleich: Wortfeld, bereinigt (Gross-/Kleinschreibung, Leerzeichen, HTML, Artikel/"to"),
  innerhalb derselben Sprache ueber alle Decks; Tippfehler ueber Aehnlichkeitsmass.
- Offen: Zaehlt dasselbe Wort in Vokabeln und Redewendungen als Duplikat?

## 4a. Konzept Bibliothek (08.12.2026, von Alireza bestaetigt; Bausteine 1-4 gebaut)

Bausteine: 1 Datenmodell (gebaut 08.12.2026), 2 Umzug der vorhandenen Daten (gebaut 08.12.2026), 3 Lernlogik
(gebaut 08.12.2026), 4 Oberflaeche (gebaut 08.12.2026, von Alireza abgenommen 08.12.2026).

**Datenmodell (Baustein 1)** - lokale Migration 6, Server-Migration `20261208090000_library.sql`:
- `decks.tier` (department/shelf/book/chapter/section, null = noch nicht einsortiert), `decks.on_desk`
  (Buch auf dem Schreibtisch, Standard aus), `decks.is_open` (Kapitel/Abschnitt aufgeschlagen, Standard an).
- Buch-Einstellungen in `deck_configs`: `new_card_order` (sequential/mixed, Standard sequential = bisheriges
  Verhalten), `level_filter` (Liste A1-C2, null = alle), `require_reading` (Standard an = bisheriges Verhalten).
- Entscheidung Lektion: Lektion haengt am Abschnitt-Deck (`lessons.deck_id`), ist nicht selbst der Abschnitt.
  Gruende: Karten und Lernen je Ebene laufen ueber `cards.deck_id` und den Deck-Baum; Lektion ist optional
  (Wortschatz ohne); `lessons`, `read_at`, `notes.lesson_id` und Abgleich bleiben unveraendert.
  Baustein 2: hoechstens eine Lektion je Abschnitt (eindeutiger Index auf `lessons.deck_id`, erst nach dem
  Umzug moeglich, heute viele Lektionen je Bereich); `track` wird durch Kapitel ueberfluessig.
- Migration 5 (`decks.subject`): in Baustein 2 entfernt (Regal ersetzt das Fachgebiet).

**Umzug (Baustein 2)** - Server-Migration `20261208100000_library_move.sql`, lokale Migration 7:
- Entscheidungen Alireza 08.12.2026: Umzug per Server-Migration (nicht in der App, sonst legt jedes Geraet
  eigene Abteilungen mit anderen IDs an); Abteilungen fest: Sprachen, Beruf und IT, Naturwissenschaften,
  Sonstiges (eigene anlegen erst mit der Oberflaeche, Baustein 4).
- Zuordnung (Cloud-Stand 08.12.: Deutsch 28 Karten direkt, Vokabeln 3616, Redewendungen 10, Grammatik leer;
  SAP TM mit Prozess 34 Lektionen/430 Karten, Technik 31/327, Technik > BOPF leer, Abrechnung leer;
  Tageslektionen oben, leer; keine Tageslektionen vorhanden):
  Sprachen > Deutsch (Regal) > Anki-Altbestand (= Vokabeln), Redewendungen, Grammatik, Allgemein (die 28
  Karten); Beruf und IT > SAP (neu) > SAP TM (Buch) > Prozess, Technik, Abrechnung, Tageslektionen (Kapitel)
  > je Lektion ein Abschnitt "Code Titel" (BOPF wird Abschnitt). Sonst unbekannte oberste Bereiche ->
  Sonstiges > Allgemein > Buch. Lektionskarten im Bereich der Lektion ziehen mit in den Abschnitt, Karten in
  anderen Bereichen bleiben. Buecher mit Karten: `on_desk`. Buch-Einstellungen unveraendert (Standard).
- Danach eindeutiger Index `lessons_deck_unique_idx` (lokal + Server, nur nicht geloeschte) und
  `decks.subject` geloescht.
- Lokale Migration 7: loescht lokale Lektionen (notes.lesson_id null), Warteschlange und Abgleichsstand von
  decks/lessons/notes/cards -> App holt diese Tabellen neu. Nicht gesendete Aenderungen daran gehen verloren.
  Ausrollen: 1. alle Geraete abgleichen, 2. Server-Migration, 3. App-Update sofort (alte App kann ab 2. keine
  Decks mehr senden: Spalte subject fehlt).
- Folgen bis Baustein 4: Startseite zeigt oben die vier Abteilungen; Lernmodus = Regal statt Fachgebiet
  (`data/shelf-mode.ts`, `/study?shelf=`); Menuepunkt "Fachgebiet" entfernt. Neues Unterdeck bekommt die Ebene
  unter dem Elterndeck (`tierBelow` in `createDeck`); neue oberste Bereiche (Einrichtung, Anki-Import) bleiben
  ohne Ebene. `cards:send`: Pfad im Kopf (z. B. "SAP TM > Prozess") beginnt auch an einem Buch/Kapitel; jede
  neue Lektion bekommt einen eigenen Abschnitt, vorhandene Lektion (gleiche Nummer im Kapitel) behaelt ihn.
  Tageslektionen-Filter: Bereich = Buch der Karten (`dailyLessonAreas`).

**Lernlogik (Baustein 3)** - `study/library-scope.ts`, eingebaut in `queue.ts`, `stats.ts`, `pensum.ts`; keine
Migration. Regeln (Alireza 08.12.2026 freigegeben):
- Tageslimit je Buch: in einem Buch begrenzt nur das Buch (Buch-Einstellungen), Regal/Abteilung/Kapitel/
  Abschnitt nicht. Decks ohne Buch: alte Regel (Deck + Unterdecks, oberstes Deck nur direkte Karten). Vorher
  begrenzte seit dem Umzug das Regal alle seine Buecher zusammen.
- Schreibtisch (`on_desk`): nur bei "Alles", Abteilung oder Regal zaehlen Buecher auf dem Schreibtisch. Buch,
  Kapitel, Abschnitt direkt gestartet: wird gelernt, auch im Regal. Decks ohne Buch zaehlen immer.
- Zugeklappt (`is_open = 0`): Kapitel/Abschnitt pausiert (keine faelligen, Lern- oder neuen Karten). Ausnahme:
  das Startdeck selbst und alles darueber.
- Reihenfolge neuer Karten (`new_card_order`): sequential = Gliederung (Positionen Kapitel, Abschnitt), dann
  Anlegezeit; mixed = nach Karten-ID (zufaellige UUIDs = feste Mischung, jeden Tag die naechsten).
- Niveau-Filter (`level_filter`): nur fuer neue Karten; Karten ohne Niveau bleiben frei.
- Schreibtisch nacheinander/abwechselnd: `StudyFilter.deskOrder` ('sequential' Standard = Buch fuer Buch in der
  Reihenfolge der Gliederung; 'alternate' = reihum je eine neue Karte pro Buch). Aendert nur die Reihenfolge,
  nicht die Auswahl. Wo die Einstellung gespeichert wird und der Schalter: Baustein 4 (heute nirgends gesetzt).
- `require_reading` wird nicht gebraucht (Sperre haengt nur an der Lektion), bleibt als ungenutzte Spalte;
  entfernen mit der naechsten Schemaaenderung.
- Zaehlungen (Tageszahlen, Ring "kommt noch einmal") folgen denselben Regeln; Karteibox-Zahlen (neu/jung/
  gefestigt) zaehlen weiter alle Karten. Pensum: Abteilung/Regal = Zeile je Buch, Buch/Kapitel/Abschnitt = Zeile
  des Buches; "wartend" ohne Zugeklapptes, mit Niveau-Filter.
- Nach dem Umzug liegen alle Buecher mit Karten auf dem Schreibtisch und alles ist aufgeschlagen: sichtbar
  aendern sich bis Baustein 4 nur Limits (je Buch statt je Regal) und Reihenfolge (Gliederung).

**Oberflaeche (Baustein 4)** - keine Migration; Entscheidungen Alireza 08.12.2026 (wie empfohlen):
- Startseite = Schreibtisch (`today-screen.tsx`): Ring ueber alles, "Alles lernen", Schalter Nacheinander/
  Abwechselnd (nur bei mehr als einem Buch), Zeilen Lektionen und Bibliothek, Buecher auf dem Schreibtisch nach
  Regal (je Regal "<Regal> lernen", je Buch Ring, "x faellig · y neu · weiter bei <Abschnitt>", "Lernen"),
  darunter "Bereiche ohne Bibliothek" (oberste Decks ohne Ebene).
- Lernmodus je Regal (Knoepfe Alle/Deutsch/SAP, `shelf-mode.ts`, `/study?shelf=`) entfernt: getrennt lernen
  ueber Regal- und Buch-Knoepfe (`/study?deck=`).
- Schreibtisch-Reihenfolge je Geraet (AsyncStorage, `data/desk-order.ts`), nicht abgeglichen; geht als
  `/study?order=alternate` an `StudyFilter.deskOrder`.
- Bibliothek `/library` (`library-screen.tsx`): Abteilungen -> `/library?id=<Abteilung>` mit Regalen als Reihen
  (Buecher mit "x von y gelernt", Schreibtisch/Regal, "<Regal> lernen", "+ Buch"), "<Abteilung> lernen", "+ Regal".
  Nur eine Abteilung -> gleich deren Regale. Abteilungen bleiben fest (keine eigenen anlegbar).
- Buchseite = Deckseite `/decks/[id]` je Ebene: Buch, Kapitel, Abschnitt zeigen das Inhaltsverzeichnis
  (gelernt/Karten, fertig, zugeklappt, Lektion gelesen/ungelesen) statt Unterdecks. Buch: "Auf den Schreibtisch
  legen"/"Zurueck ins Regal", Menue "Buch-Einstellungen" (neue Karten pro Tag, Reihenfolge der Reihe nach/gemischt,
  Niveau A1-C2; alle gewaehlt = kein Filter). Kapitel/Abschnitt: "Zuklappen (pausieren)"/"Aufschlagen".
  Abschnitt mit Lektion: Zeile "Lektion lesen" -> `/lessons/[id]` (Liste `/lessons` bleibt).
- Lesezeichen "weiter bei": erster Abschnitt mit neuen Karten in Gliederungsreihenfolge, nicht zugeklappt; bei
  "gemischt" keines. "x ueberfaellig seit Pause" noch nicht gebaut.
- "Lernmodus" unter den Buch-Einstellungen (Konzept) nicht gebaut, Bedeutung offen.
- Tagesmarken der Statistik (7-Tage-Leiste je Deck) jetzt fuer Buecher, Regale auf dem Schreibtisch und Bereiche
  ohne Ebene, nicht mehr fuer Abteilungen.


Ersetzt die beliebig tiefe Deck-Gliederung aus Abschnitt 4 durch feste Ebenen. Die Begriffe
"Bereich" und "Fachgebiet" fallen weg (heute in der App und in der Sitzung "Lernmodus je Fachgebiet"
benutzt) und werden zu **Buch**.

| Ebene | Bedeutung | Hat eigene |
|---|---|---|
| Abteilung | grosse Wissenswelt (Sprachen, Beruf und IT, Naturwissenschaften, Sonstiges) | Buchvorlagen (Kapitel, Kartenart) |
| Regal | Fach oder Sprache (Deutsch, Englisch, SAP, Mathematik) | nur Ordnung |
| Buch | Lernwerk (Wortschatz B2-C2, Redewendungen, Grammatik, SAP TM, Analysis) | Lerneinstellungen, Statistik, Lesezeichen |
| Kapitel | Teil des Buches (Medizin; Prozess/Technik/Tageslektionen) | getrennt lernbar, aufgeschlagen/zugeklappt |
| Abschnitt | abschliessbare Einheit, ca. 20-50 Karten (Krankenhaus; Lektion P012) | Fortschritt, Haken "fertig" |
| Karte | Eigenschaften Niveau, Quelle, Schlagwoerter | Lernstand |

Beispiel: Sprachen > Deutsch > Wortschatz B2-C2 > Medizin > Krankenhaus. Beruf und IT > SAP > SAP TM >
Prozess > P012. Das alte Anki-Deck wird Buch "Anki-Altbestand" im Regal Deutsch, bis es aufgeloest ist.
Lektionen (SAP TM) und Themen (Wortschatz) sind beide Abschnitte. Schlagwoerter fangen Querbezuege ab
(Haftung: Kapitel Recht, Schlagwort Wirtschaft). Hat eine Ebene nur einen Eintrag, ueberspringt die App sie.
Abteilungen fest vorgegeben, eigene nicht anlegbar (Alireza 08.12.2026); Regale und Buecher anlegbar.

**Bedienung**
- **Schreibtisch (Startseite):** Buecher, die gerade gelernt werden, als Kacheln (Fortschritt, faellig/neu,
  Lesezeichen "weiter bei ..."), gruppiert nach Regal. Knoepfe: je Buch "Lernen", je Regal z. B.
  "Deutsch lernen", oben "Alles lernen" mit Einstellung gemischt oder nacheinander (Regal fuer Regal).
  Getrenntes Lernen (nur Deutsch, ohne SAP TM) muss immer moeglich sein (Alireza ausdruecklich).
- **Bibliothek:** Abteilungen als Kacheln -> Regale als Reihen mit Buechern -> Buchseite.
- **Buchseite:** Inhaltsverzeichnis mit Fortschritt je Kapitel/Abschnitt; Schalter aufgeschlagen/zugeklappt;
  "Auf den Schreibtisch legen" / "Zurueck ins Regal"; Einstellungen: neue Karten pro Tag, Niveau-Filter,
  Reihenfolge neuer Karten (der Reihe nach z. B. SAP TM / gemischt z. B. Wortschatz), Lernmodus.
- **Lernen** auf jeder Ebene: alles, Regal, Buch, Kapitel, Abschnitt.
- **Lektionen in jedem Buch:** Jeder Abschnitt kann optional einen Lektionstext haben (heute `lessons`,
  Spur wird zum Kapitel). Buch-Einstellung "Karten erst nach dem Lesen freigeben" ein/aus (heute `read_at`).
  Deutsch Wortschatz: keine Lektionen, aus. SAP TM, Mathe: Lektionen, ein. In der Buchseite zeigt ein
  Abschnitt mit Lektion "Lesen" und danach seine Karten.

**Regeln mit FSRS**
- Faellige Wiederholungen: aus allen aufgeschlagenen Teilen der Buecher auf dem Schreibtisch.
- Neue Karten: nur aus aufgeschlagenen Kapiteln, je Buch bis zum Tageslimit; Lesezeichen wandert mit.
- Zugeklappt / zurueck im Regal = pausiert, Lernstand bleibt; beim Zurueckholen zeigt die App ehrlich
  "x ueberfaellig seit Pause".
- Abschnitt "fertig", wenn alle Karten mindestens einmal gelernt sind.

**Wortschatz Deutsch (Inhalt, Variante C)**
- Altes Deck (3213 Notizen) als Ausgangsliste: leichte Woerter (A1-B1) streichen, Rest den Kapiteln
  zuordnen, im neuen Format neu schreiben; je Kapitel neue B2-C2-Woerter ergaenzen (ohne Duplikate).
  Ziel ca. 10.000 Karten, Ausbau blockweise ("naechste 5 Kapitel", ca. 500 Karten je Sitzung).
  Dazu Buch Redewendungen (200 uebliche Redewendungen).
- Kartenformat: Deutsch vorne; hinten Persisch, Formen, Beispiele.
  - Nomen mit Artikel und ausgeschriebenem Plural; je Bedeutung eigener Plural, z. B.
    "die Bank, die Banken = Geldinstitut (بانک)" / "die Bank, die Bänke = Sitzbank (نیمکت)".
  - Mehrere Bedeutungen: 2-3 wichtige, die einfache Grundbedeutung (A1-A2) weglassen; je Bedeutung
    ein kurzer Beispielsatz.
  - Verben: keine Angaben wie (Akk)/(Dat), Rektion und Reflexivitaet nur ueber Beispielsatz
    ("Ich freue mich über das Geschenk.", "Ich putze mir die Zähne.").
  - Unregelmaessige Verben: Praeteritum und Partizip II (gab, hat gegeben); bei regelmaessigen nichts.
  - Niveau B2/C1/C2 an der Karte. Persisch und Niveau-Einstufung ohne Garantie: Fehler beim Lernen melden.
- Entscheidung Alireza 08.12.2026 (Baustein 5): Altbestand-Woerter werden als NEUE Karten gesendet, die alten
  Anki-Karten danach geloescht (Lernstand beginnt neu). Kein Ueberschreiben bestehender Notizen.
- Sende-Weg (Pruefung 08.12.2026): Pfad bis Kapitel/Abschnitt geht schon; es fehlen Notiztyp Vokabel, Niveau
  (`notes.level`), `lang = de`, nur Karte Deutsch vorne (Vorlage 0), Schlagwoerter, eigener Ordner
  `wortschatz/`. Duplikat-Pruefung darf den Anki-Altbestand nicht mitzaehlen (sonst werden neue Karten
  uebersprungen). Dateiformat und Skript-Aenderung freigegeben und gebaut 08.12.2026: `npm run words:send`
  (Ordner `wortschatz/`, Format in docs/lernen/20-karten-senden.md), `npm run words:export` (Altbestand ->
  `wortschatz/quelle/altbestand.tsv`). Tests gruen; gegen die Cloud noch nicht gelaufen.
  Export gelaufen 08.12.2026: 1808 Notizen (= 3616 Karten Cloud-Stand, Vokabel mit 2 Richtungen; die
  Zahl 3213 im Konzept ist ueberholt). Zeilen: Notiz-ID <Tab> Felder mit " | ", Reihenfolge Deutsch/Persisch
  gemischt, teils Synonyme statt Persisch.
  Naechster Schritt: Liste blockweise sichten (leichte A1-B1 streichen, Kapitel zuordnen; Zuordnung als
  Datei `wortschatz/quelle/zuordnung.tsv`: Notiz-ID <Tab> Kapitel-Nr <Tab> Abschnitt oder "weg"), dann je
  Sitzung ca. 5 Kapitel schreiben (Dateien in `wortschatz/`, Alireza: `npm run words:send`). Alte Anki-Karten
  erst loeschen, wenn alle uebernommen sind.
  Zuordnung erledigt 08.12.2026: `wortschatz/quelle/zuordnung.tsv` (1808 Zeilen; 116 weg = A1-B1 oder
  Alltagssatz). Je Kapitel: 1:32 2:45 3:123 4:52 5:20 6:67 7:30 8:11 9:32 10:20 11:44 12:17 13:48 14:17
  15:39 16:16 17:28 18:31 19:8 20:173 21:9 22:32 23:15 24:15 25:15 26:26 27:15 28:5 29:24 30:34 31:53
  32:121 33:79 34:181 35:118 36:97. Viele Zeilen sind Hin- und Rueckrichtung derselben Vokabel (z. B.
  "auflassen" zweimal): beim Schreiben zusammenfassen. Umgangssprache/Redewendungen vorerst in 36
  (Abschnitt Umgangssprache), spaeter ggf. ins Buch Redewendungen. Woerter erst beim Schreiben korrigieren
  (Rechtschreibung, Artikel, Plural, Persisch). Naechster Schritt: Kapitel 1-5 schreiben (nach Freigabe).
  Kapitel 1-5 geschrieben 08.12.2026 (Freigabe Alireza: mit neuen B2-C2-Woertern auffuellen): 23 Dateien
  `wortschatz/01-1-...md` bis `05-4-...md`, 481 Karten (K1 103, K2 101, K3 109, K4 95, K5 73), Altbestand
  dieser Kapitel enthalten und zusammengefasst, offensichtliche A1-B1-Woerter weggelassen. Parser-Pruefung
  ohne Fehler, keine doppelten Woerter. Gesendet (Dateien in `wortschatz/gesendet/`). Weitere Bedeutungen
  je Karte als eigene "- "-Zeile.
  Kapitel 6-10 geschrieben 08.12.2026: 18 Dateien `wortschatz/06-1-...md` bis `10-3-...md`, 437 Karten
  (K6 133, K7 87, K8 44, K9 94, K10 79), Altbestand laut zuordnung.tsv enthalten, A1-B1 und Woerter aus
  K1-5 weggelassen. Parser ohne Fehler. Gesendet 08.12.2026 (Dateien in `wortschatz/gesendet/`).
  K8 ist mit 44 Karten duenn (kleiner Altbestand), spaeter ggf. auffuellen.
  Naechster Block: Kapitel 11-15 (11 Wirtschaft, 12 Geld und Finanzen, 13 Recht, 14 Politik,
  15 Gesellschaft; Altbestand 44+17+48+17+39 Zeilen laut zuordnung.tsv), gleiches Vorgehen: Abschnitte aus
  zuordnung.tsv, auf ca. 500 auffuellen, Duplikate gegen `wortschatz/gesendet/` pruefen.
  Kapitel 11-15 geschrieben 10.12.2026: 19 Dateien `wortschatz/11-1-...md` bis `15-4-...md`, 512 Karten
  (K11 112, K12 89, K13 125, K14 78, K15 108; nach Aussortieren von 94 B1-Woertern wie die Wahl, die Grenze,
  das Formular, der Kontoauszug), Altbestand laut zuordnung.tsv enthalten (Hin-/Rueckrichtung
  zusammengefasst, A1-B1 wie umtauschen, abheben, erstellen weggelassen). Neue Abschnitte: 12-4 Steuern und
  Versicherung. Gegen gesendet doppelt und entfernt: Absatz, Ueberweisung, Vormund, altmodisch, Frechheit,
  Ruecksicht, Trinkgeld; Haushalt (Budget) als "der Staatshaushalt". Parser ohne Fehler, keine Duplikate.
  Noch nicht gesendet.
  Entscheidungen Alireza 10.12.2026:
  1. Erst den ganzen Altbestand umwandeln: Kapitel 16-36 NUR mit Altbestand-Woertern schreiben (keine neuen
     Woerter auffuellen, A1-B1 weglassen), restlich ca. 1095 Zeilen, ca. 3 Sitzungen. Danach die alten
     Anki-Altbestand-Karten loeschen (Loeschen nur nach Bestaetigung). Neue B2-C2-Woerter spaeter auffuellen.
  2. Strenger aussortieren: keine A1-B1-Woerter (Beispiel Fehlgriff in K10: "mit freundlichen Grüßen",
     "Sehr geehrte Damen und Herren"). Gesendete K1-10 durchsehen und leichte Karten loeschen.
  3. App: beim Lernen 3 Knoepfe Nochmal / Gewusst / Einfach (FSRS-Stufe 4, Bewertung 4 gibt es schon;
     heute Einstellung `answer_buttons` nur 2 oder 4, Knoepfe in study-screen.tsx).
  Kapitel 16-22 geschrieben 10.12.2026 (nur Altbestand): 17 Dateien `wortschatz/16-1-...md` bis
  `22-3-...md`, 257 Karten (K16 12, K17 28, K18 25, K19 7, K20 149, K21 8, K22 28). Hin-/Rueckrichtung
  zusammengefasst, Persisch korrigiert (z. B. Vergaser, Rueckstrahler, Leitlinie, Auslegung). Weggelassen
  als A1-B1: auswendig, abschreiben, Erdkunde, eingeben, je nachdem, Anleitung, Funktion, Stereoanlage,
  Panne, Kurve, Umleitung, Zebrastreifen, ueberholen, ueberqueren, Gehweg, anschnallen, schieben,
  verreisen, Zelt, Faehre, Wald, Ufer, Gebirge, Palme, Methode; Floskeln "nach Aussagen von
  Wissenschaftlern", "laut neuesten Forschungen"; Fahrschul-Jargon "der Ueberholende/Eingeholte"; "der
  Treiber" (falsche Zuordnung zu Antrieb). Doppelt mit gesendet/K11-15 und entfernt: ablegen, expandieren,
  Befoerderung. Parser ohne Fehler, keine Duplikate. Noch nicht gesendet.
  Kapitel 23-31 geschrieben 10.12.2026 (nur Altbestand): 20 Dateien `wortschatz/23-1-...md` bis
  `31-3-...md`, 167 Karten (K23 12, K24 13, K25 11, K26 22, K27 14, K28 5, K29 22, K30 32, K31 36).
  Hin-/Rueckrichtung zusammengefasst, korrigiert (z. B. "geschlagen geben" -> sich geschlagen geben,
  "dauerfeuer" = Dauerfeuer statt "toedlich", Komplize). Weggelassen als A1-B1: das Feld, basteln,
  ausschneiden, treu, das Gedicht, sich veraendern, schweigen, ausfallen, geschehen, vorkommen, ab und zu,
  von Zeit zu Zeit, von Anfang an, "das ist 10 Jahre her"; unklar/nicht standardsprachlich: "Schnapper",
  "ausgehend". Doppelt mit K11-15/gesendet und entfernt: Wettbewerb, Korruption, abhoeren. Parser ohne
  Fehler, keine Duplikate. Noch nicht gesendet.
  Kapitel 32-34 geschrieben 10.12.2026 (nur Altbestand): 15 Dateien `wortschatz/32-1-...md` bis
  `34-5-...md`, 268 Karten (K32 78, K33 63, K34 127). Hin-/Rueckrichtung zusammengefasst, korrigiert
  (z. B. einsehbar = قابل مشاهده statt "verstaendlich", Spalte statt Spalt, Ueberlegenheit = برتری,
  Vorgang/Vorrang getrennt); "sich taeuschen" und "jemanden taeuschen" zu einer Karte "taeuschen".
  Weggelassen als A1-B1: antworten, erklaeren, merken, schaetzen, loben, das Lob, das Kompliment,
  bewundern, behaupten, zugeben, unterbrechen, fluestern, pfeifen, schweigen, winken, erwaehnen, verraten,
  uebertreiben, ausrichten, die Angabe, sich irren, einfallen, die Voraussetzung, die Einstellung, die
  Ansicht, von etwas halten, gelingen, klappen, der Irrtum, der Haufen, relativ, die Absicht, der Ausgang,
  das Mittel, verteilen, nuetzen, verstecken, loesen, anzuenden, schlucken, beruehren, ausziehen, abmachen,
  anbieten, verlangen, weggeben, auflassen, erledigen, anfassen, ausmachen, betreffen, rechnen mit, sich
  gewoehnen; unklar: ausnehmen, "zum Laufen bringen". Doppelt mit gesendet/K11-31 und entfernt:
  verdrehen, spekulieren, Fazit, abwaegen, einwenden, Konsens, Einwand, beanstanden, bewaehren,
  Hindernis, abreissen, austauschen, uebergeben, aufschneiden, angewiesen sein, manipulieren, abstimmen,
  entschluesseln, aufnehmen, absetzen, wenden. Parser ohne Fehler, keine Duplikate. Noch nicht gesendet.
  Kapitel 35-36 geschrieben 10.12.2026 (nur Altbestand): 7 Dateien `wortschatz/35-1-...md` bis
  `36-3-...md`, 162 Karten (K35 96, K36 66). Hin-/Rueckrichtung zusammengefasst, korrigiert (z. B.
  langwierig = طولانی و وقت‌گیر statt "ermuedend", authentisch = اصیل, demonstrativ = نمایشی, auffaellig,
  "ziehe ich et. von" -> vorziehen, "hinsieht" -> die Hinsicht, "pessen" -> pissen, "Arch" -> Arsch,
  "zu hoeren bekommen" = حرف شنیدن, "Ein Adler faengt keine Muecken" als Sprichwort). Vulgaeres
  (Umgangssprache) mit (رکیک) markiert. Weggelassen als A1-B1: ziemlich, anscheinend, ausfuehrlich,
  wahnsinnig, beinahe, unglaublich, ausgezeichnet, ueblich, sichtbar, chaotisch, konkret, absichtlich,
  dagegen, naemlich, uebrigens, mit etwas nichts zu tun haben, Kumpel, Idiot, kriegen, gucken, entspannt,
  auf die Nerven gehen, sich Muehe machen, jetzt reicht's, beleidigt, Was soll das; unklar: "totenlos",
  "Reis vor", Satz "mein Versprechen wird niemals gebrochen"; Grammatiksatz "das wird meine Frau gewesen
  sein". Doppelt mit gesendet/K11-34 und entfernt: umgehend, bezueglich, Ehre, vollbringen, Beitrag
  (leisten). Parser ohne Fehler, keine Duplikate. Noch nicht gesendet.
  Altbestand komplett umgewandelt (Kapitel 1-36). Naechster Schritt: alte Anki-Altbestand-Karten loeschen
  (nur nach Bestaetigung Alireza; `cards:delete` laesst den Altbestand bewusst stehen, Weg noch offen).
  Kapitel 11-36 gesendet 10.12.2026: 1362 Karten (Dateien in `wortschatz/gesendet/`). Uebersprungen, weil
  schon in der App: der Sachverhalt, die Schlussfolgerung, unterlassen, befürworten.
  Leichte Karten K1-10 aussortiert 10.12.2026 (Freigabe Alireza: klare und B1-Grenzfaelle): 116 Karten aus
  30 Dateien in `wortschatz/gesendet/` entfernt (z. B. mit freundlichen Grüßen, Sehr geehrte Damen und
  Herren, hiermit, der Betreff, geschieden, die Wäsche, das Rezept, Prost!, der Lebenslauf, absagen,
  kündigen, die Kaution). Die entfernten Karten liegen je Datei in `wortschatz/loeschen/` (gleicher Kopf),
  als Eingabe fuer das Loeschen in der Cloud. `npm run cards:delete` dafuer erweitert 10.12.2026 (Freigabe
  Alireza): Vokabeldateien suchen Notizen derselben Sprache, Schluessel wie words:send, Anki-Altbestand
  bleibt, Ordner als Argument (docs/lernen/26-karten-loeschen.md). Tests gruen. Befehl fuer Alireza (im
  Ordner frontend): `npm run cards:delete -- ../wortschatz/loeschen --dry-run` (soll 116 zeigen), dann ohne
  `--dry-run`. In der Cloud geloescht 10.12.2026: 116 Notizen, 116 Karten.
  Anki-Altbestand loeschen, Weg 10.12.2026 (Freigabe Alireza: ueber die App, kein Skript): Buch
  "Anki-Altbestand" in der App oeffnen, Zeile "Karten" muss 1808 zeigen (Notizen), dann Menue "Deck loeschen"
  (`deleteDeckTree`: Buch, Unterbereiche, Notizen, Karten und Lektionen der Bereiche bekommen `deleted_at`),
  danach auf beiden Geraeten abgleichen. Nicht rueckgaengig in der App (nur in der Datenbank `deleted_at`
  leeren). Lernverlauf (`review_logs`) bleibt. Geloescht 10.12.2026 im Browser (Buch nicht mehr in der
  Bibliothek; Wortschatz B2-C2 zeigt 2163 Karten). Abgleich auf dem Handy noch zu pruefen.
  Neue B2-C2-Woerter K16-20 geschrieben 10.12.2026 (Freigabe Alireza): 16 Dateien in `wortschatz/` mit neuen
  Abschnitten (16-2 Schule bis 16-5 Weiterbildung, 17-4 Methoden und Experimente, 17-5 Wissenschaftsbetrieb,
  17-6 Naturwissenschaften, 18-4 Internet und Daten, 18-5 Programmierung und Systeme, 18-6 Erfindungen und
  Innovation, 19-2 Journalismus, 19-3 Soziale Medien, 19-4 Werbung und PR, 20-6 Bahnreisen, 20-7 Flugreisen,
  20-8 Urlaub und Unterkunft), 404 Karten (K16 98, K17 79, K18 72, K19 86, K20 69), neues Feldformat (Nomen 327,
  Verb 51, Adjektiv 22, Wendung 4). Parser ohne Fehler; keine Duplikate gegen `wortschatz/gesendet/` (13 dort
  vorhandene Woerter entfernt) und untereinander. Gesendet 10.12.2026 (Dateien in `wortschatz/gesendet/`).
  Naechster Block: K21-25 mit neuen Woertern auffuellen.
  Neue B2-C2-Woerter K21-25 geschrieben 10.12.2026 (Freigabe Alireza): 17 Dateien in `wortschatz/` mit neuen
  Abschnitten (21-2 Lager und Umschlag, 21-3 Spedition und Fracht, 21-4 Zoll und Lieferkette, 22-4 Klima und
  Klimawandel, 22-5 Umwelt- und Naturschutz, 22-6 Gewaesser und Kueste, 23-3 Ackerbau und Viehzucht, 23-4
  Erneuerbare Energien, 23-5 Strom und fossile Energie, 24-2 Training und Fitness, 24-3 Ballsport, 24-4
  Wintersport und Wassersport, 24-5 Sportbetrieb und Fans, 25-3 Handwerk und Basteln, 25-4 Garten, 25-5 Kultur
  und Unterhaltung, 25-6 Outdoor und Sammeln), 447 Karten (K21 87, K22 77, K23 90, K24 95, K25 98), neues
  Feldformat (Nomen 373, Verb 51, Adjektiv 22, Wendung 1). Parser ohne Fehler, alle mit Vokabelfeldern; keine
  Duplikate gegen `wortschatz/gesendet/` (43 dort vorhandene Woerter entfernt, viele aus K06 Werkzeug) und
  untereinander. Gesendet 10.12.2026 (Dateien in `wortschatz/gesendet/`).
  Naechster Block: K26-30 mit neuen Woertern auffuellen.
  Buch Redewendungen geschrieben 10.12.2026 (Freigabe Alireza): 10 Dateien `wortschatz/redewendungen-01-...`
  bis `-10-...`, Bereich `Deutsch > Redewendungen > <Thema>` (vorhandenes Buch, dort 10 alte Karten; words:send
  ueberspringt vorhandene), 217 Karten, je Thema 21-23: Aerger und Streit, Erfolg und Misserfolg, Geld und
  Besitz, Zeit und Eile, Arbeit und Fleiss, Gefuehle, Reden und Schweigen, Denken und Verstehen, Menschen und
  Beziehungen, Wahrheit/Luege/Taeuschung. Format: art vokabel, Wort = ganze Wendung, Wortart Wendung, Formen
  bei unregelmaessigem Verb, Stil, Niveau B2-C2, Bedeutung Persisch + Beispiel (persische Entsprechung nur bei
  festem Gegenstueck, z. B. "zire be Kerman bordan"). Entscheidung Alireza: Wendungen, die schon im Wortschatz
  B2-C2 stehen, nicht noch einmal aufnehmen (geprueft, "pleite sein" deshalb entfernt). Parser ohne Fehler.
  Gesendet 10.12.2026 (Dateien in `wortschatz/gesendet/`).
  Neue B2-C2-Woerter K26-30 geschrieben 11.12.2026 (Freigabe Alireza): 22 Dateien in `wortschatz/` mit neuen
  Abschnitten (26-4 Malerei und Bildhauerei, 26-5 Dichtung und Erzaehlkunst, 26-6 Musik, 26-7 Film und
  Fotografie, 26-8 Kulturbetrieb und Kritik, 27-3 Glaube und Kirche, 27-4 Weltreligionen und Rituale, 27-5
  Ethik und Moral, 27-6 Erkenntnis und Denkrichtungen, 27-7 Spiritualitaet und Esoterik, 28-2 Antike und
  Mittelalter, 28-3 Neuzeit und Revolutionen, 28-4 Kolonialismus und Weltkriege, 28-5 Diktatur und Widerstand,
  28-6 Geschichtsforschung und Erinnerung, 29-4 Streitkraefte und Dienst, 29-5 Waffen und Ausruestung, 29-6
  Diplomatie und Konflikt, 29-7 Zivilschutz und Rettung, 30-4 Gericht und Prozess, 30-5 Wirtschafts- und
  Internetkriminalitaet, 30-6 Strafvollzug und Vorbeugung), 401 Karten (K26 78, K27 85, K28 91, K29 80, K30 67;
  Kapitel danach je ca. 100), Nomen 323, Adjektiv 41, Verb 37. Parser ohne Fehler, alle mit Vokabelfeldern;
  keine Duplikate gegen `wortschatz/gesendet/` (63 dort vorhandene Woerter entfernt, viele aus 13-2 Gericht,
  14-3 Internationale Politik, 15-4 Werte und Normen; auch andere Bedeutungen wie Widerstand/Elektrik,
  Verteidiger/Ballsport, Zelle/Biologie, hacken/Kochen) und untereinander (Objektiv/objektiv bewusst beide).
  Noch nicht gesendet.
  Naechster Block: K31-36 mit neuen Woertern auffuellen.
  Wunsch Alireza 10.12.2026 (offen, Plan noch nicht freigegeben): Vokabel-Rueckseite heute eine Zeile je
  Bedeutung ("- Formen: Persisch *Beispiel*"), Sternchen werden nicht kursiv, Persisch/Deutsch gemischt in
  einer Zeile springt. Gewuenscht vorausschauend: Karte aus Feldern (jetzt Formen, persische Uebersetzung,
  Beispiel; spaeter z. B. Bilder, Screenshots, Audio), Felder waehlbar und ein-/ausblendbar, mehrere
  Bedeutungen (die wichtigsten) uebersichtlich getrennt. Grundlage im Datenmodell: `note_types`,
  `note_type_fields`, `card_templates`. Dazu Lernknoepfe: Text bricht um ("Nochmal · 1 min");
  Vorschlag zwei Zeilen (Bewertung, darunter Abstand klein) in study-screen.tsx.
  Gebaut 10.12.2026 (Freigabe Alireza; Vorgabe: passend fuer alle Buecher, nicht nur Sprachen): Daten
  bleiben unveraendert (kein Umschreiben, Lernstand und Abgleich unberuehrt); die Anzeige zerlegt das Feld
  Bedeutung erst beim Zeigen (`study/vocabulary.ts`: Formen bis zum letzten ": " vor der ersten
  Rechts-nach-links-Schrift, sonst bis zum ersten ": "; Beispiel = `*...*` am Zeilenende; unpassende Zeilen
  bleiben Text). `components/vocabulary-card.tsx` nur fuer Notiztyp Vokabel, Vorlage 0: vorne Wort + Niveau
  klein; hinten je Bedeutung ein Block (Formen klein grau, Uebersetzung gross, rechtsbuendig/RTL nur bei
  RTL-Schrift, Beispiel kursiv), danach Feld Beispielsatz. Fach- und einfache Karten wie bisher (Vorlage).
  Vorbereitet, noch ohne Oberflaeche: Anzeigeteile je Notiztyp `study/card-parts.ts` (Vokabel: level, forms,
  translation, example; Fachkarte: explanation, source), ausgeblendete Teile je Geraet in AsyncStorage
  (`data/card-part-settings.ts`, heute immer alle sichtbar), Namen in i18n `flashcards.cardParts`. Spaeter:
  Einstellung "Karten" mit Schaltern; neue Felder (Bild, Audio) nur beim Notiztyp, der sie braucht, plus
  Eintrag in card-parts.ts; Abgleich der Auswahl braeuchte eine Server-Migration. Lernknoepfe zweizeilig
  (`Button` mit `subtitle`). Tests gruen; im Browser/Handy noch nicht geprueft, nicht committet.
  Wunsch Alireza 10.12.2026 (Idee, noch kein Plan): Spiele/Tests aus Vokabelkarten. Erstes Spiel Artikel:
  Wort ohne Artikel zeigen ("Pest"), Knoepfe der/die/das; falsch -> Knopf wird rot, sofort naechstes Wort;
  falsch beantwortete Karten gelten beim Lernen als "nicht gewusst" (Weg wie Testmodus "Nicht gewusste neu
  lernen": echte Antwort Nochmal). Spaeter dasselbe fuer Rektion (Dativ/Akkusativ/Praeposition), reflexiv,
  Praeteritum/Partizip II. Daten: Artikel steht im Feld Wort, "sich" am Wortanfang, Formen nur bei
  unregelmaessigen Verben; Rektion und Wortart fehlen (bewusst nur im Beispielsatz) -> spaeter Felder
  Wortart/Rektion beim Notiztyp Vokabel. Vorschlag: allgemeiner Spielrahmen (Auswahlknoepfe, Ergebnis,
  Fehler ins Lernen), jedes Spiel eine kleine Regel; Artikel zuerst.
  Gebaut 10.12.2026 (freigegeben): Deck-Menue "Spiele" -> /games?deck=<id> (`app/games.tsx`,
  `screens/game-screen.tsx`). Rahmen `study/games/game.ts`: Vokabel-Notizen im Deck mit Unterdecks, nur Karte
  "Wort -> Bedeutung" (ord 0, nicht ausgesetzt), Auswahl Anzahl/Karten (gelernt, alle, Faecher)/Niveau, zeigt
  Zahl passender Karten. Antwort = Testeintrag (is_test = 1); falsch zusaetzlich sofort echte Antwort "Nochmal"
  (relearnCards), im Spiel kommt die Karte nicht wieder, kein Rueckgaengig. Rueckmeldung: richtig 0,3 s gruen,
  falsch gedrueckter Knopf rot + richtiger gruen 0,8 s. Browser-Tasten 1/2/3. Ergebnis: Ring, falsche mit
  Loesung. Regel Artikel `study/games/article-game.ts`: Feld Wort genau "der|die|das + ein grossgeschriebenes
  Wort" (Dateien: 1204 von 2168); ausgelassen Wendungen, Nur-Plural (Bedeutung enthaelt "(Plural)") und
  Nomen mit mehreren Artikeln ueber alle Vokabeln (der/die See). Neues Spiel = neue Datei mit `questions()`
  plus Eintrag in GAMES und i18n `flashcards.games.<id>.name/hint`. Tests gruen; im Browser/Handy noch nicht
  geprueft, nicht committet. Routen-Typen (`.expo/types`) kennen /games erst nach `npx expo start`.
  Hinweis Alireza 10.12.2026: Datenmodell Vokabel unguenstig (Artikel im Feld Wort; Formen, Persisch,
  Beispiel je Bedeutung in einer Zeile im Feld Bedeutung). Wunsch: eigene Felder (z. B. Artikel, Plural,
  Wortart, Rektion, Bedeutung, Beispiel). Noch kein Plan; Artikel-Regel haengt nur an `splitArticle`.
  Plan freigegeben 10.12.2026 (Variante A): Notiztyp Vokabel erweitern (gleiche ID, Lernstand bleibt):
  Felder article (mehrere mit "/"), word (ohne Artikel/sich), plural, forms (Verb), word_class, government
  (Rektion inkl. "sich"), je Bedeutung sense1..3 _note/_translation/_example; meaning bleibt bis zum
  Aufraeumen. Verworfen: eigene Tabelle (Aufwand), Notiz je Bedeutung (Lernstand zerteilt), JSON im Feld.
  Bausteine: 1 Spielverlauf, 2 Notiztyp + Anzeige mit Rueckfall + Editor, 3 Dateiformat + Umwandler +
  words:send beide Formate, 4 Cloud-Umwandlung per Skript `words:convert` (--dry-run, Sicherung, --restore;
  erst nach Deploy von 2 auf Web und Handy, beide Geraete vorher abgleichen), 5 Spiele auf neue Felder,
  6 Aufraeumen. Daten (Dateien): 1865 Karten 1 Bedeutung, 290 zwei, 13 drei; 76 Zweitbedeutungen mit eigener
  Wendung/eigenem Plural -> je Bedeutung ein Zusatzfeld.
  Baustein 1 gebaut 10.12.2026: `review_logs.source` (null = Lernen/alt, 'test', 'game:<id>'), lokal
  Migration 8, Server `20261210090000_review_source.sql`, Abgleich `table-specs.ts`. `recordTestAnswer`
  schreibt die Quelle; Spiel-Auswahl "Spielverlauf": alle gemischt / noch nicht gespielt / schon gespielt /
  zuletzt falsch (letzte Antwort dieses Spiels Nochmal), `GameOptions.history`. Statistik "Test" ohne Spiele.
  Aeltere Spielantworten bleiben als Test gezaehlt (nicht unterscheidbar). Reihenfolge Rollout: erst
  Server-Migration, dann App (sonst scheitert der Abgleich an der fehlenden Spalte). Tests gruen; nicht
  im Browser geprueft, nicht committet.
  Baustein 2 gebaut 10.12.2026: Vokabel-Typ ...103 mit 14 neuen Feldern (IDs ...212-...225, ord 3-16):
  article, word_class (Code noun/verb/adjective/adverb/preposition/conjunction/phrase, Anzeige per i18n),
  plural (ohne Artikel; "kein Plural" / "nur Plural" als feste Werte), forms (alle Wortarten: Verb
  Praeteritum/Perfekt, Nomen Genitiv n-Deklination, Adjektiv Steigerung), government, sense1..3
  _note/_translation/_example. meaning heisst "Bedeutung (alt)". Vorlagen: vorne `{{article}} {{word}}` +
  Rektion; altes meaning nur, solange sense1_translation leer ist (`{{^sense1_translation}}`). Lokal Migration 9
  (`systemNoteTypeSql`: Felder/Umbenennung/Vorlagenaenderung tragen ihre Migrationsnummer, Migration 1 bleibt
  gleich), Server `20261210100000_vocabulary_fields.sql`; ein Test vergleicht Server-SQL und App-Vorlagen.
  Gemeinsames Modul `study/vocabulary-fields.ts` (Feldschluessel, Artikel, Wortarten, `readVocabulary` mit
  Rueckfall auf meaning) fuer Karte, Editor und spaeter Umwandler/Spiele. Editor: eigene Maske
  `components/vocabulary-note-fields.tsx` (Artikel mehrfach per `ChipMultiSelect`, Wortart, Plural-Art,
  Bedeutung 2/3 nach "Bedeutung hinzufuegen", altes Feld nur wenn gefuellt). Kartenteile: level, wordClass,
  government, plural, forms, note, translation, example (`fieldKeys` statt `fieldKey`). Anki-Import fuellt
  nur die urspruenglichen Felder (word/meaning/example). Reihenfolge Rollout egal (nur neue Zeilen), aber vor
  Baustein 4. Spiele lesen weiter word/meaning (Baustein 5). Spaeter moeglich (je eine Migration): Bild,
  Aussprache (erst Vorlesen des Geraets pruefen), Synonyme, Stil, Merkhilfe; vor Baustein 3 entscheiden, was
  ins Dateiformat kommt. Tests gruen (193); nicht im Browser geprueft, nicht committet.
  Server 10.12.2026: `20261210090000_review_source.sql` und `20261210100000_vocabulary_fields.sql` auf
  flashcards-staging eingespielt (`npx supabase db push --remote` im Ordner backend; CLI nur lokal installiert).
  Baustein 3 gebaut 10.12.2026: Felder Stil (style), Synonyme (synonyms), Merkhilfe (mnemonic) auf Wortebene
  (Freigabe Alireza), IDs ...226-228, ord 17-19, lokal Migration 10, Server `20261210110000_vocabulary_extra_fields.sql`
  (auf flashcards-staging eingespielt 10.12.2026); Vorlagen unveraendert. Editor/Karte/Kartenteile/i18n fuer die drei Felder fehlen
  noch (Sitzung Baustein 2 arbeitet am Editor, abgestimmt per Nachricht). Neues Dateiformat je Karte
  (`send/vocabulary-file.ts`): Artikel, Wort, Wortart (deutsch: Nomen ... Wendung), Plural, Formen, Rektion,
  Stil, Synonyme, Merkhilfe, Niveau, Schlagwoerter, Bedeutung `- [Zusatz] Uebersetzung *Beispiel*` (max 3).
  Neu = Karte hat eine dieser Zeilen (Umwandler schreibt immer "Wortart:"); sonst altes Format.
  `words:send` schreibt bei neuen Karten die Felder statt word/meaning; Duplikat-Text wie altes Wort
  (Artikel + "sich" + Wort, `vocabularyQuestion`), damit gesendete Karten wiedererkannt werden.
  Zerleger `study/vocabulary-convert.ts` (auch fuer Baustein 4): Nomen nur bei Artikel + ein grosses Wort;
  "sich" + ein Wort = Verb mit Rektion sich; mehrere Woerter = Wendung (Wort bleibt ganz, auch Artikel +
  Verbformen); Verb nur bei Formen mit hat/ist; Plural nur wenn erster Teil = altes Wort; "(nur Singular|ohne
  Plural|kein Plural)" -> kein Plural, "(Plural|nur Plural)" -> nur Plural, bekannter Stil nach Komma -> Stil;
  Formen der Bedeutung 2/3 nur wenn anders -> Zusatz. Wortart sonst leer (Entscheidung Alireza: nicht
  zuordnen). Unklar = verlustfrei (Text in Zusatz 1) + Liste. Umwandler `npm run words:convert-files`
  (Probelauf; `--write`), liest wortschatz/ und gesendet/ (nicht loeschen/), prueft jede Karte durch
  Zuruecklesen (Felder, Niveau, Tags, Bereich, Duplikat-Schluessel gleich), Liste
  `wortschatz/quelle/umwandlung-liste.md`. Probelauf: 2168 Karten, Nomen 1204, Verb 192, Wendung 74, leer 698,
  unklar 12, alt gelassen 0. Dateien in wortschatz/gesendet umgeschrieben 10.12.2026 (Freigabe Alireza;
  zurueck: `git checkout -- wortschatz/gesendet`). Tests gruen (211). Nicht committet.
  Baustein 5 gebaut 10.12.2026 (vor Baustein 4, Freigabe Alireza): Artikel-Spiel (`study/games/article-game.ts`)
  liest article/word/word_class/plural; alte Notizen (ohne article, word_class, sense1_translation) werden beim
  Lesen mit `convertLegacyVocabulary` zerlegt (gleiche Regel wie die Umwandlung). Frage nur bei genau einem
  Artikel, einem grossgeschriebenen Wort, Wortart Nomen oder leer, nicht "nur Plural" (alt jetzt auch
  "(nur Plural)"). Mehrere Artikel in einer Notiz: auslassen (Entscheidung Alireza). Gleiches Nomen mit
  verschiedenen Artikeln ueber alle Vokabeln: weiter auslassen. Abgleich mit den Dateien: alte und neue
  Fassung ergeben dieselben 1187 Fragen. `splitArticle`/`isPluralOnly` ersetzt durch `nounOf`. Tests gruen
  (212); nicht im Browser geprueft, nicht committet.
  Baustein 4 gebaut 10.12.2026 (nach Rollout Web + db push, laut Alireza laeuft alles): `npm run words:convert`
  (`scripts/convert-cloud-words.ts`, Plan `send/cloud-vocabulary-convert.ts`). Liest alle Vokabel-Notizen der
  Organisation; nur lang de, ohne Anki-Altbestand (Entscheidung Alireza); uebersprungen, wenn article, word_class
  oder sense1_translation gefuellt. Neue Felder per `convertLegacyVocabulary` zu den alten dazu; meaning, example,
  dedupe_key bleiben. Pruefung: `vocabularyQuestion(neue Felder)` = altes Wort, sonst unveraendert + Liste.
  Unklar = verlustfrei + Liste `wortschatz/quelle/cloud-umwandlung-liste.md`. Probelauf Standard; `--write`
  schreibt erst die Sicherung (`~/.karteikarten/sicherung/words-convert-<Zeit>.json`, alte + neue Felder),
  dann je Notiz fields + updated_at = jetzt (Abgleich holt es). `--restore <Datei>` setzt nur Notizen zurueck,
  deren Felder noch genau den geschriebenen entsprechen. Vorher Handy und Browser abgleichen. Tests gruen (265),
  tsc sauber; commit fc871a1. Ausgefuehrt 10.12.2026 von Alireza auf .env.cloud: 2168 umgewandelt (noun 1201,
  verb 191, phrase 79, leer 697), unklar 12, nicht umgewandelt 0, Anki-Altbestand 0; Sicherung
  `~/.karteikarten/sicherung/words-convert-2026-12-10T16-34-34-616Z.json`. Ein Lauf ohne Umwandlung laesst die
  Liste jetzt stehen (zweiter Lauf hatte sie geleert; aus der Sicherung wiederhergestellt).
- 10.12.2026 - Lokales Testkonto fest: `backend/supabase/seed.sql` legt einen bestaetigten Nutzer an
  (Adresse und Passwort oben in der Datei), laeuft bei `npx supabase db reset` automatisch; ohne Reset:
  `Get-Content supabase\seed.sql | docker exec -i supabase_db_flashcards psql -U postgres -d postgres`.
  Nur lokal (db push nimmt seed.sql nicht mit). Lokale Mails: http://127.0.0.1:54324 (nur bei laufender
  lokaler Supabase, Docker Desktop noetig). `.env.local` der App zeigt auf die lokale Supabase.
  Docker kommt auf diesem PC von Rancher Desktop (Container Engine dockerd/moby), nicht Docker Desktop.
- 10.12.2026 - Vokabelkarten: sichtbare Felder je Geraet einstellbar (Profil > Karten > /card-settings).
  Editor: optionale Felder (`study/vocabulary-editor.ts`, EDITOR_ITEMS) nur, wenn eingeschaltet oder beim
  Oeffnen schon gefuellt; Standard aus: Formen, Rektion, Zusatz. Lernkarte: Kartenteile aus `card-parts.ts`
  (Speicherung `data/card-part-settings.ts`). Beides AsyncStorage, kein Abgleich. Tests gruen (198); nicht
  committet, im Browser noch nicht geprueft.
  Dazu Felder style/synonyms/mnemonic (Migration 10 aus Baustein 3) in Editor, Karte (Stil vorne neben
  Wortart, Synonyme/Merkhilfe hinten klein), Kartenteile und Editor-Einstellung (Standard aus). Tests 211 gruen.
- Kapitel Wortschatz B2-C2 (freigegeben 08.12.2026, Abschnitte je 20-50 Karten): 1 Mensch und Koerper,
  2 Gesundheit und Medizin, 3 Gefuehle und Charakter, 4 Beziehungen und Familie, 5 Wohnen, 6 Handwerk und Bau,
  7 Essen und Trinken, 8 Kleidung und Mode, 9 Arbeit und Beruf, 10 Buero und Kommunikation, 11 Wirtschaft,
  12 Geld und Finanzen, 13 Recht, 14 Politik, 15 Gesellschaft, 16 Bildung, 17 Wissenschaft und Forschung,
  18 Technik und IT, 19 Medien, 20 Verkehr und Reisen, 21 Logistik und Transport, 22 Natur und Umwelt,
  23 Landwirtschaft und Energie, 24 Sport, 25 Freizeit und Hobbys, 26 Kunst und Kultur, 27 Religion und
  Philosophie, 28 Geschichte, 29 Militaer und Sicherheit, 30 Kriminalitaet, 31 Zeit und Ereignisse, 32 Denken
  und Sprechen, 33 Abstrakte Begriffe, 34 Verben mit Praepositionen, 35 Adjektive und Adverbien (gehoben),
  36 Verbindungswoerter und Stil. Abschnitte je Kapitel wie im Vorschlag (z. B. Medizin: Krankheiten,
  Krankenhaus, Arztpraxis, Medikamente, Psyche); weitere Abschnitte duerfen beim Bau dazukommen.
  Redewendungen: eigenes Buch, 200 Stueck, nach Bedeutung gegliedert (Aerger, Erfolg, Geld, Zeit ...).

## 4b. Navigation (10.12.2026, von Alireza bestaetigt)

Anlass: App zu komplex (viele Punkte im Menue "...", Startseite wird lang). Vorbilder: Apple Books/Kindle
(Home + Bibliothek, Buchzustaende), Quizlet (Lernarten als Knoepfe auf der Set-Seite), Duolingo (Pfad, aktuelle
Einheit offen), Apple HIG (3-5 Tabs, versteckte Menues werden schlechter gefunden).

Bausteine: 1 Tab-Leiste und Startseite (gebaut 10.12.2026), 2 Buchseite (gebaut 10.12.2026) (Lernen/Testen/
Spielen/Karten als Knoepfe, "..." nur Umbenennen/Kapitel/Anki-Import/Loeschen, Einstellungen + Pensum
zusammen), 3 Buchzustaende (gebaut 10.12.2026) (Lerne ich gerade / Pausiert = `is_open` 0 am Buch, wirkt schon
in `activeDeckIds` / Im Regal / Fertig automatisch; Gruppe "Pausiert" auf dem Schreibtisch, "x ueberfaellig seit
Pause"), 4 Inhalt wie ein Pfad (gebaut 10.12.2026) (aktuelles Kapitel offen, fertige Abschnitte gefaltet,
"Weiter bei").

**Baustein 1:**
- Tabs `src/app/(tabs)/`: Schreibtisch (`index`), Bibliothek (`library`), Statistik (`stats`), Profil
  (`profile`). Alles andere liegt im Root-Stack ueber den Tabs (ohne Tab-Leiste). URLs unveraendert.
- Eigene Stack-Routen, damit kein Tab-Wechsel passiert: `/departments/[id]` (eine Abteilung, vorher
  `/library?id=`), `/deck-stats?deck=` (Statistik eines Decks aus dem Deck-Menue, vorher `/stats?deck=`).
- `Screen` hat `inTab` (Kopfzeile immer, unten kein sicherer Bereich). `MoreMenu` hat `icon`/`label`.
- "+" (`components/create-menu.tsx`) auf Schreibtisch und Bibliothek: Neue Karte, Neues Buch oder Regal
  (wechselt in die Bibliothek), Neuer Bereich (Einrichtung). Anki-Import bleibt im Deck-Menue (braucht Zieldeck).
- Schreibtisch: ohne Fussleiste, Profil-Knopf, Zeilen Lektionen/Bibliothek und Bereiche ohne Bibliothek
  (deren Tagesmarken rechnet er weiter). Ring -> Tab Statistik.
- Bibliothek (Tab): oben Zeile "Lektionen", unten Bereiche ohne Bibliothek (wie bisher).
- Schalter Nacheinander/Abwechselnd -> Lerneinstellungen (`/card-settings`, Titel "Lerneinstellungen");
  Schreibtisch liest ihn bei jedem Fokus neu.
- `.expo/types/router.d.ts` kennt die neuen Routen erst nach `expo start` (lokal von Hand ergaenzt fuer tsc).

**Baustein 2 (Buchseite `deck-screen.tsx`, jede Ebene):**
- Oben eine Reihe Knoepfe: Testen, Spielen (nur wenn das Deck/die Unterdecks Vokabelkarten haben,
  `hasVocabularyCards` in `study/games/game.ts`), Statistik (`/deck-stats`), Karten (`/browse`).
- Menue "..." nur noch: Umbenennen, Unterdeck anlegen, Anki-Import, Deck loeschen.
- Unten Zeile "Buch-Einstellungen" ("20 neue pro Tag · der Reihe nach"), oeffnet das Blatt wie bisher, darin
  Link "Lernpensum im Detail" (`/pensum`). Andere Decks: Zeile "Lernpensum". Kartenzahl als Zeile darunter.
- Fussleiste unveraendert ("+ Karte", "Lernen"). Texte `deck.browseCards` und `deck.games` entfernt.

**Baustein 3 (Buchzustaende, Entscheidungen Alireza 10.12.2026):** keine Migration.
- Zustand aus den Feldern (`bookStateOf` in `data/bookshelf.ts`): Lerne ich gerade = on_desk 1 + is_open 1,
  Pausiert = on_desk 1 + is_open 0, Im Regal = on_desk 0. `setBookState` (`data/decks.ts`) setzt beide Felder in
  einem Schreibvorgang; Im Regal setzt is_open wieder 1 (Buch aus dem Regal ist nie versehentlich pausiert).
- Fertig = Kennzeichen, kein Schalterwert: alle Karten des Buches mindestens einmal gelernt (`bookProgress`);
  Wiederholungen laufen im jeweiligen Zustand weiter. Buch ohne Karten ist nie fertig.
- Lernregeln unveraendert (`activeDeckIds`): pausiertes Buch zaehlt bei Alles/Abteilung/Regal nicht (Lernstapel,
  Tageszahlen, Ring, "kommt noch einmal"); direkt gestartet (Buchseite "Lernen") wird es gelernt, Pensum des
  Buches zeigt seine wartenden Karten. Lesezeichen des Buches bleibt (Kapitel-Pause wirkt weiter).
- Buchseite: Schalter "Zustand" Lerne ich gerade / Pausiert / Im Regal (statt "Auf den Schreibtisch legen"/
  "Zurueck ins Regal") mit Erklaerung je Zustand; bei fertigem Buch Hinweis "Fertig ...". Kapitel/Abschnitt:
  Knopf "Pausieren"/"Fortsetzen", Kennzeichen "pausiert" (vorher Zuklappen/Aufschlagen/zugeklappt), damit
  "eingeklappt" (Ansicht, Baustein 4) und Pause nicht verwechselt werden.
- Schreibtisch: `listDesk` liefert `{ groups, paused }`; Gruppen nur mit lernenden Buechern, Buch-Zeile zeigt
  "fertig" statt "weiter bei". Unten eingeklappte Gruppe "Pausiert (n)", je Buch "x ueberfaellig seit der
  Pause" und "Weiterlernen" (= Zustand Lerne ich gerade, startet nicht sofort). "x ueberfaellig" = heute faellige
  Wiederholungen des Buches (Buch als Startdeck); der Pausenbeginn ist nicht gespeichert, daher zaehlen auch
  Karten mit, die schon vor der Pause faellig waren (Entscheidung Alireza: ohne Migration).
- Bibliothek: je Buch "x von y gelernt · [fertig ·] <Zustand>".

**Baustein 4 (Inhalt wie ein Pfad, Buchseite/Kapitelseite):** keine Migration, nur Ansicht.
- Buchseite oben Zeile "Weiter bei <Abschnitt>" (`bookmarkOf`, Fortschritt des Abschnitts), oeffnet den
  Abschnitt. Nur auf der Buchseite (Lesezeichen braucht die Reihenfolge des Buches); bei "gemischt" keine Zeile.
- Kapitel (`groupOutline`): eingeklappt mit "x von y Abschnitten fertig" (direkte Abschnitte), "pausiert"; nur das
  Kapitel mit dem Lesezeichen ist offen. Zeile: links antippen = auf/zu, Pfeil rechts = Kapitelseite.
- In einem offenen Kapitel fertige Abschnitte (mit allem darunter) gefaltet (`foldFinished`): Link "n fertige
  anzeigen" / "Fertige ausblenden". Kapitelseite: Abschnitte oben, fertige ebenso gefaltet.
- Auf/zu und angezeigte fertige nur im Zustand der Seite (nicht gespeichert, nach Verlassen wieder Standard).

## 5. Version 1 - Umfang

1. Start "Was moechtest du lernen?" -> Gliederung aus Vorlage
2. Decks anlegen, umbenennen, verschieben (eine Ebene je Ansicht)
3. Karten anlegen, bearbeiten, suchen; Notiztypen Basic und Vokabel, je mit Niveau
4. Anki-Import (`.apkg`) mit Feldzuordnung, Niveau, Duplikat-Abgleich
5. Lernen mit FSRS (Lernschritte in Minuten fuer neue/vergessene Karten)
6. Testen: frei gewaehlte Karten, veraendert den Lernstand nicht, Ergebnis mit Fehlerliste
7. Statistik: Startseite "Heute", Deckseite mit Ring (gefestigt/gesamt), Kartei-Box,
   Balken je Niveau, Prognose 7 Tage

**Kartei-Box** (Bild aus Leitner, Inhalt aus Anki-Zustaenden):
Neu (grau) | Lernen (orange) | Jung, Abstand < 21 Tage (hellgruen) | Gefestigt, >= 21 Tage (dunkelgruen).
"Gelernt" = gefestigt. Antippen eines Fachs zeigt dessen Karten.

**Offline-Abgleich - ENTSCHIEDEN 27.11.2026 (Alireza): eigener Abgleich mit expo-sqlite.**
Ablauf: offline alles lokal schreiben, Aenderung mit Merker "nicht gesendet"; bei Netz
1. senden (Merker loeschen), 2. holen, was sich auf dem Server seit dem letzten Abgleich geaendert hat,
3. Zeitpunkt merken. Ausloeser: App-Start, Netz zurueck, nach einer Lernsitzung, Knopf "Jetzt abgleichen".
Konflikt: neuere Aenderung gewinnt; Lernhistorie nur anfuegen.

Recherche 27.11.2026:
Empfehlung: **expo-sqlite (+ Drizzle) mit eigenem Abgleich** ueber supabase-js. RLS gilt unveraendert,
kein Zusatzdienst, keine Kosten; serverseitig nur `updated_at`-Trigger und Soft-Delete-Spalten.
Aufwand: eigene Push-Warteschlange, Checkpoints, Loeschungen, Wiederholen.
Rueckfall: PowerSync (Open Edition selbst gehostet).

| Option | Ergebnis |
|---|---|
| expo-sqlite + eigener Abgleich | offizielles Expo-Paket, Web mit COOP/COEP-Headern + `wasm` in Metro; Web-Build ohne FTS |
| PowerSync | sehr aktiv, Dev-Build (op-sqlite); Lesen ueber Sync Streams statt RLS (Regeln doppelt pflegen), Logical Replication mit BYPASSRLS-Rolle, Zusatzdienst; Free begrenzt, Pro ab 49 USD/Monat |
| WatermelonDB | seit 2025 kaum gepflegt, New Architecture offen - verworfen |
| Legend-State | Supabase-Plugin, v3 noch Beta; State-Ansatz passt schlecht zu grosser Lernhistorie |
| RxDB | SQLite-Speicher fuer RN nur Premium |
| ElectricSQL | nur Lesepfad, Direct Connection (IPv6) noetig |
| Supabase selbst | keine offizielle Offline-Loesung gefunden |

Quellen: docs.expo.dev/versions/latest/sdk/sqlite, expo.dev/changelog/sdk-58,
docs.powersync.com/integration-guides/supabase-+-powersync, www.powersync.com/pricing,
legendapp.com/open-source/state/v3/sync/supabase, rxdb.info/rx-storage-sqlite.html,
electric.ax/docs/integrations/supabase.

Anki-Format vor dem Bau im Anki-Quelltext pruefen (ZIP mit SQLite + Medien; neuere Exporte
komprimiert, Exportoption "Support older Anki versions"). Direkte Verbindung zu AnkiWeb: keine
offizielle Schnittstelle bekannt - pruefen.

## 6. Anki-Logik (Referenz, Anki-Standardwerte)

- Zustaende: Neu, Lernen, Wiederholung, Neu lernen.
- Neue Karte: Lernschritte 1 min, 10 min; "Gut" im letzten Schritt -> Wiederholung, morgen;
  "Einfach" -> 4 Tage.
- Wiederholung: "Nochmal" = vergessen -> Neu lernen (10 min), Zaehler +1. Abstaende in Tagen
  bei FSRS aus Stabilitaet/Schwierigkeit und Zielquote (Standard 90 %).
- Leech: nach 8-mal vergessen markieren.
- Tageslimits Standard: 20 neue, 200 Wiederholungen.

## 7. Spaeter (nicht Version 1)

- Schnellerfassung (Liste "Wort - Bedeutung"), CSV-Import, Bilder, Ton, Vorlesen, Lueckentext, Formeln
- Motivation: Tagesziel, Lernserie
- Teilen und Lerngruppen
- KI mit eigenen/offenen Modellen, Stufen:
  A FSRS-Parameter aus eigener Historie optimieren;
  B kleine eigene Modelle (Schwierigkeit neuer Karten, Problemkarten frueh erkennen);
  C offene Modelle selbst betreiben (Antwort nach Sinn pruefen, OCR, Aussprache);
  D kleines offenes Sprachmodell per LoRA anpassen (Karten aus Text, Erklaerungen), eigener Server.
  App spricht nur mit eigener Schnittstelle; Training mit fremden Daten nur mit Einwilligung.
- Einzigartigkeit (Richtung offen): DE/EN/FA mit RTL, KI als Lernbegleiter, Anki-kompatibel ohne Anki-Komplexitaet.

---

## 7a. Wichtiger Code

| Datei | Zweck | Hinweis |
|---|---|---|
| `backend/supabase/migrations/20261127161130_flashcards.sql` | 8 Fachtabellen, Rechte, RLS, Abgleich-Trigger, Export | Erklaerung `docs/lernen/10-datenmodell.md` |
| `private.flashcards_sync_row()` | setzt `server_updated_at` (clock_timestamp), verwirft aelteres `updated_at`, verbietet Org-Wechsel | gilt fuer alle Tabellen ausser review_logs |
| `frontend/src/features/flashcards/db/schema.ts` | SQLite-Schema als Migrationsliste (`PRAGMA user_version`) | ausgelieferte Migrationen nie aendern |
| `frontend/src/features/flashcards/db/system-note-types.ts` | eingebaute Notiztypen mit festen IDs | muss mit der Supabase-Migration uebereinstimmen |
| Rechte `decks.manage`, `cards.write` | owner + member | admin bewusst nicht: Basis-Test 01 prueft Admin-Rechte exakt |

| `frontend/src/features/flashcards/sync/` | Offline-Abgleich (Warteschlange, Senden, Holen, Ausloeser, Status) | Erklaerung `docs/lernen/11-abgleich.md` |
| `frontend/metro.config.js` | `wasm` + COOP/COEP fuer expo-sqlite im Browser | nur Dev-Server; Webserver spaeter gleich einstellen |
| `frontend/jest.integration.config.js` | Tests gegen lokales Supabase (`npm run test:integration`) | ohne jest-expo-Preset (ersetzt fetch) |
| `app/_layout.tsx` | bindet `<SyncTriggers />` und die Fachseiten ein | Aenderung an Basis-Datei |
| `shared/ui/list-row.tsx` | Eigenschaft `leading` (z. B. kleiner Ring) | Aenderung an Basis-Datei; Kandidat fuer base-app |
| `shared/ui/text-field.tsx` | `outlineOffset: -2` (Fokusrahmen nach innen) | Aenderung an Basis-Datei; Kandidat fuer base-app |
| `study/queue.ts` `limitingDecks` | Tageslimit je Deck; Bereich ohne Gesamtlimit | Erklaerung `docs/lernen/15-lernpensum.md` |
| `frontend/src/features/flashcards/import/` | Anki-Import: lesen, Zuordnung, Richtung, Vorschau, Speichern | Erklaerung `docs/lernen/14-anki-import.md` |
| `study/rich-text.ts` + `components/rich-text.tsx` | Formatierter Kartentext (fett, Code, Codeblock, Liste, Trennlinie) | eigene Markdown-Teilmenge, kein `_kursiv_` (SAP-Namen); Erklaerung `docs/lernen/19-fachkarte-formatierung.md` |
| `20261203090000_knowledge_note_type.sql` | eingebauter Notiztyp Fachkarte | muss in der Cloud sein, BEVOR eine App mit Fachkarten abgleicht |
| `20261203120000_lessons.sql` | Tabelle `lessons`, Spalte `notes.lesson_id`, RLS wie notes, Export | muss in der Cloud sein, BEVOR die App mit Lektionen abgleicht oder `cards:send` Lektionen sendet |
| `study/lesson-lock.ts` | Karten ungelesener Lektionen gesperrt (nicht ueber `suspended`) | in queue.ts und pensum.ts eingebaut; Erklaerung `docs/lernen/21-lektionen.md` |
| `data/bookshelf.ts` | Schreibtisch (`listDesk`), Inhaltsverzeichnis mit Fortschritt (`getOutline`), Lesezeichen, Buch-Einstellungen | Baustein 4; Einstellungen ueber `setDeckConfig` in pensum.ts (eigene Kopie bei geteilten Optionen) |
| `data/desk-order.ts` | Schreibtisch nacheinander/abwechselnd je Geraet (AsyncStorage) | ersetzt `shelf-mode.ts` (Lernmodus je Regal, entfernt 08.12.2026) |
| `screens/library-screen.tsx`, `deck-screen.tsx`, `today-screen.tsx` | Bibliothek, Buchseite, Schreibtisch | `.expo/types/router.d.ts` (generiert, ignoriert) kennt `/library` erst nach `expo start` |
| Lokale Migration 7 + `20261208100000_library_move.sql` | Umzug in die Bibliotheksebenen, eindeutiger Index Lektion je Abschnitt, `subject` geloescht | Reihenfolge: Geraete abgleichen, Server-Migration, App-Update; `migrate(db, upTo)` fuer Tests einzelner Migrationen |
| `send/lesson-file.ts` `planSend` | Versandplan: Pfadanfang auch auf Bibliotheksebenen (`START_ORDER`), Abschnitt je Lektion, Ebene neuer Decks | `scripts/send-cards.ts` sendet `tier`, `position` |
| `scripts/delete-cards.ts` (`npm run cards:delete`) | Karten OHNE Lektion in der Cloud loeschen (deleted_at), Lektionskarten bleiben | Anmeldung in `scripts/cloud-client.ts` (mit cards:send geteilt); Erklaerung `docs/lernen/26-karten-loeschen.md` |
| Lokale Migration 6 + `20261208090000_library.sql` | Bibliothek: `decks.tier/on_desk/is_open`, `deck_configs.new_card_order/level_filter/require_reading` | Server-Migration VOR dem App-Update in die Cloud; neue Deck-/Optionszeilen muessen die Pflichtfelder setzen (`upsertLocalRow` schreibt fehlende Spalten als null): `createDeck`, `createConfig`, Kopie in `pensum.ts`, `DECK_COLUMNS` |
| `study/library-scope.ts` | Bibliotheksregeln: aktive Decks (Schreibtisch, aufgeschlagen), Limit je Buch, Reihenfolge, Niveau-Filter, abwechselnd | Erklaerung Abschnitt 4a "Lernlogik"; `loadDeckTree` in queue.ts; `getTodayProgress` braucht das Startdeck |
| `data/lessons.ts` + `screens/lessons-screen.tsx`, `lesson-screen.tsx` | Lektionsliste (Spur, Stufe, Fortschritt), Lesen, "gelesen" | Routen `/lessons`, `/lessons/[id]`, `/study?lesson=<id>` |

## 7b. Web-App auf dem iPhone (03.12.2026)

| Thema | Stand | Beleg |
|---|---|---|
| Browser auf iOS | Safari und Chrome nutzen beide WebKit; Chrome mit Blink gibt es auf iOS (EU) laut Berichten Nov. 2026 noch nicht | MacRumors 24.11.2026 |
| expo-sqlite im Browser | braucht `SharedArrayBuffer` (`web/WorkerChannel.ts`) und OPFS-Sync-Zugriff (`AccessHandlePoolVFS`); Safari ab 17 | node_modules/expo-sqlite, sqlite.org/wasm persistence |
| COEP | iOS kann `credentialless` nicht -> fertige Web-App mit `require-corp`; Dev-Server bleibt `credentialless` | caniuse |
| Secure Context | nur HTTPS (oder localhost) -> iPhone im WLAN gegen den Dev-Server geht nicht | - |
| Hosting | **Cloudflare Pages** (kostenlos, `_headers`-Datei). EAS Hosting scheidet aus: bei `web.output: single` schreibt `expo export` die Header des expo-router-Plugins nicht mit (nur static/server) | @expo/cli export/exportApp.js |
| SPA-Routen | Cloudflare Pages liefert ohne `404.html` fuer jeden Pfad `index.html` | - |
| Home-Bildschirm | noetig, sonst kann iOS die Daten nicht installierter Web-Apps loeschen | MY-APPS-Wissen Abschnitt 3 |
| Start ohne Netz | eigener Service Worker `public/sw.js` (Seite network-first, `/_expo/` und `/assets/` cache-first); nur ausserhalb localhost registriert | - |
| Backend | dieselbe Supabase-Cloud `flashcards-staging`; Gratisplan pausiert nach ca. 1 Woche ohne Aktivitaet | supabase.com Pricing / Project Pausing |
| Build-Ziel | `npm run build:web:cloud` laedt `.env.cloud` per `node --env-file`; Expo ueberschreibt gesetzte Umgebungsvariablen nicht mit `.env.local` (@expo/env index.js) | - |
| Ausrollen | im Ordner frontend: `npm run build:web:cloud`, dann `npx wrangler pages deploy dist --project-name karteikarten` (macht Alireza) | docs/lernen/25-lernmodus.md |

Dateien: `frontend/public/index.html` (Expo-Vorlage + Manifest, Apple-Tags, SW-Registrierung),
`manifest.webmanifest`, `_headers`, `sw.js`, `icons/icon-180|192|512.png` (aus `assets/images/icon.png` verkleinert).
Bei Aenderungen am Service Worker `CACHE_NAME` hochzaehlen.
`build:web:cloud` fuehrt danach `scripts/web-move-vendor-assets.mjs` aus: benennt `dist/assets/node_modules` in
`dist/assets/vendor` um und passt die Verweise an (wrangler laedt node_modules-Ordner nicht hoch).
Fehlerseite (`shared/ui/states.tsx`) zeigt unter der Meldung die technische Ursache und `crossOriginIsolated`.

## 8. Fehler und Loesungen

| Datum | Fehler | Ursache | Loesung |
|---|---|---|---|
| 27.11.2026 | Admin-API in Jest: `"undefined" is not valid JSON` | jest-expo-Setup ersetzt `fetch` durch Platzhalter | Integrationstests mit eigener Jest-Konfiguration ohne Preset |
| 27.11.2026 | Dateiauswahl im Browser liest die Datei doppelt | expo-document-picker hat `base64: true` als Standard | `base64: false` setzen, Bytes aus `asset.file` |
| 27.11.2026 | Anki-Deck mit gemischter Richtung (Persisch mal vorne, mal hinten), Woerter doppelt | so im Deck angelegt | Richtung ueber die Schrift angleichen (`import/scripts.ts`), danach Duplikate erkennen |
| 27.11.2026 | Jest fuehrt `app/test.tsx` als Testdatei aus | Name passt auf das Jest-Muster fuer Tests | Route `app/quiz.tsx` |
| 27.11.2026 | `FSRSValidationError: both stabilities must be positive` im Test | Testdaten ohne `stability_fast` | gelernte Karten in Tests mit `stability_fast > 0` |
| 27.11.2026 | (vorab vermieden) `withExclusiveTransactionAsync` | gibt es im Browser nicht (expo-sqlite-Doku) | eigene Schreibsperre `writeTransaction` mit `withTransactionAsync` |
| 29.11.2026 | Handy: erste Antwort beim Lernen und Anlegen von Karte/Bereich langsam, danach flott | eine DB-Verbindung, alles nacheinander: nach jedem Abgleich (App-Start) wurde ALLES neu geladen, auch die Kartenauswahl der laufenden Sitzung; Anlegen wartete aufs Neuladen aller Seiten; Holen schrieb 1000 Zeilen je Transaktion | Neuladen nur, wenn der Abgleich lokal etwas geaendert hat (`lastChangedAt`); Mutation wartet nicht aufs Neuladen; Kartenauswahl je Sitzung eingefroren; Holen in Transaktionen zu 100 Zeilen. Ursache aus dem Code abgeleitet, am Handy noch nicht bestaetigt |
| 03.12.2026 | Lektionsbau P012-P030/T011-T030: riesiger Token-Verbrauch, nur 13 Lektionen entstanden | 8 Opus-Agenten parallel gestartet; jeder las Brief, Format, Vorlagen, Kurse, U20 von null; 5-Stunden-Limit sofort erreicht, Agenten brachen ab und lasen nach dem Neustart wieder alles; beim Stoppen ging ungeschriebene Recherche verloren; ein vollstaendiger Agent brauchte ~280.000 Token fuer 3 Lektionen | NIE mehrere Agenten auf einmal, fuer Lektionen gar keine (Alireza ausdruecklich). Allein, nacheinander, nach `lektionsbau-vorbereitung.md` Abschnitt 3a: frische Sitzung je Block, Quellen-Cache per Skript + grep, gezielte U20-Abfragen, Faktennotiz je Lektion, Gegenpruefung gegen die Notiz |
| 03.12.2026 | iPhone (Cloudflare Pages): "Deine Karten konnten nicht geladen werden", Detail `CompileError: WebAssembly.Module doesn't parse at byte 0: module doesn't start with '\0asm'`, crossOriginIsolated=true | `dist/assets/node_modules/...wasm` fehlte auf dem Server, er lieferte stattdessen index.html (per curl belegt); wrangler laedt Ordner namens node_modules nicht hoch | Nach dem Export Ordner in `assets/vendor` umbenennen und Verweise ersetzen (`scripts/web-move-vendor-assets.mjs`) |
| 08.12.2026 | Nach dem Umzug: neues Geraet zeigt die Einrichtungsseite (kein Deck geholt), iPhone ohne Regal-Knoepfe | Holen schreibt Pakete zu 100 Zeilen nach server_updated_at; Unterdeck aelter als Elterndeck (13 Faelle nach dem Umzug, entsteht auch beim Umbenennen eines Elterndecks) -> `FOREIGN KEY constraint failed` am Paketende, Abgleich bricht ab | `sync/pull.ts`: Decks eines Abgleichs gesammelt in EINER Transaktion schreiben (`SELF_REFERENCING_TABLES`), Test in sync.test.ts |
| 04.12.2026 | Lektionskarten im grossen Lernen, obwohl die Lektion nie gelesen wurde | Die 4 Dateien `lektionen/gesendet/fachkarten-2026-12-03-*` (P01, T01, T02, TM Auftrag bis Abrechnung, rund 50 Karten) haben kein `nummer:` - `cards:send` legt dann keine Lektion an, die Notizen haben `lesson_id = null` und sind nie gesperrt. Spaetere Lektionen mit gleicher Frage bekommen keine eigene Karte (Duplikat uebersprungen). Lueckenpruefung im Code: Notiz vor ihrer Lektion abgeglichen kann nicht frei werden - Fremdschluessel `notes.lesson_id` (foreign_keys ON, Pruefung am Transaktionsende) laesst das Holen dann scheitern | Sperre im Code ist richtig. Entscheidung Alireza: loeschen mit `npm run cards:delete` (56 Karten), danach P004 erneut senden (3 fehlende Fragen); T017/T018/T021 erst danach senden (je 1 Frage betroffen) |
| 17.12.2026 | Web: Antippen in der Bibliothek (Buch oeffnen) zeigt "Etwas ist schiefgelaufen", Konsole `TypeError: Cannot read properties of null (reading '0') at DeckScreen` | React Compiler (Build) prueft die Werte, die ein Callback benutzt, schon beim Darstellen als Memo-Abhaengigkeiten; `forecastSteps![0]` im Abfrage-Callback (Block 5, Vorschau 7 Tage) wurde gelesen, solange `settings` noch null war. Im gebauten Bundle belegt (`e[24]!==Te[0]`) | `screens/deck-screen.tsx`: nur einfache Variablen im Callback, kein `x!.y`/`x![0]` auf Werte, die null sein koennen. Regel fuer alle Bildschirme |

## 9. Chronik

- 27.11.2026 - Ideen gesammelt, Fachkonzept Version 1 festgelegt, Klon von base-app angelegt.
- 27.11.2026 - Recherche Oberflaeche/Datenmodell, Konzept-Version1.md freigegeben; Probelauf ts-fsrs/fzstd ok.
- 27.11.2026 - Baustein Datenmodell: Supabase-Migration (8 Tabellen), 29 pgTAP-Pruefungen (95 gesamt gruen),
  db lint ohne Befund, Typen erzeugt; SQLite-Schema + Migrationslauf, 5 Jest-Tests. expo-sqlite installiert.
  Lokaler Publishable Key in frontend/.env.local eingetragen.
- 27.11.2026 - Baustein Offline-Abgleich: DB je Nutzer, Warteschlange, Senden/Holen mit Sicherheitsfenster,
  "neuere gewinnt", Ausloeser, Status. 18 Tests ohne Server + 5 gegen lokales Supabase gruen. Im Browser
  geprueft (crossOriginIsolated, Abgleich nach Anmeldung ohne Fehler). Lokales Testkonto web-test@example.test.
- 27.11.2026 - Baustein Oberflaeche 1: Heute, Einrichtung, Deckseite mit Kartei-Box, Karte anlegen/bearbeiten,
  Duplikat-Hinweis; Texte DE/EN/FA (FA von Muttersprachler pruefen). 12 neue Tests (77 + 5 Integration gruen).
  Im Browser in Handygroesse durchgeklickt (Einrichtung Englisch, Vokabel B1, Speichern und naechste,
  Duplikat-Hinweis, Startseite 2 faellig); Daten in Supabase angekommen. Emulator nicht getestet.
  Fallstrick: `npx prettier` ohne Projektkonfiguration formatiert mit doppelten Anfuehrungszeichen -
  im Projekt `--single-quote --print-width 120` verwenden.
- 27.11.2026 - Baustein Lernen: Lernsitzung mit FSRS-7 (allowModelOverride false -> Lernschritte 1/10 min),
  2 Knoepfe mit Termin, Tastatur im Browser, Rueckgaengig solange nicht gesendet, Abschlussbildschirm,
  Lerntag ab 4 Uhr, Gegenrichtung erst morgen. Zaehlung "faellig" nutzt dieselbe Auswahl wie die Sitzung
  (Fehler gefunden: Startseite zeigte 2, Sitzung brachte 1). 95 Tests + 5 Integration gruen. Im Browser
  durchgespielt inkl. Rueckgaengig; Lernantworten in Supabase angekommen. Emulator nicht getestet.
- 27.11.2026 - Baustein Anki-Import: .apkg (collection.anki21/anki2) mit fflate entpacken, mit
  deserializeDatabaseAsync im Speicher lesen; Zuordnung je Anki-Notiztyp (Vorschlag nach Feldnamen, gemerkt in
  local_meta), HTML zu Text, Vorschau mit Gruppen neu/vorhanden/andere Bedeutung/schon importiert, Unterdecks,
  Richtung angleichen ueber die Schrift, Speichern in Paketen zu 100 Notizen. Neues Format anki21b -> Hinweis.
  12 neue Tests (60 im Bereich gruen). Alireza hat sein Deck Deutsch-Persisch B2-C1 (3213 Notizen) im Browser
  importiert; Befund: 262 Notizen dort Deutsch-Deutsch (so im Deck), ~1400 Woerter doppelt in Gegenrichtung.
  Karten-Editor: alle Felder mehrzeilig (mehrzeilige Anki-Felder waren abgeschnitten).
- 27.11.2026 - Baustein Lernpensum: Seite "Lernpensum" (neu/Wiederholungen pro Tag je Deck, Summe je Bereich,
  wartende neue Karten). Limit gilt je Deck fuer seine Unterdecks, Bereich ohne Gesamtlimit; heute gelernte
  zaehlen ueber alle Startdecks. Neue Sprachbereiche: Vokabeln 20, Grammatik 10, Redewendungen 5. Termine mit
  den Lernoptionen des Kartendecks. 6 neue Tests (113 gruen). Seite im Browser angezeigt; Speichern im Browser
  nicht selbst durchgeklickt (Alireza testete parallel).
- 27.11.2026 - Kartenliste: Deckseite ohne lange Liste, "Karten ansehen" + anklickbare Kartei-Box-Faecher,
  eigene Seite mit Suche/Filtern/Mehr laden/Verschieben. Import bei einem Bereich fragt nach dem Unterdeck
  (Vorschlag Vokabeln). Lernpensum: Zeile "Direkt in <Bereich>", Summe = was heute wirklich kommt.
  Anlass: Alirezas 6422 Karten lagen direkt im Bereich "Deutsch". 5 neue Tests (118 gruen). Im Browser
  (Testkonto) Kartei-Box -> Liste "Jung" geprueft; Verschieben im Browser nicht durchgeklickt.
- 27.11.2026 - Fortschrittsring auf "Heute" (erledigt/offen, gruen mit Haken wenn geschafft, Hinweis auf
  Lernkarten spaeter heute). 2 neue Tests (120 gruen). Im Browser (Testkonto) "Heute geschafft" gesehen.
  Feld "am Rand abgeschnitten": Fokusrahmen des Browsers liegt ausserhalb des Feldes und wird von der
  ScrollView abgeschnitten -> `outlineOffset: -2` in `shared/ui/text-field.tsx` (Basis-Datei geaendert,
  gilt fuer alle Eingabefelder). Im Browser geprueft: Rahmen ringsum sichtbar.
- 27.11.2026 - Kleine Fortschrittsringe je Bereich auf "Heute". 1 neuer Test (121 gruen). Im Browser geprueft.
- 27.11.2026 - Test auf dem Android-Emulator in Expo Go: Alireza hat die App durchgetestet, "funktioniert alles".
- 27.11.2026 - Tempo gemessen (6400 Vokabeln / 12 800 Karten): neue Karten wurden bei jeder Zaehlung alle geladen.
  Jetzt je Deck nur so viele wie noetig -> Startseite 133 -> 24 ms, Kartenauswahl 47 -> 9 ms. 122 Tests gruen.
- 27.11.2026 - Testmodus: Auswahl (Anzahl, Fach, Niveau, Richtung), Gewusst/Nicht gewusst mit is_test = 1
  (Termine unveraendert), Rueckgaengig, Ergebnis mit Ring, nicht gewusste erneut testen oder bewusst neu
  lernen. 4 neue Tests (126 gruen). Im Browser (Testkonto) durchgespielt inkl. erneut testen.
- 27.11.2026 - Statistikseite: Ueberblick, Niveau-Balken, Serie (Tag zaehlt ab 1 Karte), 7-Tage-Leiste,
  Aktivitaet 30 Tage, Vorschau 14 Tage, Trefferquote/Ziel/Test. Kartei-Box-Farben auf gepruefte Gruenstufen
  umgestellt. 2 neue Tests (128 gruen), 65 ms bei 12 800 Karten. Im Browser (Testkonto) angesehen.
- 27.11.2026 - Vorbereitung erste APK: App-Kennung `de.alireza.karteikarten`. Eigenes Supabase-Cloud-Projekt
  `flashcards-staging` (Ref `prdbzjfugoykjumkrbjq`, URL https://prdbzjfugoykjumkrbjq.supabase.co, Free-Plan) -
  die WandAkte nutzt dagegen das Staging der Grundapp mit. Migrationen 0001-0008 + flashcards per CLI
  uebertragen (`supabase login`, `link --project-ref`, `db push --include-all --remote`).
  **Supabase-CLI v3: `db push` ohne `--remote` zielt auf die LOKALE Datenbank.**
  Expo-Projekt `@alireza_expo/flashcards` (ID ac316c5a-6bf9-4f75-8550-2f998552ad2e; `eas init` kann
  app.config.ts nicht beschreiben -> ID von Hand in app-identity.json), preview-Variablen gesetzt.
  GitHub-Ablauf "Deploy Staging" fuer flashcards noch nicht eingerichtet (Secrets fehlen).
- 27.11.2026 - **Erste APK** (EAS, Profil preview, Version 0.1.0, versionCode 1): Build 3bd2b276
  (https://expo.dev/accounts/alireza_expo/projects/flashcards/builds/3bd2b276-dba6-46cf-92b6-13f372e9bbc9),
  ca. 25 min. Signierschluessel beim ersten Build von EAS erzeugt (Alireza bestaetigt), liegt im Expo-Konto.
  Kanal/Zweig preview angelegt -> spaetere JS-Aenderungen per `npx eas-cli update --channel preview --environment preview`.
- 29.11.2026 - Erste Schritte langsam (Lernen, Anlegen): Neuladen nach Abgleich nur bei Aenderungen, kein Warten aufs Neuladen, Kartenauswahl eingefroren, Holen in 100er-Transaktionen (siehe Abschnitt 8).
- 03.12.2026 - Formatierte Karten + Fachkarte (Frage, Antwort, Erklaerung, Quelle) fuer Fachwissen wie SAP TM; Import behaelt fett/Code/Listen/pre; lokale Migration 2; tsc/eslint ohne Befund, 89 Tests gruen. Am Handy noch nicht geprueft. Naechster Schritt: Sende-Skript PC -> Cloud (Machbarkeit geprueft, siehe docs/lernen/19).
- 03.12.2026 - Sende-Skript `npm run cards:send` (frontend/scripts/send-cards.ts, tsx): Lektionsdateien aus `lektionen/` als Fachkarten in die Cloud, Anmeldung mit normalem Konto, Duplikate uebersprungen, Bereiche nach Pfad. Prompt `docs/fachkarten-prompt.md` (Prozess- und Technik-Lektionen). Ziel `frontend/.env.cloud` aus EAS preview. Leser/Plan 5 Tests gruen; gegen einen echten Server noch nicht gelaufen (Docker aus, Cloud-Migration offen). Erklaerung docs/lernen/20-karten-senden.md.
- 03.12.2026 - Baustein Lektionen: abgeglichene Tabelle `lessons` (Server-Migration 20261203120000 + pgTAP 11_lessons, lokale Migration 3), `notes.lesson_id`; Karten ungelesener Lektionen nicht im Lernstapel/Tageszahlen/Pensum; Fortschritt je Lektion (gelernt, sicher >= 21 Tage); Liste mit Spuren und Stufen, Lesebildschirm mit "Gelesen, Karten freischalten" und "Karten lernen"; RichText mit Ueberschriften und Links; `cards:send` liest Lektionstext (`nummer`, `stufe`, `quellen`) und aktualisiert gleiche Nummer im Bereich. Jest 154 gruen, tsc/eslint ohne Befund. pgTAP nicht gelaufen (Docker aus), `database.types.ts` von Hand nachgezogen - beim naechsten `npm run db:types` pruefen. Am Handy noch nicht geprueft; Cloud-Migration offen. Erklaerung docs/lernen/21-lektionen.md.
- 03.12.2026 - Ablaufdiagramme im Text: Codeblock ```diagram (Schritte, Kaesten nebeneinander, Notiz, Pfeilbeschriftung), gezeichnet mit Views ohne SVG (components/diagram-view.tsx), Bildschirmleser bekommen einen Satz; alte App-Versionen zeigen den Block als Code. 5 neue Tests, insgesamt 159 gruen, tsc/eslint ohne Befund. Erklaerung docs/lernen/22-diagramme.md.
- 03.12.2026 - Tageslektionen (Spur daily, Nummer D + Datum; Server-Migration 20261203150000, lokale Migration 4 baut lessons neu mit ausgeschalteten Fremdschluesseln), Lektion loeschen (mit Notizen und Karten, auch in anderen Bereichen), Bereich loeschen nimmt seine Lektionen mit, Tabellen und Kaesten (:::pitfall/important/exam/solution) im Text, neue Farben warning/accent/infoText. Erklaerung docs/lernen/23-tageslektionen-und-textbloecke.md.
- 03.12.2026 - Lernpunkte aus allen Claude-Sitzungen: Benutzer-Skills `merken` (schreibt in `lektionen/eingang/JJJJ-MM-TT.md`, Eintrag mit bereich/prio/kern/beleg/status) und `tageslektion` (Auswahlliste bis 20, 10 empfohlen, erst nach Freigabe Lektion D+Datum mit Karten) unter `~/.claude/skills/`, globale Regel in `~/.claude/CLAUDE.md`. Nur SAP-Themen; Bereiche nach Fachgebiet (SAP GTT, SAP EM, SAP MDK ...), nie nach Projekt. `cards:send` liest `eingang/` nicht (nur Dateien direkt in `lektionen/`).
- 03.12.2026 - Vorbereitung Lektionsvorrat (je Spur 10: P002-P011, T001-T010): Bauschema, Leitfragen, Quellen,
  offene Entscheidungen in `docs/lektionsbau-vorbereitung.md`. Bau startet auf Alirezas Zeichen.
- 03.12.2026 - Spur P des Lehrplans neu nach der offiziellen Learning Journey (S48600, S4TM2, S4TM3, SL_RISE419;
  Kurse auf learning.sap.com frei lesbar). C_S4TM ist jetzt ein Scenario Based Assessment (2 h, 60 %) ->
  jede P-Lektion mit Szenario-Uebung, 6 Szenario-Trainings, 2 Probepruefungen. Lektionen datumsunabhaengig.
  Alte Fassung des Lehrplans nicht aufbewahrt (Scratchpad).
- 03.12.2026 - Quiz im Lektionstext (:::quiz, "Gelesen" erst nach allen Antworten), Bilder (![Text](bilder/x.png), privater Bucket lesson-images per Server-Migration 20261203170000, Hochladen in cards:send, Zwischenspeicher auf dem Handy, Vollbild-Zoom im Modal mit gesture-handler/reanimated aus der APK), Filter der Tageslektionen nach oberstem Stapel, Pruefbefehl `npm run cards:check` (Skill tageslektion Schritt 6). Keine lokale Migration. pgTAP 12_lesson_images nicht gelaufen (Docker aus), Zoom am Handy noch nicht geprueft. Erklaerung docs/lernen/24-quiz-bilder-filter.md.
- 03.12.2026 - Paket 1 gebaut: P001-P011 und T001-T010 als Lektionsdateien in `lektionen/` (fachkarten-pNNN-*.md, fachkarten-tNNN-*.md), alle mit `cards:check` ohne Problem. Quellen: SAP Learning S48600/S4TM2, TM 9.x Enhancement Guide Kap. 3, U20 Mandant 510 (jede EG-Aussage in U20 nachgeprueft). Nicht gesendet - `npm run cards:send` macht Alireza. Alte Dateien (fachkarten-2026-12-03-*) liegen noch in `lektionen/` und gehen beim Senden mit (Duplikate werden uebersprungen); P01/Auftrag-bis-Abrechnung ist durch P004 ersetzt, T01/T02 (BOPF lesen, aendern/sichern) ueberschneiden sich mit spaeteren T014/T016/T018.
- 03.12.2026 - iPhone-Web-App vorbereitet (Abschnitt 7b): Cloudflare Pages, COEP require-corp, Manifest, Icons, Service Worker, Skript `build:web:cloud`. tsc/eslint ohne Befund. Am iPhone noch nicht getestet.
- 03.12.2026 - iPhone-Test 1: Seite laedt, Anmeldung geht, lokale DB scheitert an fehlender wasm-Datei (node_modules-Ordner nicht hochgeladen) -> Umbenennungsschritt im Build. Erst "Not secure" in Chrome iOS, nach neuem Tab mit Hauptadresse behoben (Zertifikat erst ab 19:16 gueltig).
- 03.12.2026 - iPhone-Test 2 (Chrome iOS, https://karteikarten-7s9.pages.dev): App laeuft, lokale DB startet, Bereiche und Lektionen kommen aus der Cloud (Lektionen erst nach `cards:send`). Erster Start langsam. Offen: Lernen + Abgleich zum Android-Handy, Home-Bildschirm, Start ohne Netz, zweiter Start schnell?
- 05.12.2026 - iPhone-Test 3: Safari laeuft (nach Loeschen der Websitedaten), Chrome iOS zeigt "Deine Karten konnten nicht geladen werden" (vorher WebKit `UnknownError: ... unknown transient reason`, danach ohne Detailzeile -> Chrome fuehrt vermutlich alten Stand aus seinem Zwischenspeicher aus; Ursache nicht geklaert). Empfehlung: Safari + Home-Bildschirm. Geaendert: Fehlerzeile in normaler Schrift (states.tsx), Fehler nennen den Schritt `[open]`/`[pragma]`/`[migrate]`/`[read ...]` (local-db.ts `withStage`, use-local-data.ts).
- 05.12.2026 - Bugfix: Startseite leitete bei leerer lokaler DB sofort auf /setup um, bevor der erste Abgleich die Bereiche geholt hatte -> bei jedem Neustart wurde z. B. ein weiterer Bereich "Englisch" angelegt. Jetzt: Ladeanzeige, bis ein Abgleich fertig ist (useSyncStatus().lastSyncedAt); /setup nur offline, bei Abgleichfehler oder wenn nach dem Abgleich wirklich keine Bereiche da sind (today-screen.tsx).
- 04.12.2026 - Lernmodus je Fachgebiet: `decks.subject` (Server-Migration 20261204090000, lokale Migration 5), Fachgebiet im Bereichsmenue, Startseite mit Knoepfen "Alle" + Fachgebiete (Auswahl je Geraet), Ring/Zahlen/Bereiche/Lektionen-Zahl/Lernen nur fuer das Fachgebiet, `/study?subject=`. Pensum/Statistik/Tageslimits unveraendert. Jest 190 gruen (+5), tsc/eslint ohne Befund. pgTAP nicht gelaufen, Cloud-Migration und Geraetetest offen. Persische Texte ungeprueft. Erklaerung docs/lernen/25-lernmodus.md.
- 04.12.2026 - `npm run cards:delete`: Karten ohne Lektion per Datei in der Cloud loeschen (--dry-run, Nachfrage), Anmeldung nach `scripts/cloud-client.ts` ausgelagert. Jest 191 gruen, tsc/eslint ohne Befund. Gegen die Cloud noch nicht gelaufen. Erklaerung docs/lernen/26-karten-loeschen.md.
- 08.12.2026 - Bibliothek Baustein 1 Datenmodell: lokale Migration 6 + Server-Migration 20261208090000 (Ebene, Schreibtisch, aufgeschlagen, Buch-Einstellungen), Abgleich (table-specs), database.types.ts von Hand, Deck-Typ/DECK_COLUMNS, createDeck/createConfig/pensum setzen die neuen Felder. Entscheidung: Lektion haengt am Abschnitt-Deck. Jest 192 gruen (+1 Schema-Test), tsc/eslint ohne Befund. pgTAP nicht geschrieben/gelaufen, Cloud-Migration offen. Daten noch nicht umgezogen (Baustein 2).
- 08.12.2026 - Bibliothek Baustein 2 Umzug: Server-Migration 20261208100000 (Abteilungen, Zuordnung, Abschnitt je Lektion, eindeutiger Index, subject weg), lokale Migration 7 (neu holen), Lernmodus je Regal statt Fachgebiet, Menue Fachgebiet entfernt, createDeck mit Ebene, cards:send mit Abschnitten, dailyLessonAreas je Buch. Jest 193 gruen, tsc/eslint ohne Befund. pgTAP 119 gruen (11_lessons: Export zaehlt 2 Lektionen; 12_lesson_images: neueres Supabase verbietet direktes Loeschen in storage.objects -> throws_ok). Lokale DB ohne echte Daten: Zuordnung selbst erst in der Cloud geprueft. Cloud-Migration und Geraetetest offen. Lokal laeuft Docker ueber Rancher Desktop (dockerd), kein Docker Desktop.
- 08.12.2026 - Cloud-Migration library + library_move eingespielt, Baum geprueft (Abteilungen, Prozess 34/34, Technik 32 Abschnitte/31 Lektionen: BOPF wurde als Kind eines Kapitels zum Abschnitt). Danach Abgleich-Fehler Unterdeck vor Elterndeck behoben (Abschnitt 8). Jest 194 gruen, tsc ohne Befund. Am PC versehentlich Bereich(e) "Englisch" ueber die Einrichtungsseite angelegt: nach dem Update loeschen. Nach erneutem Upload (erster Upload war noch der alte Build) PC/Inkognito: Regal-Knoepfe Alle/Deutsch/SAP da, Abgleich laeuft durch. Beim allerersten Start kurz "Bitte einmal mit dem Internet verbinden" (noOrganization), nach Neuladen weg. iPhone geprueft. Baustein 2 von Alireza abgenommen (08.12.2026). Regel bestaetigt (Alireza 08.12.2026): Karten einer Lektion erst nach dem Lesen frei, Karten ohne Lektion (z. B. Deutsch-Wortschatz) sofort frei - entspricht dem heutigen Verhalten, kein Schalter je Buch vorgemerkt.
- 08.12.2026 - Bibliothek Baustein 3 Lernlogik: `study/library-scope.ts` (Limit je Buch, Schreibtisch, zugeklappt, Reihenfolge der Reihe nach/gemischt, Niveau-Filter, Schreibtisch abwechselnd), eingebaut in Lernstapel, Tageszahlen, Ring und Pensum; `require_reading` ungenutzt. Keine Migration, keine Oberflaeche. Jest 202 gruen (+8 in data/library.test.ts), tsc/eslint ohne Befund. Am Geraet nicht geprueft. Von Alireza abgenommen (08.12.2026). Naechster Schritt: Baustein 4 Oberflaeche.
- 08.12.2026 - Bibliothek Baustein 4 Oberflaeche: Startseite als Schreibtisch (Regale, Buecher, Lesezeichen, Alles/Regal/Buch lernen, nacheinander/abwechselnd je Geraet), Bibliothek `/library` (Abteilungen, Regale, Buecher, + Regal/+ Buch), Buch-/Kapitel-/Abschnittsseite mit Inhaltsverzeichnis, Schreibtisch- und Zuklapp-Schalter, Buch-Einstellungen, Zeile Lektion lesen. Lernmodus je Regal entfernt. Keine Migration. Jest 204 gruen, tsc/eslint ohne Befund. Persische Texte ungeprueft. Von Alireza abgenommen (08.12.2026).
- 08.12.2026 - Baustein 3 und 4 gepusht (main = origin/main, aa4d490). Ausrollen zuerst nur als Web-App (Cloudflare Pages, Befehle in 7b); Android-Update (`npx eas-cli update --channel preview --environment preview`) fuer Baustein 3 und 4 noch offen. Keine Server-Migration noetig.
- 08.12.2026 - Lernen: Icons Bearbeiten (Stift) und Rueckgaengig (neues Icon undo, IconButton jetzt mit disabled) in der Kopfzeile; Bearbeiten oeffnet die Notiz der aktuellen Karte (/cards/<noteId>?from=study, Editor dann ohne Loeschen); Lernstand bleibt. tsc und eslint ok, am Geraet noch nicht geprueft.
- 08.12.2026 - Wortschatz B2-C2: `words:send`/`words:export` gebaut, Altbestand exportiert (1808 Notizen) und zugeordnet (`wortschatz/quelle/zuordnung.tsv`), Kapitel 1-5 geschrieben (23 Dateien, 481 Karten). Noch nicht gesendet. Committet zusammen mit den Lern-Icons; nicht gepusht, nicht ausgerollt.
- 10.12.2026 - Navigation Baustein 1 (Abschnitt 4b): Tab-Leiste Schreibtisch/Bibliothek/Statistik/Profil, "+"-Menue, Startseite entschlackt, Lektionen und Bereiche ohne Bibliothek in die Bibliothek, Reihenfolge in die Lerneinstellungen, Routen /departments/[id] und /deck-stats. Keine Migration. Jest 265 gruen, tsc/lint ohne Befund. Am Geraet nicht geprueft, persische Texte ungeprueft.
- 10.12.2026 - Navigation Baustein 2 (Abschnitt 4b): Buchseite mit Knopfreihe Testen/Spielen/Statistik/Karten, Menue nur seltene Aktionen, Buch-Einstellungen als Zeile mit Link zum Lernpensum. Keine Migration. Jest 266 gruen (+1 hasVocabularyCards), tsc/lint ohne Befund. Am Geraet nicht geprueft.
- 10.12.2026 - Navigation Baustein 3 und 4 (Abschnitt 4b): Buchzustaende Lerne ich gerade/Pausiert/Im Regal
  (`setBookState`, Fertig als Kennzeichen), Schreibtisch-Gruppe "Pausiert (n)" mit "x ueberfaellig seit der Pause"
  und "Weiterlernen", Zustand in der Bibliothek; Buchseite "Weiter bei", Kapitel eingeklappt mit "x von y
  Abschnitten fertig", fertige Abschnitte gefaltet. Kapitel-Knopf heisst Pausieren/Fortsetzen. Keine Migration.
  Jest 269 gruen (+3), tsc/lint ohne Befund. Am Geraet nicht geprueft, persische Texte ungeprueft, nicht committet.
- 15.12.2026 - Verbesserungsliste erstellt (Code-Sichtung): `docs/verbesserungen.md` (13 Punkte mit Belegen),
  Kurzfassung zur Analyse `docs/verbesserungen-zusammenfassung.md`. Nichts umgesetzt; Punkt 2 (Spiel/Test
  verbraucht Neu-Limit) braucht Entscheidung a/b/c. Naechster Schritt: Freigabe eines Punktes, Plan, Umsetzung.
