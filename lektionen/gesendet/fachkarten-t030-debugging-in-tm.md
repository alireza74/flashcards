---
bereich: SAP TM > Technik
lektion: T030 Debugging in TM: Grundlagen
nummer: T030
stufe: 1
quellen: ABAP-Schlüsselwortdokumentation (BREAK-POINT, LOG-POINT, Checkpoint, Checkpoint-Gruppe); TM 9.x Enhancement Guide Kap. 4.3.7; U20 Mandant 510 (AAB_ID_PROP, AAB_ID_PROPT, /SCMTMS/CL_COND_OL, /BOBF/IF_FRW_DETERMINATION, /BOBF/IF_FRW_VALIDATION, /BOBF/IF_FRW_ACTION, /BOBF/DET_LIST, /BOBF/VAL_LIST)
---

# Lernziel

Nach dieser Lektion weißt du, welche Breakpoint-Arten es gibt und wann sie greifen, wie Checkpoint-Gruppen funktionieren, welche TM-eigenen Gruppen es in U20 gibt und wo du in BOPF und bei Bedingungen sinnvoll Breakpoints setzt.

Hinweis: Der Kurs S4TM6 ist nicht frei zugänglich. Diese Lektion stützt sich auf die ABAP-Doku, den Enhancement Guide und U20.

# Breakpoints ohne Quelltextänderung

| Art | Wo gesetzt | Gültigkeit |
|---|---|---|
| Session-Breakpoint | ABAP Editor | alle ABAP-Sessions der aktuellen Benutzersitzung |
| Externer Breakpoint | ABAP Editor oder Transaktion `SICF` | wie Session, gilt aber auch für andere Benutzersitzungen nach Ende der aktuellen; gut für RFC-, ICF- und APC-Verarbeitung |
| Debugger-Breakpoint | im Debugger | laufende Debugging-Sitzung; lässt sich als externer Breakpoint sichern |

:::important
In der ICF-Verarbeitung hält der SAP-GUI-Debugger nur, wenn **externes Debugging** eingeschaltet ist (über `SICF` oder einen externen Breakpoint im Editor, standardmäßig für zwei Stunden). Sonst verhalten sich Breakpoints wie im Hintergrund. Der ADT-Debugger kann auch ohne diese Einstellung angezeigt werden.
:::

# Die Anweisung BREAK-POINT

- `BREAK-POINT.` ohne `ID` ist **immer aktiv**. Im Dialog springt das Programm in den Debugger.
- `BREAK-POINT ID group.` wird über eine **Checkpoint-Gruppe** von außen aktiviert; Betriebsarten nur inaktiv oder "break".
- **Hintergrund:** keine Unterbrechung. Ein immer aktiver Breakpoint schreibt "Breakpoint reached" ins Systemlog, einer mit `ID` wird ignoriert.
- **Verbuchung:** ohne Update-Debugging wie im Hintergrund, mit Update-Debugging wie im Dialog.

:::pitfall
`BREAK-POINT` ohne `ID` ist in produktiven Programmen nicht erlaubt; die erweiterte Programmprüfung meldet einen Fehler. `BREAK <benutzer>` ist keine Anweisung, sondern ein Makro.
:::

# Checkpoint-Gruppen

**Checkpoint** ist der Oberbegriff für Assertions (`ASSERT`), Breakpoints (`BREAK-POINT`) und Logpoints (`LOG-POINT`). Inaktive Checkpoints werden ignoriert.

Eine **Checkpoint-Gruppe** ist ein Repository-Objekt. Angelegt und aktiviert wird sie in Transaktion **SAAB**; die Einstellung gilt für alle Checkpoints der Gruppe. Mehrere Gruppen lassen sich über Aktivierungsvarianten gemeinsam schalten.

`LOG-POINT ID group [SUBKEY sub] [FIELDS val1 ...]` schreibt bei aktiver Gruppe einen Eintrag, den man in SAAB auswertet (Betriebsarten inaktiv oder protokollieren). Logpoints sind nur für Tests gedacht; es gibt keine API, um die Daten zu lesen. Dynamische Logpoints setzt man per Transaktion `SDLP` oder in ADT.

# TM-Checkpoint-Gruppen in U20

Die Gruppen stehen in Tabelle `AAB_ID_PROP`, ihre Texte in `AAB_ID_PROPT`. Auswahl unter `/SCMTMS/`:

| Gruppe | Text |
|---|---|
| `/SCMTMS/PLN_FUB_DEBUG` | Checkpoint group for debugging |
| `/SCMTMS/TOR_CC_DEBUG` | TOR change controller debugging |
| `/SCMTMS/TOR_PPF_DEBUG` | Debug checkpoint group for TOR PPF |
| `/SCMTMS/TEND_DEBUG_DET` | Debug Tendering Determinations (dazu `_ACTION`, `_PROPERTIES`, `_QUERY`, `_VAL`) |
| `/SCMTMS/UI_FPM` | Checkpoint group for TM FPM Applications |
| `/SCMTMS/TOR_ERROR` | TOR checkpoint - something went wrong |
| `/SCMTMS/BATCH_DEBUG` | (kein eigener Text) |

Wo genau im Code die Gruppen verwendet werden, ist hier nicht nachgesehen; in SAAB lassen sie sich wie jede Gruppe aktivieren.

# Breakpoints in BOPF

Die Logik eines TM-Objekts steckt in Determinations, Validations und Actions. Ihre Klassen implementieren BOPF-Interfaces; dort setzt man den Breakpoint:

| Baustein | Interface | Methoden | Klasse steht in |
|---|---|---|---|
| Determination | `/BOBF/IF_FRW_DETERMINATION` | `CHECK_DELTA`, `CHECK`, `EXECUTE` | `/BOBF/DET_LIST`-`DET_CLASS` |
| Validation | `/BOBF/IF_FRW_VALIDATION` | `CHECK_DELTA`, `CHECK`, `EXECUTE` | `/BOBF/VAL_LIST`-`VAL_CLASS` |
| Action | `/BOBF/IF_FRW_ACTION` | `EXECUTE`, `PREPARE`, `RETRIEVE_DEFAULT_PARAM` | `/BOBF/ACT_LIST`-`ACT_CLASS` |

`CHECK_DELTA` und `CHECK` sind mit `DEFAULT IGNORE` deklariert, müssen also nicht implementiert sein. Der Kern läuft immer in `EXECUTE`.

# Bedingungen debuggen

Laut Enhancement Guide sieht man die Ausführung einer TM-Bedingung (Condition, technisch BRF+) mit einem Breakpoint in **`/SCMTMS/CL_COND_OL=>PROC_CONDITIONS`**. Die Klasse kapselt den BRF+-Aufruf. In U20 ist die Methode eine öffentliche Klassenmethode mit den Importparametern `IT_BOINST_KEY` (BO-Instanzen) und `IT_COND_ID`/`IV_COND_ID` (Bedingung) und dem Ergebnis `ET_BOKEY_COND_RESULT`.

# Vorsicht: DEBUG in BOBX

Im Enhancement Guide schaltet das Kommando `DEBUG` in BOBX ein Enhancement-Objekt in einen Debug-Modus, um Elemente anzulegen, die die Enhancement Workbench nicht anbietet. Die Warnung im System sagt: nur für Supportzwecke, kann zu Inkonsistenzen, korruptem Modell und unerwartetem Laufzeitverhalten führen. Das ist kein Debugging im Sinne des Debuggers.

# Quiz

:::quiz
Frage: Ein Breakpoint `BREAK-POINT ID group` wird im Hintergrundjob erreicht. Was passiert?
- [ ] Der Job hält im Debugger an.
- [x] Er wird ignoriert.
- [ ] Der Job bricht mit Laufzeitfehler ab.
:::

:::quiz
Frage: Mit welcher Transaktion aktiviert man eine Checkpoint-Gruppe?
- [ ] SDLP
- [x] SAAB
- [ ] SICF
:::

:::quiz
Frage: In welcher Methode läuft die eigentliche Logik einer BOPF-Determination?
- [ ] CHECK_DELTA
- [ ] CHECK
- [x] EXECUTE
:::

# Quellen

- ABAP-Schlüsselwortdokumentation (Standard ABAP): `BREAK-POINT`, `LOG-POINT`, Glossar "Checkpoint" und "Checkpoint Group", gelesen am 05.12.2026.
- SAP Transportation Management 9.x Enhancement Guide, Kap. 4.3.7 und Action-Beispiel (BOBX Debug Mode).
- U20 Mandant 510: Tabellen `AAB_ID_PROP`, `AAB_ID_PROPT`, `/BOBF/DET_LIST`, `/BOBF/VAL_LIST`; Interfaces `/BOBF/IF_FRW_DETERMINATION`, `/BOBF/IF_FRW_VALIDATION`, `/BOBF/IF_FRW_ACTION`; Klasse `/SCMTMS/CL_COND_OL`, gelesen am 05.12.2026.

## Karte
Frage: Welche drei Breakpoint-Arten gibt es ohne Quelltextänderung?
Antwort: Session-Breakpoint (Editor), externer Breakpoint (Editor oder SICF), Debugger-Breakpoint (im Debugger).
Quelle: ABAP-Doku BREAK-POINT

## Karte
Frage: Wann braucht man einen externen Breakpoint?
Antwort: Für RFC-, ICF- und APC-Verarbeitung; er gilt auch für andere Benutzersitzungen.
Quelle: ABAP-Doku BREAK-POINT

## Karte
Frage: Was gilt für Breakpoints in ICF-Verarbeitung ohne externes Debugging?
Antwort: Sie verhalten sich wie im Hintergrund; der SAP-GUI-Debugger hält nicht.
Quelle: ABAP-Doku BREAK-POINT

## Karte
Frage: Was macht ein immer aktiver BREAK-POINT im Hintergrund?
Antwort: Keine Unterbrechung; Eintrag "Breakpoint reached" im Systemlog.
Quelle: ABAP-Doku BREAK-POINT

## Karte
Frage: Wie verhält sich ein Breakpoint in der Verbuchung?
Antwort: Ohne Update-Debugging wie im Hintergrund, mit Update-Debugging wie im Dialog.
Quelle: ABAP-Doku BREAK-POINT

## Karte
Frage: Warum ist BREAK-POINT ohne ID in Produktivcode tabu?
Antwort: Er ist immer aktiv; die erweiterte Programmprüfung meldet einen Fehler.
Quelle: ABAP-Doku BREAK-POINT

## Karte
Frage: Was ist eine Checkpoint-Gruppe, und wo pflegt man sie?
Antwort: Repository-Objekt, das ASSERT-, BREAK-POINT- und LOG-POINT-Anweisungen mit ID gemeinsam aktiviert; Transaktion SAAB.
Quelle: ABAP-Doku Glossar Checkpoint Group

## Karte
Frage: Wozu dient LOG-POINT, und wo wertet man ihn aus?
Antwort: Schreibt bei aktiver Checkpoint-Gruppe einen Protokolleintrag (optional SUBKEY, FIELDS); Auswertung in SAAB; nur für Tests.
Quelle: ABAP-Doku LOG-POINT

## Karte
Frage: In welchen Tabellen stehen Checkpoint-Gruppen und ihre Texte?
Antwort: AAB_ID_PROP (Gruppen), AAB_ID_PROPT (Texte).
Quelle: U20 510

## Karte
Frage: Nenne drei TM-Checkpoint-Gruppen zum Debuggen.
Antwort: Z. B. /SCMTMS/PLN_FUB_DEBUG, /SCMTMS/TOR_CC_DEBUG (Change Controller), /SCMTMS/TOR_PPF_DEBUG (PPF).
Quelle: U20 510, AAB_ID_PROP/AAB_ID_PROPT

## Karte
Frage: Wo setzt man den Breakpoint für eine BOPF-Determination, und wo findet man die Klasse?
Antwort: In EXECUTE der Klasse, die /BOBF/IF_FRW_DETERMINATION implementiert; Klasse in /BOBF/DET_LIST-DET_CLASS.
Quelle: U20 510

## Karte
Frage: Wo findet man die Klasse einer Validation bzw. Action?
Antwort: /BOBF/VAL_LIST-VAL_CLASS bzw. /BOBF/ACT_LIST-ACT_CLASS.
Quelle: U20 510

## Karte
Frage: Wo setzt man einen Breakpoint, um die Ausführung einer TM-Bedingung zu sehen?
Antwort: In /SCMTMS/CL_COND_OL=>PROC_CONDITIONS; die Klasse kapselt den BRF+-Aufruf.
Quelle: Enhancement Guide 4.3.7; U20 510

## Karte
Frage: Was bewirkt das Kommando DEBUG in BOBX, und warum Vorsicht?
Antwort: Schaltet ein Enhancement-Objekt in einen Debug-Modus, um zusätzliche Elemente anzulegen; nur für Support, Gefahr von Inkonsistenzen und korruptem Modell.
Quelle: Enhancement Guide (Action-Beispiel)
