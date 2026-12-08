---
bereich: SAP TM > Technik
lektion: T003 Werkzeuge: ADT, SE80, BOBX, BOBT
nummer: T003
stufe: 1
quellen: SAP TM 9.x Enhancement Guide (2017) Kap. 3.1.3, 3.3; U20 Mandant 510 (Tabellen TSTC, TSTCT, TSTCP)
---

# Lernziel

Nach dieser Lektion weißt du, mit welchem Werkzeug du in TM was ansiehst: BO-Modell, BO-Daten, ABAP-Quelltext und Erweiterungen.

# Überblick

| Werkzeug | Transaktion in U20 | Wofür |
|---|---|---|
| BOPF-Modell anzeigen | `BOBX` (auch `BOBF`, `/BOBF/CONF_UI`) | Knoten, Assoziationen, Aktionen, Determinationen, Validierungen, Queries eines BOs |
| BOPF-Testoberfläche | `BOBT` (auch `/BOBF/TEST_UI`) | echte Daten eines BOs lesen, ändern, Aktionen ausführen |
| BOPF Enhancement Workbench | `/BOBF/CUST_UI` | eigene Erweiterungen an SAP-BOs anlegen |
| Klassen, Tabellen, Pakete | `SE80`, `SE24`, `SE11` oder ADT in Eclipse | Quelltext und DDIC |

:::important
`BOBX`, `BOBF` und `/BOBF/CONF_UI` starten in U20 **dasselbe Programm** `/BOBF/CONF_UI`. `BOBT` und `/BOBF/TEST_UI` starten beide `/BOBF/TEST_UI`.
:::

# BOBX: das BO-Modell lesen

Der Enhancement Guide nennt das Werkzeug **BOPF Modeling Tool**, Start über `/BOBF/CONF_UI`. Es zeigt die Liste der BOs; per Doppelklick geht es in den **Business Object Detail Browser**:

- **Knotenstruktur**: die Hierarchie der Knoten, zu jedem Knoten das Datenmodell (Strukturen, Tabellentyp, Datenbanktabelle).
- **Knotenelemente**: je Knoten Assoziationen, Aktionen, Determinationen, Validierungen, Queries.
- Zu jeder Aktion, Determination usw. die **implementierende Klasse** - der Einstieg ins Coding.

```diagram
BOBX : Liste der BOs
> Doppelklick auf /SCMTMS/TOR
Detail Browser : Knotenstruktur | Knotenelemente
> Aktion, Determination o. ä. öffnen
Implementierende Klasse : Absprung in den Quelltext
```

# BOBT: mit echten Daten testen

`BOBT` ("Business Object Builder - Test") öffnet ein BO mit echten Daten. Man sucht Instanzen über Queries oder Schlüssel, liest Knoten, folgt Assoziationen und kann Aktionen ausführen. Mehr dazu in T007.

:::pitfall
`BOBT` arbeitet auf **echten Daten**. Änderungen und Aktionen, die man dort speichert, wirken wie in der Anwendung. Im Zweifel nur lesen.
:::

# ADT und SE80

Für den ABAP-Quelltext (Klassen, Interfaces wie `/SCMTMS/IF_TOR_C`, Tabellen wie `/SCMTMS/D_TORROT`) nutzt man ADT in Eclipse oder die klassischen Transaktionen `SE80` (Object Navigator), `SE24` (Class Builder) und `SE11` (ABAP Dictionary).

# Im System

In U20 (Mandant 510):

- `BOBX`: `/SCMTMS/TOR` öffnen, Knoten `ROOT` anklicken und die Datenbanktabelle ablesen (`/SCMTMS/D_TORROT`).
- Unter **Knotenelemente** > `ROOT` > Aktionen eine Aktion öffnen und die implementierende Klasse ansehen.
- `BOBT`: `/SCMTMS/TOR` öffnen und eine Freight Order über ihre Nummer suchen.

# Quiz

:::quiz
Frage: Welches Programm startet die Transaktion `BOBX` in U20?
- [ ] `/BOBF/TEST_UI`
- [x] `/BOBF/CONF_UI`
- [ ] `/BOBF/CUST_UI`
:::

:::quiz
Frage: Womit liest und ändert man **echte Daten** eines BOs, ohne eigenes Programm?
- [ ] `BOBX`
- [x] `BOBT`
- [ ] `SE11`
:::

:::quiz
Frage: Wofür ist `/BOBF/CUST_UI` da?
- [ ] BO-Daten testen
- [x] Erweiterungen an SAP-BOs anlegen (BOPF Enhancement Workbench)
- [ ] Customizing für TM
:::

# Quellen

- SAP TM 9.x Enhancement Guide (2017), Kap. 3.1.3 "BOPF Modeling Tool" und Kap. 3.3 "BOPF Enhancement Workbench".
- U20 Mandant 510, gesehen am 03.12.2026: Transaktionstexte (`TSTCT`), aufgerufene Programme (`TSTC`), Parameter von `/BOBF/CUST_UI` (`TSTCP`).

## Karte
Frage: Mit welchen Transaktionen zeigt man in U20 das **BOPF-Modell** eines BOs an?
Antwort: `BOBX`, `BOBF` oder `/BOBF/CONF_UI` - alle starten das Programm `/BOBF/CONF_UI`.
Quelle: U20 Mandant 510, Tabelle `TSTC`

## Karte
Frage: Mit welchen Transaktionen **testet** man ein BOPF-BO mit echten Daten?
Antwort: `BOBT` oder `/BOBF/TEST_UI` - beide starten das Programm `/BOBF/TEST_UI`.
Quelle: U20 Mandant 510, Tabelle `TSTC`

## Karte
Frage: Mit welcher Transaktion startet man die **BOPF Enhancement Workbench**?
Antwort: `/BOBF/CUST_UI`
Quelle: U20 Mandant 510, Tabelle `TSTCT`

## Karte
Frage: Was zeigt der **Business Object Detail Browser** in `BOBX`?
Antwort: Die Knotenstruktur mit Datenmodell je Knoten und die Knotenelemente (Assoziationen, Aktionen, Determinationen, Validierungen, Queries) mit ihren implementierenden Klassen.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.3

## Karte
Frage: Wie findet man in `BOBX` die Stelle im Coding, an der eine Funktion umgesetzt ist?
Antwort: Über die Knotenelemente: Aktion, Determination oder Validierung öffnen - dort steht die implementierende Klasse.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.3

## Karte
Frage: Worauf muss man in `BOBT` achten?
Antwort: Es arbeitet auf echten Daten - gespeicherte Änderungen und Aktionen wirken wie in der Anwendung.
Quelle: U20 Mandant 510, Programm `/BOBF/TEST_UI`

## Karte
Frage: Welche klassischen Transaktionen braucht man neben ADT für Quelltext und DDIC?
Antwort: `SE80` (Object Navigator), `SE24` (Class Builder), `SE11` (ABAP Dictionary).
Quelle: U20 Mandant 510, Tabelle `TSTCT`
