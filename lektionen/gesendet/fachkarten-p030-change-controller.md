---
bereich: SAP TM > Prozess
lektion: P030 Change Controller: Strategien, Toleranzen, Einstellungen
nummer: P030
stufe: 2
quellen: SAP Learning S4TM2 U3 L7 "Understanding Change Controller"; SAP-Hilfe S/4HANA 2025 FPS02 "Change Controller", "Settings for the Change Controller", "Objects Delivered by SAP for the Change Controller"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du erklären, wozu der Change Controller dient, auf welche Änderungen er reagiert, wie man Strategie und Toleranzen an der Belegart einstellt und was die wichtigsten SAP-Strategien tun.

# Process Controller

Der **Process Controller** ist ein Framework, mit dem man eigene Abläufe definiert:

- **Strategie**: ein kompletter Prozess. Über den zugeordneten **Service** legt man fest, in welchem Bereich sie gilt.
- **Methode**: ein einzelner Prozessschritt einer Strategie.

SAP liefert Standardstrategien. Strategien gibt es in TM für Freight-Unit-Bildung, Carrier Selection, VSR-Optimierung, manuelle Planung, den **Change Controller** und kundeneigene Funktionen.

# Wozu der Change Controller?

Ändert sich eine Transportanforderung, für die es schon Folgebelege gibt, hilft der Change Controller, darauf zu reagieren.

Beispiel aus dem Kurs: Die Menge eines schon geplanten Kundenauftrags steigt. Das System prüft die Kapazität der Ressource, nimmt bei Überlast Freight Units aus der Planung und informiert einen Disponenten per Alert.

Er läuft **automatisch**, sobald die im Customizing definierte Situation eintritt: Hängt eine Strategie an einer Freight-Unit-Art, läuft sie bei jeder Änderung einer Freight Unit dieser Art.

| Geprüfte Belege | Änderungen (nicht abschließend) |
|---|---|
| Freight Unit, Frachtauftrag, Frachtbuchung, Transportation Unit, Service Order | Menge, Termine, Quell-/Zwischen-/Zielorte, Transport-Service-Level, gemeldete Ausführungsinformation, zusätzliche oder gelöschte Freight Units bzw. Lokationen |

Mögliche Reaktionen: Freight Units aus dem Transportplan nehmen, Folgebelege wie Frachtaufträge ungültig machen, Tendering stoppen oder stoppen und neu starten, Alerts. **Eigene Aktionen** sind möglich, auch Reaktionen auf eigene Felder. Die Ermittlung der Änderungen erweitert man mit dem BAdI **Determination of Changes for Change Controller** (Customizing: BAdIs for TM > Basic Functions > Change Controller).

# Einstellungen an der Belegart

Die Einstellungen liegen im Customizing der **Belegart**: Freight-Unit-Art (Planning > Freight Unit > Define Freight Unit Types), Frachtauftrags-, Frachtbuchungs-, Transportation-Unit- und Service-Order-Art (Freight Order Management > ... > Define ... Types).

| Einstellung | Wirkung |
|---|---|
| Default-Änderungsstrategie | gilt, wenn keine Bedingung gepflegt ist oder sie nichts findet |
| Strategiefindungsbedingung | findet die Strategie zur Laufzeit |
| Mengentoleranz-Bedingung | ohne sie gilt **jede** Mengenänderung als relevant |
| Termintoleranz-Bedingung | ohne sie gilt **jede** Terminänderung als kritisch |

Innerhalb der Toleranz wechselt das Kennzeichen, das die Change-Controller-Bedingung derselben Belegart auswertet: bei Mengen von "relevant" auf "nicht relevant", bei Terminen von "kritisch" auf "unkritisch" oder "keine Änderung".

Bedingungsarten: `/SCMTMS/CC_TOR_STRAT` (Strategie), `/SCMTMS/CC_TOR_STR_M` (mehrere unabhängige Strategien, ohne Reihenfolge), `/SCMTMS/CC_QUAN_TOL`, `/SCMTMS/CC_DATE_TOL`.

In U20 liegen die Felder in `/SCMTMS/C_TORTY` (`DEF_CHACO_STRAT`, `CHACO_CONDITION`, `TOL_QUAN_CONDIT`, `TOL_DATE_CONDIT`). Im Mandanten 510 haben z. B. die Freight-Unit-Arten 0001 und A001 sowie die Frachtauftragsart 1000 die Default-Strategie `NO_ACTION`, ohne Bedingung.

# Strategien von SAP

| Strategie | Reaktion |
|---|---|
| `DEF_CHACO` | Ort geändert: aus dem Plan; Termin: Neuterminierung, bei Konflikt Frachtaufträge für die Ausführung gesperrt; Menge: Kapazitätsprüfung, bei Überlast Frachtaufträge für die Ausführung gesperrt |
| `NO_ACTION` | keine Folgeaktion |
| `REM_CANC` | aus dem Plan; Folgebelege storniert oder gelöscht, wenn sie keinen anderen Vorgänger haben |
| `STOP_TEND` / `START_TEND` | Tendering stoppen / stoppen und neu starten |
| `CANCEL_FOR` | Tendering stoppen, Frachtaufträge stornieren |

Neben Änderungsstrategien (Service `TOR_CHACO`) gibt es Strategien beim **Anlegen** (`TOR_CREATE`, z. B. `CARR_SEL`, `TEND_START`), beim **Sichern** (`TOR_SAVE`, z. B. `CALC_CHARG`, `TOR_CANCEL`) und beim **Löschen** (`TOR_DELETE`, `CANCEL_CAP`). An der Belegart: `SAVE_STRAT`, `CREATE_STRAT`, `DEL_CHACO_STRAT`.

:::important
`TOR_CHACO`, `TOR_CREATE` und `TOR_SAVE` laufen **asynchron** in eigenem Task, `TOR_CHACOS`, `TOR_CREA_S`, `TOR_SAVE_S` **synchron**. Sollen Determinationen und Validierungen ausgelöst werden: asynchron; sonst synchron für bessere Performance. Die SAP-Strategien gibt es nur für die asynchronen Servicetypen.
:::

Die SAP-Strategien sind Vorlagen und **entfixieren** die Belege immer, damit sie ändern können. Wer das nicht will, baut eine eigene Strategie ohne die Methoden `UNFIX_TORC`, `UNFIX_TORS`, `UNFIX_TORU`.

Kann eine Strategie wegen einer **Sperre** nicht laufen, verarbeitet das Programm `/SCMTMS/PROCESS_TRIGGER_BGD` sie erneut (U20: "Hintergrundjob zum periodischen Bearbeiten von Triggern").

# Quiz

:::quiz
Frage: Welche Strategie gilt, wenn an der Belegart eine Strategiefindungsbedingung gepflegt ist, diese aber nichts findet?
- [x] die Default-Änderungsstrategie
- [ ] keine
- [ ] NO_ACTION, fest vom System
:::

:::quiz
Frage: Wie bewertet der Change Controller eine Mengenänderung, wenn keine Mengentoleranz-Bedingung gepflegt ist?
- [x] immer als relevant
- [ ] immer als nicht relevant
- [ ] als kritisch nur über 10 %
:::

:::quiz
Frage: Wann wählt man einen asynchronen Servicetyp wie TOR_CHACO?
- [ ] immer, weil er schneller ist
- [x] wenn die Strategie Determinationen und Validierungen auslösen soll
- [ ] nur für Löschstrategien
:::

# Szenario-Übung

:::exam Kundenfrage
"Kunden ändern ihre Aufträge oft noch nach der Tourenplanung. Kleine Mengenänderungen sollen nichts auslösen. Wenn sich der Zielort ändert, muss die Sendung aus der Tour raus. Bei größeren Mengenänderungen soll der LKW geprüft und die Tour bei Überlast gesperrt werden. Für Expressaufträge soll eine andere Reaktion gelten."
:::

:::solution Musterantwort
1. **Change Controller** an der Freight-Unit-Art (und ggf. Frachtauftragsart) einstellen; er läuft automatisch bei jeder Änderung.
2. **Kleine Mengen ignorieren:** Mengentoleranz-Bedingung (`/SCMTMS/CC_QUAN_TOL`) an der Belegart; innerhalb der Toleranz gilt die Änderung als nicht relevant. Ohne Bedingung wäre jede Mengenänderung relevant.
3. **Standardreaktion:** Default-Strategie `DEF_CHACO`: Ortsänderung nimmt die Belege aus dem Plan, Mengenänderung führt zur Kapazitätsprüfung und bei Überlast zur Ausführungssperre der Frachtaufträge.
4. **Express anders:** Strategiefindungsbedingung (`/SCMTMS/CC_TOR_STRAT`), die für Express eine eigene Strategie liefert; findet sie nichts, gilt die Default-Strategie.
5. **Sperren:** Scheitert eine Strategie an einer Sperre, `/SCMTMS/PROCESS_TRIGGER_BGD` als Job einplanen.
:::

# Quellen

- SAP Learning, Kurs S4TM2 "Applying Planning and Execution in SAP S/4HANA Transportation Management", Unit 3, Lektion "Understanding Change Controller", gelesen am 05.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, "Change Controller", "Settings for the Change Controller", "Objects Delivered by SAP for the Change Controller", gelesen am 05.12.2026.
- U20 Mandant 510: Tabelle `/SCMTMS/C_TORTY`, Programm `/SCMTMS/PROCESS_TRIGGER_BGD`, gelesen am 05.12.2026.

## Karte
Frage: Was ist im Process Controller eine Strategie, was eine Methode?
Antwort: Strategie: ein kompletter Prozess, über den Service einem Bereich zugeordnet. Methode: ein einzelner Prozessschritt der Strategie.
Quelle: S4TM2 U3 L7

## Karte
Frage: Wozu dient der Change Controller?
Antwort: Er reagiert auf Änderungen an Transportanforderungen, für die schon Folgebelege existieren, z. B. Mengenänderung an einem geplanten Auftrag.
Quelle: S4TM2 U3 L7

## Karte
Frage: Welche Belege prüft der Change Controller laut Hilfe?
Antwort: Freight Unit, Frachtauftrag, Frachtbuchung, Transportation Unit, Service Order.
Quelle: SAP-Hilfe 2025 FPS02, "Change Controller"

## Karte
Frage: Auf welche Änderungen kann der Change Controller reagieren?
Antwort: Menge, Termine, Quell-/Zwischen-/Zielorte, Transport-Service-Level, gemeldete Ausführungsinformation, zusätzliche oder gelöschte Freight Units bzw. Lokationen (nicht abschließend).
Quelle: SAP-Hilfe 2025 FPS02, "Change Controller"; S4TM2 U3 L7

## Karte
Frage: Welche vier Change-Controller-Einstellungen hat eine Belegart?
Antwort: Default-Änderungsstrategie, Strategiefindungsbedingung, Mengentoleranz-Bedingung, Termintoleranz-Bedingung.
Quelle: SAP-Hilfe 2025 FPS02, "Settings for the Change Controller"

## Karte
Frage: Wann gilt die Default-Änderungsstrategie?
Antwort: Wenn keine Strategiefindungsbedingung gepflegt ist oder die Bedingung keine Strategie liefert.
Quelle: S4TM2 U3 L7; SAP-Hilfe 2025 FPS02, "Settings for the Change Controller"

## Karte
Frage: Wie wertet der Change Controller Mengen- und Terminänderungen ohne Toleranzbedingung?
Antwort: Jede Mengenänderung als relevant, jede Terminänderung als kritisch.
Quelle: S4TM2 U3 L7

## Karte
Frage: Was tut die Strategie DEF_CHACO?
Antwort: Ortsänderung: Belege aus dem Plan. Terminänderung: Neuterminierung, bei Konflikt Frachtaufträge für Ausführung gesperrt. Mengenänderung: Kapazitätsprüfung, bei Überlast Frachtaufträge für Ausführung gesperrt.
Quelle: SAP-Hilfe 2025 FPS02, "Objects Delivered by SAP for the Change Controller"

## Karte
Frage: Was tut die Strategie REM_CANC?
Antwort: Nimmt den Beleg aus dem Transportplan und storniert oder löscht die Folgebelege, wenn sie keinen anderen Vorgänger haben.
Quelle: SAP-Hilfe 2025 FPS02, "Objects Delivered by SAP for the Change Controller"

## Karte
Frage: Welche Servicetypen gibt es neben TOR_CHACO für Strategien am Beleg?
Antwort: TOR_CREATE (Anlegen), TOR_SAVE (Sichern), TOR_DELETE (Löschen); synchrone Varianten TOR_CHACOS, TOR_CREA_S, TOR_SAVE_S.
Quelle: SAP-Hilfe 2025 FPS02, "Objects Delivered by SAP for the Change Controller"

## Karte
Frage: Wann asynchrone, wann synchrone Change-Controller-Strategien?
Antwort: Asynchron (eigener Task), wenn Determinationen und Validierungen ausgelöst werden sollen; sonst synchron für Performance. SAP-Strategien gibt es nur asynchron.
Quelle: SAP-Hilfe 2025 FPS02, "Objects Delivered by SAP for the Change Controller"

## Karte
Frage: Wie verhindert man, dass eine Change-Controller-Strategie Belege entfixiert?
Antwort: Eigene Strategie ohne die Methoden UNFIX_TORC, UNFIX_TORS, UNFIX_TORU; die SAP-Strategien entfixieren immer.
Quelle: SAP-Hilfe 2025 FPS02, "Change Controller"

## Karte
Frage: Was tut man, wenn eine Change-Controller-Strategie wegen einer Sperre nicht laufen konnte?
Antwort: Programm /SCMTMS/PROCESS_TRIGGER_BGD (Hintergrund) verarbeitet sie erneut.
Quelle: S4TM2 U3 L7; U20 510

## Karte
Frage: Womit erweitert man die Ermittlung von Änderungen für den Change Controller?
Antwort: Mit dem BAdI "Determination of Changes for Change Controller" (Customizing: BAdIs for TM > Basic Functions > Change Controller).
Quelle: S4TM2 U3 L7; SAP-Hilfe 2025 FPS02, "Settings for the Change Controller"
