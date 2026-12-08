---
bereich: SAP TM > Prozess
lektion: P018 Bedingungen (Conditions)
nummer: P018
stufe: 1
quellen: SAP Learning S48600 U4 L2 "Using Conditions and Incompatibilities"; SAP Learning S4TM2 U3 L3 "Conditions and Incompatibilities"; U20 Mandant 510 (/SCMTMS/C_CONDTY, /SCMTMS/C_CONDTT, /SCMTMS/D_CONDDE, Domäne /SCMTMS/CONDITION_ORIGIN, TSTCT)
---

# Lernziel

Nach dieser Lektion kannst du erklären, was eine Bedingung in TM ist, wie Bedingungsart, Datenzugriffsdefinition und Herkunft zusammenspielen und wie eine BRFplus-Entscheidungstabelle ausgewertet wird.

Bedingungen begegnen dir überall in TM: bei der Frachteinheitenbildung, bei Inkompatibilitäten (P019), bei der Ermittlung von Organisationseinheiten und in der Frachtkostenberechnung.

# Was ist eine Bedingung?

Eine **Bedingung** (Condition) ist eine logische Prüfung an einem Objekt, z. B. an einer Transportanforderung oder Frachteinheit: Ist ein Kriterium erfüllt oder nicht? Davon hängt ab, ob eine Aktion oder Entscheidung in der Planung ausgeführt wird.

- Bedingungen wirken als **Filter für automatische Entscheidungen**.
- Eine Bedingung bildet **Eingabewerte auf Ausgabewerte** ab.
- Beispiele: Produktart, Ressourcenart oder ausführende Organisation ermitteln.

TM-Bedingungen nutzen **BRFplus** (Business Rules Framework plus). BRFplus ist ein Werkzeug zum Definieren, Verwalten und Ausführen von Geschäftsregeln, mit Simulation, Tracing, Transport sowie XML-Export und -Import. Das verringert den Bedarf an Entwicklung und Customizing.

:::pitfall
TM-Bedingungen beruhen **nicht** auf der Konditionstechnik von SAP ERP. Es gibt keine Konditionstabellen, Zugriffsfolgen oder Schemata. SAP liefert vordefinierte Bedingungsarten aus; man pflegt Filter, um einen Wert zu ermitteln.
:::

# Wofür?

Anwendungen laut Kurs:

- Frachteinheiten filtern
- Frachteinheiten-Bildungsregel (FUB-Regel) ermitteln
- Inkompatibilitäten
- Verkaufsorganisation ermitteln
- Ratentabellen und Vereinbarungen mit Kalkulationsregeln

Bereiche, für die es Bedingungen gibt: Belegartfindung, Auftragsartfindung, Be- und Entladedauern, Inkompatibilitäten, Druck, Genehmigungen, Toleranzen und kundeneigene Regeln.

# Bedingungsart, Eingabe, Ausgabe

Die **Bedingungsart** legt fest, in welchem Bereich das System die Bedingung berücksichtigt. Sie definiert die möglichen **Eingabewerte** und die **Ausgabe**. SAP liefert mehrere Bedingungsarten aus.

- **Eingabewerte** legen **Datenzugriffsdefinitionen** fest: welche Daten es gibt und woher sie kommen. Quellen: Felder von Business-Objekten (direkter BO-Zugriff), benutzerspezifische Felder (Data Crawler) oder externe Ermittlungsklassen.
- **Ausgabewerte** bestimmt die Bedingungsart. Beispiel: die FUB-Regel ist das Ergebnis der FUB-Regel-Ermittlung.
- Jede Bedingungsart ist einem Business-Objekt (Struktur) und einem Knoten (Kopf oder Position) zugeordnet.
- Braucht man zusätzliche Felder oder eigene Bedingungsarten, legt man neue Datenzugriffsdefinitionen an und erweitert die Zuordnungen im Customizing.

# Herkunft der Bedingung

Beim Anlegen wählt man, wie die Eingabewerte ausgewertet werden:

| Herkunft | Was passiert |
|---|---|
| **Direkter BO-Zugriff** | Der Wert aus der Datenzugriffsdefinition wird direkt zurückgegeben, ohne Auswertung. |
| **BRFplus-Entscheidungstabelle** | Die Eingabe wird in einer Tabelle ausgewertet, die man in der Bedingungsoberfläche pflegt. Am häufigsten genutzt. |
| **BRFplus-Ausdruck** | Ein logischer Ausdruck. |

```diagram
Eingabewerte : aus Datenzugriffsdefinition
> Herkunft
Auswertung : direkt, Entscheidungstabelle oder Ausdruck
> Ergebnis
Ausgabewerte : z. B. FUB-Regel, Org-Einheit
```

# Die Entscheidungstabelle

Das System arbeitet die Entscheidungstabelle **von oben nach unten** ab. In der **ersten** Zeile, deren Eingabewerte zu den aktuellen passen, übernimmt es die Ausgabewerte und verarbeitet sie im aufrufenden Bereich.

Beispiel aus dem Kurs: Bedingungsart `/SCMTMS/TOR_ORGUNIT`. Das System erzeugt die Tabelle aus den Standard-Datenzugriffsdefinitionen; der Anwender trägt Werte ein, um aus der Quelllokation im Frachtauftrag die Organisationseinheit zu ermitteln.

:::important
Reihenfolge zählt: Steht eine allgemeine Zeile vor einer speziellen, greift die allgemeine. Die erste passende Zeile gewinnt.
:::

# So sieht es in U20 aus

Die Bedingungsarten stehen in `/SCMTMS/C_CONDTY` (Texte in `/SCMTMS/C_CONDTT`). Felder: `ENTRY_BO_KEY` und `ENTRY_BO_NODE` (Business-Objekt und Knoten), `STRUCTURE_OUT` (Strukturname des Ergebnisses), `FDT_MULTIRESULT` "Bedingungsergebnis von BRFplus ist eine Struktur", `IS_SINGLETON` "Mehrere Bedingungen für Bedingungsart zulässig?". Die Verknüpfung zur Datenzugriffsdefinition steht in `/SCMTMS/C_CN_DAL`.

| Bedingungsart | Text in U20 | Ergebnisstruktur |
|---|---|---|
| `/SCMTMS/TOR_ORGUNIT` | TA-Organisationseinheit ermitteln | `/SCMTMS/S_TOR_ORGUNITS` |
| `/SCMTMS/FUBR` | Frachteinheitsbildungsregel ermitteln | `/SCMTMS/FUBR_ID` |

Die Bedingungen selbst stehen in `/SCMTMS/D_CONDDE`. Feld `CONDITION_ORIGIN` (Domäne `/SCMTMS/CONDITION_ORIGIN`): `B` Direkter Business-Objekt-Zugriff, `E` BRFplus-Ausdruck, `F` BRFplus-Entscheidungstabelle.

| Bedingung | Bedingungsart | Herkunft |
|---|---|---|
| `DET_FUBR` "Ermittlung FUBR" | `/SCMTMS/FUBR` | `F` |
| `PEO-ERMITTLUNG_01` | `/SCMTMS/TOR_ORGUNIT` | `F` |
| `CON_VBED` "Prüfung Versandbedingung" | `/SCMTMS/INC_FU` | `B` |

# Im System

In U20 (Mandant 510), nur ansehen:

- `/SCMTMS/WD69W` "Bedingungen": Arbeitsvorrat.
- `/SCMTMS/WD69C` "Bedingung anzeigen": `DET_FUBR` öffnen, Entscheidungstabelle ansehen.
- `/SCMTMS/C_COND` "Customizing: Bedingungen".
- `SE16`: `/SCMTMS/D_CONDDE`, Felder `CONDITION_ID`, `CONDITION_TYPE`, `CONDITION_ORIGIN`.

# Quiz

:::quiz
Frage: Worauf beruhen TM-Bedingungen?
- [ ] auf der Konditionstechnik von SAP ERP
- [x] auf BRFplus
- [ ] auf Zugriffsfolgen und Konditionstabellen
:::

:::quiz
Frage: Welche Herkunft einer Bedingung gibt den Wert **ohne Auswertung** zurück?
- [x] direkter BO-Zugriff
- [ ] BRFplus-Entscheidungstabelle
- [ ] BRFplus-Ausdruck
:::

:::quiz
Frage: Mehrere Zeilen einer Entscheidungstabelle passen. Welche gilt?
- [ ] die letzte
- [x] die erste von oben
- [ ] alle zusammen
:::

:::quiz
Frage: Was legt die **Bedingungsart** fest?
- [ ] nur den Namen der Bedingung
- [x] den Bereich sowie mögliche Eingabe- und Ausgabewerte
- [ ] die Reihenfolge der Tabellenzeilen
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Wir kommen aus SD und kennen Konditionstabellen und Zugriffsfolgen. Wie steuern wir in TM, welche Frachteinheiten-Bildungsregel je Werk gezogen wird?"
:::

:::solution Musterantwort
1. **Anderes Konzept:** TM nutzt keine ERP-Konditionstechnik, sondern **Bedingungen** auf Basis von BRFplus. Keine Konditionstabellen oder Zugriffsfolgen.
2. **Bedingungsart:** die ausgelieferte Bedingungsart für die FUB-Regel-Ermittlung (in U20 `/SCMTMS/FUBR`). Sie bestimmt Eingabe und Ausgabe; das Ergebnis ist die FUB-Regel.
3. **Eingabe:** über Datenzugriffsdefinitionen, z. B. ein Feld des Business-Objekts. Fehlt ein Feld, eine neue Datenzugriffsdefinition anlegen und die Zuordnung im Customizing erweitern.
4. **Auswertung:** Herkunft **BRFplus-Entscheidungstabelle**, je Zeile ein Eingabewert und die passende FUB-Regel. Das System nimmt die erste passende Zeile von oben, deshalb spezielle Zeilen vor allgemeine setzen.
:::

# Quellen

- [SAP Learning S48600 U4 L2: Using Conditions and Incompatibilities](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/using-conditions-and-incompatibilities_cdf2063c-0fde-4b65-a8d8-9285c1a94b8a), gesehen am 03.12.2026
- [SAP Learning S4TM2 U3 L3: Conditions and Incompatibilities](https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/conditions-and-incompatibilities), gesehen am 03.12.2026
- U20 Mandant 510, gesehen am 03.12.2026: Tabellen `/SCMTMS/C_CONDTY`, `/SCMTMS/C_CONDTT`, `/SCMTMS/D_CONDDE`; Domäne `/SCMTMS/CONDITION_ORIGIN` (`DD07T`); Feldtexte `DD03M`; Tabellentexte `DD02T`; Transaktionstexte `TSTCT`.

## Karte
Frage: Was ist eine **Bedingung** (Condition) in TM?
Antwort: Eine logische Prüfung an einem Objekt (z. B. Transportanforderung, Frachteinheit), ob Kriterien erfüllt sind; sie bildet Eingabewerte auf Ausgabewerte ab und dient als Filter für automatische Entscheidungen.
Quelle: SAP Learning S48600 U4 L2; S4TM2 U3 L3

## Karte
Frage: Worin unterscheiden sich TM-Bedingungen von der ERP-Konditionstechnik?
Antwort: Sie beruhen auf BRFplus, nicht auf der Konditionstechnik; es gibt keine Konditionstabellen, Zugriffsfolgen oder Schemata, sondern vordefinierte Bedingungsarten.
Quelle: SAP Learning S48600 U4 L2

## Karte
Frage: Nenne 5 Anwendungen von Bedingungen in TM.
Antwort:
- Frachteinheiten filtern
- FUB-Regel ermitteln
- Inkompatibilitäten
- Verkaufsorganisation ermitteln
- Ratentabellen und Vereinbarungen mit Kalkulationsregeln
Quelle: SAP Learning S48600 U4 L2

## Karte
Frage: Was legt die **Bedingungsart** fest?
Antwort: Den Bereich, in dem das System die Bedingung berücksichtigt, und die möglichen Eingabe- und Ausgabewerte.
Quelle: SAP Learning S48600 U4 L2; S4TM2 U3 L3

## Karte
Frage: Was bestimmt eine **Datenzugriffsdefinition**?
Antwort: Die Eingabewerte einer Bedingung: welche Daten es gibt und woher sie beim Auswerten geholt werden.
Quelle: SAP Learning S48600 U4 L2

## Karte
Frage: Aus welchen 3 Quellen können Eingabewerte einer Bedingung stammen?
Antwort:
- Felder von Business-Objekten (direkter BO-Zugriff)
- benutzerspezifische Felder (Data Crawler)
- externe Ermittlungsklassen
Quelle: SAP Learning S4TM2 U3 L3

## Karte
Frage: Welche 3 Arten der **Herkunft** einer Bedingung gibt es?
Antwort:
- direkter BO-Zugriff (Wert direkt, keine Auswertung)
- BRFplus-Entscheidungstabelle (am häufigsten)
- BRFplus-Ausdruck (logischer Ausdruck)
Quelle: SAP Learning S4TM2 U3 L3

## Karte
Frage: Wie wertet das System eine BRFplus-Entscheidungstabelle aus?
Antwort: Von oben nach unten; in der ersten Zeile, deren Eingabewerte passen, übernimmt es die Ausgabewerte und verarbeitet sie im aufrufenden Bereich.
Quelle: SAP Learning S48600 U4 L2; S4TM2 U3 L3

## Karte
Frage: Was tut man, wenn eine Bedingungsart ein zusätzliches Feld braucht?
Antwort: Eine neue Datenzugriffsdefinition anlegen und die Zuordnungen im Customizing erweitern.
Quelle: SAP Learning S4TM2 U3 L3

## Karte
Frage: Welche Werte hat in U20 das Feld `CONDITION_ORIGIN` einer Bedingung?
Antwort:
- `B` Direkter Business-Objekt-Zugriff
- `E` BRFplus-Ausdruck
- `F` BRFplus-Entscheidungstabelle
Quelle: U20 Mandant 510, Domäne `/SCMTMS/CONDITION_ORIGIN`

## Karte
Frage: In welchen U20-Tabellen stehen Bedingungsarten und Bedingungen?
Antwort:
- Bedingungsarten: `/SCMTMS/C_CONDTY` (Texte `/SCMTMS/C_CONDTT`)
- Bedingungen: `/SCMTMS/D_CONDDE`
Quelle: U20 Mandant 510, `DD02T`

## Karte
Frage: Welche Bedingungsart ermittelt in U20 die Frachteinheiten-Bildungsregel?
Antwort: `/SCMTMS/FUBR` "Frachteinheitsbildungsregel ermitteln", Ergebnisstruktur `/SCMTMS/FUBR_ID`.
Quelle: U20 Mandant 510, `/SCMTMS/C_CONDTY`, `/SCMTMS/C_CONDTT`

## Karte
Frage: Mit welchen Transaktionen pflegt man in U20 Bedingungen?
Antwort: `/SCMTMS/WD69A`/`B`/`C` anlegen, bearbeiten, anzeigen; `/SCMTMS/WD69W` Arbeitsvorrat.
Quelle: U20 Mandant 510, `TSTCT`
