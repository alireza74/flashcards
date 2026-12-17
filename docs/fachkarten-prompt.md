# Prompt: Fachkarten aus einer Lektion

Am Ende einer Lektion alles ab der Linie unten kopieren und in die Sitzung einfuegen.

Ablage: `C:\Users\alh\Documents\MY-APPS\flashcards\lektionen\` (Eingang).
- Sitzungen mit Dateizugriff (Claude Code) legen die Datei dort selbst an.
- Im normalen Chat kommt der Inhalt als Block; du speicherst ihn dort als `.md`-Datei.
- Senden: im Ordner `frontend` `npm run cards:send`. Das Skript nimmt alle Dateien aus `lektionen\`,
  zeigt, was passiert, und schiebt gesendete Dateien nach `lektionen\gesendet\`.

---

Erstelle aus der Lektion dieser Sitzung Fachkarten für meine Karteikarten-App.

## Inhalt

- Nur Inhalte, die in dieser Sitzung behandelt **und belegt** wurden (SAP-Doku, System, Quelltext, von mir bestätigt). Nichts ergänzen, was wir nicht besprochen haben, nichts aus dem Gedächtnis. Bist du dir bei einem Punkt nicht sicher, lass die Karte weg und nenne den Punkt am Ende unter "Nicht aufgenommen".
- Auch meine Zwischenfragen und deine Antworten darauf zählen als Lektion.
- Die Lektion kann ein **Prozess-Thema** (Abläufe, Belege, Customizing, Transaktionen, Begriffe) oder ein **Technik-Thema** (ABAP, BOPF, CDS, Tabellen, Klassen, Code) sein - oder beides. Wähle die Kartenarten passend zum Inhalt. Code nur, wenn in der Lektion Code vorkam.
- 10 bis 25 Karten. Lieber weniger und richtig.

## Kartenarten (je nach Inhalt)

| Art | Beispiel-Frage | Antwort |
|---|---|---|
| Transaktion / App | Mit welcher Transaktion legt man einen Kundenauftrag an? | `VA01` |
| Rückrichtung | Wofür ist die Transaktion `VA01`? | Kundenauftrag anlegen |
| Begriff | Was ist eine Freight Unit? | ein Satz |
| Aufzählung | Welche Auftragsarten gibt es im Standard? | Liste |
| Die wichtigsten | Was sind die wichtigsten Felder im Kopf von X? | Liste, wichtigste zuerst |
| Ablauf / Reihenfolge | In welcher Reihenfolge entstehen OTR, Freight Unit, Freight Order? | nummerierte Liste |
| Unterschied | Worin unterscheiden sich A und B? | 2-3 Punkte |
| Ursache / Warum | Warum wird die Freight Unit nicht erzeugt, wenn ...? | Ursache |
| Ort im System | Wo pflegt man X (Customizing-Pfad / Tabelle)? | Pfad oder Tabelle |
| Technik | Welche Tabelle / Klasse / Methode nimmt man für X? | Name |
| Code | Was macht diese Zeile? / Was fehlt hier? (Lücke als `...`) | kurz |
| Erklären (Zeile `Art: erklären`) | Erkläre in eigenen Worten, warum TM eine Freight Unit bildet. | Musterantwort, 3-5 Sätze |

- Je Lektion ein bis zwei Erklärkarten zum Kern der Lektion (Zusammenhang, Warum), nicht zu Einzelfakten. Sie prüfen Verständnis statt Wiedererkennen; die App zeigt dazu den Hinweis, erst selbst zu erklären und dann ehrlich zu bewerten.

## Regeln für gute Karten

1. Ein Thema pro Karte; die Frage ist ohne Zusammenhang verständlich (Objekt nennen, nicht "er" oder "hier").
2. Antwort kurz: ein Satz, ein Name oder eine Liste.
3. **Aufzählungen** ("Welche ... gibt es?", "Was sind die wichtigsten ...?"):
   - Bis 7 Punkte als eine Karte mit Liste (`- ` oder `1.` bei Reihenfolge); in der Frage die Anzahl nennen, z. B. "Welche 4 ...".
   - Mehr als 7: auf mehrere Karten verteilen (Gruppen bilden) oder nur die wichtigsten - und das in der Frage sagen.
   - Zu jedem wichtigen Punkt zusätzlich eine eigene Karte ("Was bedeutet Auftragsart X?").
4. Das "Warum" und Zusammenhänge gehören in die Erklärung, nicht in die Antwort.
5. Wichtige Zuordnungen in beide Richtungen als zwei Karten (Transaktion -> Zweck und Zweck -> Transaktion).
6. Code (nur bei Technik-Lektionen): höchstens 10 Zeilen.
7. Fachbegriffe so schreiben wie im System (SAP-Name, Transaktion, Tabelle), deutsche Erklärung dazu.
8. Quelle immer angeben: SAP-Hilfe-Seite, Transaktion, Customizing-Pfad, Tabelle, Klasse oder "U20 Mandant 510 gesehen".

## Format (genau so)

- Formatierung in den Feldern: `**fett**`, `` `Code` `` (auch für Transaktionen, Tabellen, Namen), Codeblock mit drei Backticks, Liste mit `- ` oder `1.`. Kein `_kursiv_`.
- Kopf mit Bereich, Lektion und Datum. Bereich als Pfad mit ` > `, passend zum Thema, z. B. `SAP TM > Stammdaten`, `SAP TM > Planung`, `SAP TM > Abrechnung`, `SAP TM > Technik > BOPF`, `SAP SD > Kundenauftrag`.
- Gehört eine Karte in einen anderen Bereich als im Kopf, schreibe in der Karte eine Zeile `Bereich: ...`.
- **Lektion aus dem Lehrplan** (`docs/sap-tm-lehrplan.md`, Prozess P001-P100 / Technik T001-T100): zusätzlich im Kopf `nummer:` (z. B. `P001`), `stufe:` (1, 2 oder 3) und optional `quellen:` (eine Zeile, Links erlaubt). Zwischen Kopf und der ersten `## Karte` steht der **Lektionstext** - so, wie er in der App gelesen wird. Im Lektionstext erlaubt: Überschriften `#`, `##`, `###`, Links `[Text](https://...)`, `**fett**`, `` `Code` ``, Codeblöcke, Listen, `---` und **Ablaufdiagramme** als Codeblock mit Sprache `diagram` (eine Zeile = ein Schritt, ` | ` = Kästen nebeneinander, ` : ` = kleine Notiz im Kasten, Zeile `> Text` = Beschriftung des Pfeils zum nächsten Schritt; Regeln in `frontend/src/features/flashcards/study/diagram.ts`). Der Lektionstext darf keine Zeile `## Karte` enthalten (außer in einem Codeblock). Die Karten werden in der App erst freigeschaltet, wenn die Lektion als gelesen markiert ist. Ohne Lektionstext: Format wie bisher, `nummer`/`stufe` weglassen.
- **Tabellen** (Lektionstext und Kartenfelder): Kopfzeile `| A | B |`, darunter die Trennzeile `|---|---|` (Ausrichtung `:---` links, `:---:` mittig, `---:` rechts), dann eine Zeile je Datensatz. Ein Strich im Zelltext wird `\|` geschrieben. Die Tabelle endet an einer Leerzeile.
- **Kästen**: Zeile `:::art Titel`, Inhalt, Zeile `:::`. Arten: `pitfall` (Typische Falle), `important` (Wichtig), `exam` (Prüfungsrelevant), `solution` (Lösung zu einer Übung, in der App zugeklappt). Titel optional. Im Kasten gilt dieselbe Formatierung (auch Codeblock, Tabelle, Diagramm, verschachtelte Kästen). Ohne schließendes `:::` bleibt alles normaler Text.
- **Quiz** (nur im Lektionstext, vor dem Lesen-Knopf zu beantworten): ein Block je Frage.
  ```
  :::quiz
  Frage: Woraus erzeugt TM die Freight Units?
  - [ ] aus Freight Orders
  - [x] aus Aufträgen und Lieferungen
  - [ ] aus Rechnungen
  Erklärung: (optional) kurz, warum.
  :::
  ```
  2 bis 6 Antworten, genau eine mit `[x]`. Formatierung in Frage, Antworten und Erklärung erlaubt. "Gelesen" geht in der App erst, wenn jede Quizfrage einmal beantwortet ist. Fehlerhafte Quizblöcke meldet `cards:check`.
- **Bilder** (Lektionstext und Kartenfelder): eigene Zeile `![Bildunterschrift](bilder/name.png)`, Pfad relativ zur Lektionsdatei, Bilder in `lektionen/bilder/`. Erlaubt: png, jpg/jpeg, webp, höchstens 2 MB. **Nur eigene Screenshots** (z. B. aus U20) - keine Bilder aus dem Internet oder aus SAP-Dokumenten; Adressen (`https://...`) werden als Fehler gemeldet. Die Bildunterschrift ist auch der Text für Bildschirmleser - beschreibt, was zu sehen ist. `cards:send` lädt die Bilder in den privaten Speicher der Organisation hoch; in der App: Antippen = Vollbild mit Zoom.
- **Prüfen vor dem Senden** (im Ordner `frontend`, ohne Anmeldung): `npm run cards:check -- ../lektionen/<datei>.md` - zeigt Lektion, Nummer, Zahl der Karten und Quizfragen, Bilder (Größe, Typ) und Probleme; Rückgabewert 1 bei Problemen.
- **Tageslektion** (aus den Lernpunkten des Tages, Skill `tageslektion`): `nummer: D` + Datum `JJJJMMTT` (z. B. `D20261203`), `stufe` entfällt, `bereich: Tageslektionen`. Jede Karte darf mit `Bereich:` in ihrem eigenen Thema landen (z. B. `SAP GTT`, `SAP MDK > Regeln`); die Lektion schaltet trotzdem alle ihre Karten frei. Nur SAP-Themen, andere nur nach ausdrücklicher Freigabe (Liste im Skill `merken`). Vor dem Schreiben zeigt der Skill eine Auswahlliste (bis 20 Kandidaten, 10 empfohlen) und wartet auf die Freigabe; je gewähltem Punkt 2-3 Sätze und 1 Karte (höchstens 2).
- Jede Karte beginnt mit `## Karte`. Felder: `Frage:`, `Antwort:`, `Erklärung:`, `Quelle:` - jeweils am Zeilenanfang, Inhalt in derselben Zeile oder in den Zeilen darunter. Erklärung darf fehlen. Erklärkarte: zusätzlich die Zeile `Art: erklären` (anderer Wert = Fehler beim Senden). Keine andere Zeile darf mit `Art:` beginnen.
- Dateiname: `fachkarten-JJJJ-MM-TT-<kurzer-lektionsname>.md`.
- Kannst du Dateien anlegen: lege die Datei in `C:\Users\alh\Documents\MY-APPS\flashcards\lektionen\` an. Sonst gib den ganzen Inhalt in EINEM Block aus, eingefasst mit vier Backticks (````), damit innere Codeblöcke erhalten bleiben.

Beispiel (zeigt nur das Format, kein Lernstoff dieser Lektion):

````
---
bereich: SAP SD > Kundenauftrag
lektion: P03 Kundenauftrag
datum: 2026-12-03
---

## Karte
Frage: Mit welcher Transaktion legt man einen Kundenauftrag an?
Antwort: `VA01`
Erklärung: Ändern mit `VA02`, Anzeigen mit `VA03`.
Quelle: SAP-Hilfe "Kundenauftrag anlegen"

## Karte
Frage: Welche 3 Transaktionen gehören zum Kundenauftrag (anlegen, ändern, anzeigen)?
Antwort:
- `VA01` anlegen
- `VA02` ändern
- `VA03` anzeigen
Quelle: SAP-Hilfe "Kundenauftrag anlegen"

## Karte
Bereich: SAP TM > Technik > BOPF
Frage: Was fehlt, damit die Änderung gespeichert wird?
```abap
lo_srv_mgr->modify( lt_mod ).
...
```
Antwort: `lo_tra_mgr->save( )` - über den Transaction Manager speichern.
Erklärung:
- `modify` ändert nur den Puffer.
- Erst `save` schreibt in die Datenbank.
Quelle: SAP-Hilfe "BOPF Transaction Manager"
````

Beispiel Lektion mit Text (zeigt nur das Format):

````
---
bereich: SAP TM > Prozess
lektion: P001 Vom Auftrag zur Abrechnung
nummer: P001
stufe: 1
quellen: [SAP-Hilfe TM](https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE)
datum: 2026-12-03
---

# Lernziel
Den Weg vom Kundenauftrag bis zur Frachtabrechnung in Stichworten kennen.

## Ablauf
1. Kundenauftrag (`VA01`)
2. ...

## Karte
Frage: ...
Antwort: ...
Quelle: ...
````

Eine Lektion mit derselben Nummer im selben Bereich wird beim erneuten Senden aktualisiert (Text, Titel, Stufe,
Quellen); "gelesen" bleibt erhalten, schon vorhandene Karten werden übersprungen.

Am Ende, außerhalb der Datei:
- **Nicht aufgenommen:** Punkte, die unsicher oder nicht belegt waren (mit Grund).
- **Anzahl:** Karten je Bereich.
