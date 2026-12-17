---
bereich: SAP TM > Technik
lektion: T061 BRFplus in TM
nummer: T061
stufe: 2
quellen: SAP-Hilfe NetWeaver 7.5 BRFplus "Typical Workflow", "Function"; SAP-Hilfe S/4HANA 2025 FPS02 "Condition", "Definition of Conditions"; Enhancement Guide TM 9.x Kap. 4.3.6-4.3.7, 7.4.1; Kurse S48600 U4 L2, S4TM2 U3 L3; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kennst du die Grundbausteine von BRFplus (Application, Function, Context, Result, Expression) und weißt, wie TM seine Conditions darauf abbildet.

# Was ist BRFplus?

BRFplus (Business Rule Framework plus) ist ein Werkzeug, um Geschäftsregeln zu definieren, zu verwalten und auszuführen. Es kann Regeln simulieren, protokollieren (Trace), transportieren und als XML exportieren und importieren.

In TM ist BRF+ das technische Framework hinter den **Conditions**. Transaktion: `BRF+`.

Der alte Name ist **FDT** (Formula and Derivation Tool). Darum heißen viele TM-Felder und Methoden noch `FDT_...` oder `..._BY_FDT`.

# Die Bausteine

| Baustein | Rolle |
|---|---|
| Application | übergeordnetes Objekt, sammelt alle Objekte einer Geschäftslogik |
| Function | Regel-Schnittstelle: Bindeglied zwischen Anwendungscode und BRFplus |
| Context | Importparameter der Function (Datenobjekte) |
| Result | Datenobjekt mit dem Ergebnis |
| Top Expression | Einstieg der Berechnung, z. B. eine Entscheidungstabelle |
| Ruleset | Regelmenge, die eine Function im Event Mode ausführt |

Die Function importiert den Context vom Aufrufer, gibt ihn an die Top Expression (oder Rulesets) und liefert das Result zurück. Der Context legt auch fest, auf welche Objekte die Expressions zugreifen dürfen.

# Typischer Ablauf in BRFplus

```diagram
Application anlegen
Function anlegen : Context, Result, Top Expression
Objekte aktivieren
Function simulieren
In die eigene Anwendung einbinden
```

Eine Function läuft in einem von drei Modi:
- **Functional Mode**: startet mit der Top Expression.
- **Event Mode**: führt Rulesets nach Priorität und Position aus.
- **Functional and Event Mode**: erst Top Expression, dann Rulesets.

Weitere Funktionen der Function: Code-Generierung (schneller als Interpretation), Simulation, Trace, Code Templates zum Aufruf aus ABAP, generierter RFC-Baustein oder Web Service.

# Wie TM das nutzt

Eine TM-Condition ist in BRF+ eine **Function** in einer BRF+-Application (Repository, "Show: My Applications"). In U20 hat jede Condition ihre **eigene Application**, und Application und Function tragen den Namen der Condition (z. B. `DET_FUBR`). Darin liegen auch die Datenobjekte der Inputs und des Ergebnisses.

| Origin der Condition | Was TM in BRFplus anlegt |
|---|---|
| BRFplus Decision Table | automatisch eine Entscheidungstabelle aus den Standard-DADs |
| BRFplus Expression | automatisch Function und Signatur; Werte definiert man mit Expressions in BRFplus |

Die Entscheidungstabelle wird von oben nach unten gelesen; die erste passende Zeile liefert den Output an den aufrufenden Bereich.

Die Input-Werte kommen aus BO-Feldern (auch eigenen Feldern), aus Determination Classes oder aus dem Data Crawler.

Einsatzbereiche laut SAP-Hilfe u. a.: Freight Units filtern, FUB-Regel ermitteln, Inkompatibilitäten, Verkaufsorganisation, Tariftabellen und Vereinbarungen, Change Controller, Transportmittel und Equipmentart, Packstückarten.

# Spuren in TM-Tabellen und Klassen

- `/SCMTMS/D_CONDDE`: je Condition die BRFplus-GUIDs `FDT_APPL_GUID`, `FDT_FUNC_GUID`, `FDT_EXPR_GUID` (die Namen stehen für Application, Function, Expression).
- `/SCMTMS/C_CONDTY-FDT_MULTIRESULT`: "Bedingungsergebnis von BRFplus ist eine Struktur".
- `/SCMTMS/CL_COND_OL`: kapselt den komplexeren BRF+-Aufruf (T060).
- PPF-Agent-Klassen (Oberklasse `/BOFU/CL_PPF_SERV_FOR_BO`): Methodenpaare `..._BY_ABAP` und `..._BY_FDT` - Logik in ABAP oder in BRF+ (T062).

:::important
Man pflegt TM-Conditions in der TM-Oberfläche. BRF+ ist das Werkzeug darunter - für Prüfung, Aktivierung und Simulation kann man es aber auch direkt öffnen.
:::

# Quiz

:::quiz
Frage: Welches BRFplus-Objekt ist die Schnittstelle zwischen Anwendungscode und Regeln?
- [ ] Application
- [x] Function
- [ ] Ruleset
:::

:::quiz
Frage: Wofür steht FDT in Feldnamen wie `FDT_APPL_GUID`?
- [x] Formula and Derivation Tool, alter Name von BRF+
- [ ] Freight Document Type
- [ ] Flexible Determination Table
:::

:::quiz
Frage: Was legt TM automatisch an, wenn eine Condition den Origin "BRFplus Expression" hat?
- [ ] Eine Entscheidungstabelle aus den Standard-DADs
- [x] Eine Function mit Signatur in BRFplus
- [ ] Einen neuen Condition Type
:::

# Quellen

- SAP-Hilfe NetWeaver 7.5 SPS29, BRFplus: "Typical Workflow", "Function".
- SAP-Hilfe S/4HANA 2025 FPS02: "Condition", "Definition of Conditions".
- Enhancement Guide TM 9.x, Kap. 4.3.6, 4.3.7, 7.4.1.
- Kurse S48600 Unit 4 Lesson 2, S4TM2 Unit 3 Lesson 3.
- U20 Mandant 510: `/SCMTMS/D_CONDDE`, `/SCMTMS/C_CONDTY` (gesehen in früheren Sitzungen).

## Karte
Frage: Was ist BRFplus?
Antwort: Business Rule Framework plus: Werkzeug zum Definieren, Verwalten und Ausführen von Geschäftsregeln.
Erklärung: Unterstützt Simulation, Tracing, Transport, XML-Export und -Import.
Quelle: Kurs S48600 U4 L2

## Karte
Frage: Welche Rolle hat BRF+ für die Conditions in SAP TM?
Antwort: BRF+ ist das technische Framework, mit dem TM die Conditions behandelt.
Quelle: Enhancement Guide 4.3.6

## Karte
Frage: Wofür steht FDT, und warum taucht es in TM auf?
Antwort: Formula and Derivation Tool - der alte Name von BRF+; daher Felder wie `FDT_APPL_GUID` und Methoden `..._BY_FDT`.
Quelle: Enhancement Guide 7.4.1

## Karte
Frage: Was ist eine Application in BRFplus?
Antwort: Das übergeordnete Objekt, das alle Objekte einer Geschäftslogik sammelt.
Quelle: SAP-Hilfe NW 7.5 "Typical Workflow"

## Karte
Frage: Was ist eine Function in BRFplus?
Antwort: Die Regel-Schnittstelle: Bindeglied zwischen Anwendungscode und BRFplus, mit Context und Result.
Quelle: SAP-Hilfe NW 7.5 "Function"

## Karte
Frage: Worin unterscheiden sich Context und Result einer BRFplus-Function?
Antwort:
- Context: Datenobjekte als Importparameter vom Aufrufer
- Result: Datenobjekt mit dem berechneten Ergebnis
Erklärung: Der Context legt auch fest, auf welche Objekte die Expressions zugreifen können.
Quelle: SAP-Hilfe NW 7.5 "Function"

## Karte
Frage: Welche 5 Schritte hat der typische BRFplus-Ablauf?
Antwort:
1. Application anlegen
2. Function anlegen (Context, Result, Top Expression)
3. Objekte aktivieren
4. Function simulieren
5. Function in die eigene Anwendung einbinden
Quelle: SAP-Hilfe NW 7.5 "Typical Workflow"

## Karte
Frage: Welche 3 Modi kann eine BRFplus-Function haben?
Antwort:
- Functional Mode: startet mit der Top Expression
- Event Mode: führt zugeordnete Rulesets aus
- Functional and Event Mode: erst Top Expression, dann Rulesets
Quelle: SAP-Hilfe NW 7.5 "Function"

## Karte
Frage: Als welches BRFplus-Objekt liegt eine TM-Condition in BRF+?
Antwort: Als **Function** in einer BRF+-Application.
Quelle: Enhancement Guide 4.3.6

## Karte
Frage: Was legt TM in BRFplus an, wenn eine Condition den Origin "BRFplus Decision Table" hat?
Antwort: Automatisch eine Entscheidungstabelle auf Basis der Standard-DADs des Condition Types.
Quelle: SAP-Hilfe "Definition of Conditions"

## Karte
Frage: Was legt TM in BRFplus an, wenn eine Condition den Origin "BRFplus Expression" hat?
Antwort: Automatisch eine Function mit Signatur; die Werte definiert man dann mit Expressions in BRFplus.
Quelle: SAP-Hilfe "Definition of Conditions"

## Karte
Frage: Woher kommen die Input-Werte einer TM-Condition (3 Quellen)?
Antwort:
- BO-Felder, auch benutzereigene Felder
- externe Determination Classes
- Data Crawler
Quelle: SAP-Hilfe "Condition"

## Karte
Frage: Welche 3 BRFplus-GUIDs speichert `/SCMTMS/D_CONDDE` je Condition?
Antwort: `FDT_APPL_GUID`, `FDT_FUNC_GUID`, `FDT_EXPR_GUID`
Erklärung: Die Namen stehen für Application, Function und Expression in BRFplus.
Quelle: U20 Mandant 510 `/SCMTMS/D_CONDDE`

## Karte
Frage: Was bedeutet das Feld `FDT_MULTIRESULT` in `/SCMTMS/C_CONDTY`?
Antwort: Das Bedingungsergebnis von BRFplus ist eine Struktur.
Quelle: U20 Mandant 510 `/SCMTMS/C_CONDTY`

## Karte
Frage: Wie heißt die BRFplus-Application einer TM-Condition, z. B. `DET_FUBR`?
Antwort: Wie die Condition: `DET_FUBR`. Jede Condition hat ihre eigene Application.
Erklärung: Die Function darin heißt ebenfalls `DET_FUBR`; dazu kommen Datenobjekte für Inputs und Ergebnis (z. B. `/SCMTMS/FUBR_ID`). Gefunden über `FDT_APPL_GUID` in `/SCMTMS/D_CONDDE` und Tabelle `FDT_ADMN_0000`.
Quelle: U20 Mandant 510 gesehen (11.12.2026)
