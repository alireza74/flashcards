---
bereich: SAP TM > Technik
lektion: T032 Customizing-Tabellen technisch lesen
nummer: T032
stufe: 1
quellen: U20 Mandant 510 (DD02L, DD03L, DD08L, DD26S, TVDIR, VCLSTRUC, CUS_ACTOBJ, TSTCT, /SCMTMS/C_TORTY, /SCMTMS/C_TORT_T, /SCTM/STRATHD, /SCTM/STRATHDT, /SCTM/STRATM); ABAP-Schlüsselwortdokumentation "Delivery Class"
---

# Lernziel

Nach dieser Lektion kannst du zu einer TM-Customizing-Einstellung die Tabelle, ihre Texttabelle, den Pflegeview und die IMG-Aktivität technisch finden und lesen, und du erkennst an der Auslieferungsklasse, was für eine Tabelle vor dir liegt.

# Werkzeuge

| Transaktion | Text in U20 |
|---|---|
| `SPRO` | Customizing - Projekt ausführen |
| `SE11` | ABAP Dictionary Pflege |
| `SE16N` | Allgemeine Tabellenanzeige |
| `SM30` | Aufruf View-Pflege |
| `SM34` | Call View Cluster Maintenance |

Die Metadaten selbst stehen in Dictionary-Tabellen, die man wie jede andere Tabelle lesen kann:

| Tabelle | Text in U20 | liefert |
|---|---|---|
| `DD02L` | SAP Tables | Tabellenart, Auslieferungsklasse (`CONTFLAG`), Mandantenabhängigkeit (`CLIDEP`) |
| `DD03L` | Table Fields | Felder, Schlüsselkennzeichen, Datenelement |
| `DD08L` | relationship definitions | Fremdschlüssel; `FRKART = TEXT` kennzeichnet die Texttabelle |
| `DD26S` | Base tables ... for a view | Basistabellen eines Views |
| `TVDIR` | View Directory | Pflegedialog: Funktionsgruppe (`AREA`), ein- oder zweistufig (`TYPE`) |
| `VCLSTRUC` | View Cluster Object | Views eines View-Clusters mit Reihenfolge |
| `CUS_ACTOBJ` | Customizing Activity - Object Maintenance | IMG-Aktivität zum Pflegeobjekt, mit Transaktion |

# Auslieferungsklasse: was für eine Tabelle?

Die Auslieferungsklasse steuert, wie Tabelleninhalte bei Installation, Upgrade, Mandantenkopie und Transport behandelt werden; auch `SM30` beachtet sie (ABAP-Doku).

| Klasse | Bedeutung | TM-Beispiel in U20 |
|---|---|---|
| A | Anwendungstabelle für Stamm- und Bewegungsdaten, von Programmen geschrieben | `/SCMTMS/D_TORROT` (FO-Kopf) |
| C | Customizing-Tabelle, Daten pflegt nur der Kunde | `/SCMTMS/C_TORTY` (Frachtbelegarten) |
| E | Systemtabelle, in die Kunden eintragen dürfen; Kundennamensraum in `TRESC` (Programm `RDDKOR54`) | `/SCTM/STRATHD` (Process-Controller-Strategien) |

Daneben gibt es L (lokale Daten, leer ausgeliefert), S, W und die obsolete Klasse G. Bei einer Mandantenkopie werden die Daten mandantenabhängiger C- und E-Tabellen kopiert, mandantenunabhängige nicht.

:::important
TM-Namensmuster: `/SCMTMS/C_*` für Customizing, `/SCMTMS/D_*` für Belegdaten. Verlässlich ist aber erst `DD02L-CONTFLAG`.
:::

`/SCMTMS/C_OP_STR` (Optimizer Strategies) ist z. B. Klasse C, aber **mandantenunabhängig** (`CLIDEP` leer) - Einträge gelten dann in allen Mandanten.

# Beispiel 1: Frachtbelegarten

1. **Tabelle:** `/SCMTMS/C_TORTY`, Klasse C, mandantenabhängig. Schlüsselfeld der Art ist `TYPE`, die Kategorie steht in `CAT`.
2. **Texttabelle:** `DD08L` mit `CHECKTABLE = /SCMTMS/C_TORTY` und `FRKART = TEXT` liefert `/SCMTMS/C_TORT_T`. Schlüssel `MANDT`, `LANGU`, `TYPE`, Text im Feld `DESCR`.
3. **Pflegeview:** `DD26S` zeigt den View `/SCMTMS/V_TORTYC` mit genau diesen beiden Basistabellen.
4. **Pflegedialog:** `TVDIR` für `/SCMTMS/V_TORTYC`: Funktionsgruppe `/SCMTMS/TOR_CUST`, `TYPE 2` = zweistufige Pflege.
5. **IMG:** `CUS_ACTOBJ` verbindet die Aktivität `/SCMTMS/V_TORTYC` mit dem Objekt `/SCMTMS/V_TORTYC` (Typ V) und der Transaktion `SM30`.

:::pitfall
Auf `/SCMTMS/C_TORTY` gibt es mehrere Views (u. a. `/SCMTMS/V_TORTYT`, `/SCMTMS/V_TT_SH`). Nicht jeder ist ein Pflegeview: `/SCMTMS/V_TORTYT` steht nicht in `TVDIR`. Den Pflegeview erkennt man an `TVDIR` bzw. `CUS_ACTOBJ`.
:::

# Beispiel 2: Process-Controller-Strategien

Die Planungsstrategien aus P036 liegen in drei Tabellen (alle Klasse E, mandantenabhängig):

| Tabelle | Schlüssel | Inhalt |
|---|---|---|
| `/SCTM/STRATHD` | `MANDT`, `SERVICE`, `STRATEGY` | Strategiekopf |
| `/SCTM/STRATHDT` | dazu `LANGU` | Text `DESCR` (Texttabelle laut `DD08L`) |
| `/SCTM/STRATM` | `MANDT`, `STRATEGY`, `SEQUENCE`, `METHOD` | Methoden je Strategie mit Reihenfolge |

Gepflegt wird das im **View-Cluster** `/SCTM/VC_PC_STRATEGY` (`SM34`): `VCLSTRUC` zeigt Position 05 `/SCTM/V_VC_STRHD` (Vorgänger `/SCTM/V_PRC_SRV`) und Position 06 `/SCTM/V_VC_STRM` (Vorgänger `/SCTM/V_VC_STRHD`). Die Views gehören zur Funktionsgruppe `/SCTM/CTRL_CUST`, einstufige Pflege.

Was die Tabellen zeigen (U20 510):

| Strategie | Methoden (`SEQUENCE`) |
|---|---|
| `VSR_DEF` | 10 `VSR_PRE`, 20 `VSR_PRE_DG`, 30 `VSR_OPT`, 40 `VSR_POST`, 50 `VSR_DG_CHK` |
| `VSR_1STEP` | 10 `VSR_PRE`, 20 `VSR_OPT`, 30 `VSR_POST`, 40 `VSR_TSPS` |

Hier sieht man technisch, warum `VSR_1STEP` die Carrier Selection gleich mitmacht: Als letzte Methode steht `VSR_TSPS`. Und `/SCTM/STRATHDT` klärt die Namen aus P036: `VSS_DEF` "Scheduling (Optimizer Server)", `VSS_EMBED` "Scheduling (Embedded)", `ALC_DEF` Load Consolidation, `ALP_DEF` Automatic Load Planning.

# Vorgehen in Kurzform

1. Tabelle finden (über den Pflegeview aus `SPRO`/`SM30`, oder `DD02T` nach Text).
2. `DD02L`: Auslieferungsklasse und Mandantenabhängigkeit.
3. `DD03L`: Schlüssel und Felder - erst dann gezielt mit Feldliste lesen.
4. `DD08L` (`FRKART = TEXT`): Texttabelle.
5. `DD26S`, `TVDIR`, `VCLSTRUC`, `CUS_ACTOBJ`: wie und wo gepflegt wird.

# Quiz

:::quiz
Frage: Woran erkennt man technisch sicher, dass eine Tabelle eine Customizing-Tabelle ist?
- [ ] am Präfix `/SCMTMS/C_`
- [x] an der Auslieferungsklasse C in `DD02L-CONTFLAG`
- [ ] daran, dass sie eine Texttabelle hat
:::

:::quiz
Frage: Wie findet man die Texttabelle zu `/SCMTMS/C_TORTY`?
- [x] in `DD08L` mit `CHECKTABLE = /SCMTMS/C_TORTY` und `FRKART = TEXT`
- [ ] in `TVDIR`
- [ ] in `CUS_ACTOBJ`
:::

:::quiz
Frage: Was bedeutet `TYPE 2` in `TVDIR`?
- [ ] mandantenunabhängig
- [ ] View-Cluster
- [x] zweistufige Pflege
:::

# Quellen

- U20 Mandant 510: `DD02L`, `DD02T`, `DD03L`, `DD07T` (Domäne `VIM_MTYPE`), `DD08L`, `DD26S`, `TVDIR`, `VCLSTRUC`, `CUS_ACTOBJ`, `TSTCT`, `/SCTM/STRATHDT`, `/SCTM/STRATM`, gelesen am 10.12.2026.
- ABAP-Schlüsselwortdokumentation (Standard-ABAP), "Delivery Class" (ABENDDIC_DATABASE_TABLES_DELIVERY), gelesen am 10.12.2026.

## Karte
Frage: In welchen Dictionary-Tabellen stehen Tabellenkopf und Felder einer Tabelle?
Antwort: DD02L (Tabellenkopf, u. a. Auslieferungsklasse CONTFLAG, Mandantenabhängigkeit CLIDEP) und DD03L (Felder mit Schlüsselkennzeichen und Datenelement).
Quelle: U20 510 DD02L, DD03L

## Karte
Frage: Was bedeuten die Auslieferungsklassen A, C und E?
Antwort: A = Anwendungstabelle (Stamm-/Bewegungsdaten); C = Customizing-Tabelle, nur vom Kunden gepflegt; E = Systemtabelle, in die Kunden in ihrem Namensraum (TRESC) eintragen dürfen.
Quelle: ABAP-Doku "Delivery Class"

## Karte
Frage: Welche Auslieferungsklasse haben /SCMTMS/C_TORTY, /SCMTMS/D_TORROT und /SCTM/STRATHD in U20?
Antwort: C, A und E.
Quelle: U20 510 DD02L

## Karte
Frage: Was ist an /SCMTMS/C_OP_STR technisch besonders?
Antwort: Customizing-Tabelle (Klasse C), aber mandantenunabhängig (CLIDEP leer).
Quelle: U20 510 DD02L

## Karte
Frage: Wie findet man die Texttabelle zu einer Customizing-Tabelle?
Antwort: In DD08L die Zeile mit CHECKTABLE = Tabelle und FRKART = TEXT suchen.
Quelle: U20 510 DD08L

## Karte
Frage: Wie heißt die Texttabelle zu /SCMTMS/C_TORTY, und wie ist sie aufgebaut?
Antwort: /SCMTMS/C_TORT_T; Schlüssel MANDT, LANGU, TYPE; Text im Feld DESCR.
Quelle: U20 510 DD08L, DD03L

## Karte
Frage: Mit welchem View werden Frachtbelegarten gepflegt?
Antwort: /SCMTMS/V_TORTYC (Basistabellen /SCMTMS/C_TORTY und /SCMTMS/C_TORT_T), Funktionsgruppe /SCMTMS/TOR_CUST, zweistufig, IMG-Aktivität mit SM30.
Quelle: U20 510 DD26S, TVDIR, CUS_ACTOBJ

## Karte
Frage: Was steht in TVDIR, und was bedeutet TYPE 1 bzw. 2?
Antwort: Das Verzeichnis der Pflegeviews mit Funktionsgruppe (AREA); TYPE 1 = einstufige, 2 = zweistufige Pflege (Domäne VIM_MTYPE).
Quelle: U20 510 TVDIR, DD07T

## Karte
Frage: Welche Tabelle verbindet eine IMG-Aktivität mit ihrem Pflegeobjekt?
Antwort: CUS_ACTOBJ (Customizing Activity - Object Maintenance), mit Objekttyp und Transaktion.
Quelle: U20 510 CUS_ACTOBJ, DD02T

## Karte
Frage: In welchen Tabellen stehen Process-Controller-Strategien und ihre Methoden?
Antwort: /SCTM/STRATHD (Kopf, Schlüssel SERVICE, STRATEGY), /SCTM/STRATHDT (Texte), /SCTM/STRATM (Methoden mit SEQUENCE).
Quelle: U20 510 DD03L, DD08L

## Karte
Frage: In welchem View-Cluster pflegt man Process-Controller-Strategien?
Antwort: /SCTM/VC_PC_STRATEGY (SM34), mit den Views /SCTM/V_VC_STRHD (Position 05) und /SCTM/V_VC_STRM (Position 06).
Quelle: U20 510 VCLSTRUC

## Karte
Frage: Woran sieht man technisch, dass VSR_1STEP die Carrier Selection einschließt?
Antwort: In /SCTM/STRATM hat VSR_1STEP die Methoden VSR_PRE, VSR_OPT, VSR_POST und als letzte (40) VSR_TSPS.
Quelle: U20 510 /SCTM/STRATM

## Karte
Frage: Welche Methoden hat die Strategie VSR_DEF in U20?
Antwort: 10 VSR_PRE, 20 VSR_PRE_DG, 30 VSR_OPT, 40 VSR_POST, 50 VSR_DG_CHK.
Quelle: U20 510 /SCTM/STRATM
