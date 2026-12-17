---
bereich: SAP TM > Prozess
lektion: P098 Probeprüfung 2: Szenarien
nummer: P098
stufe: 3
quellen: Lektionen P001-P085 (Musterantworten der Szenario-Trainings und Karten) mit deren Quellen; keine neuen Fakten
---

# Lernziel

Die zweite Probeprüfung nimmt andere Themen als P097: Einstieg und Lizenz, Lieferungen aus TM, Short-Cut und Hubs, Trailer und Verfolgung, Raten und Vereinbarungsfindung, Weiterberechnung an den Kunden und strategischer Frachteinkauf. Zusammen decken beide Probeprüfungen alle Stufen ab.

# So arbeitest du

1. Alle sieben Aufgaben am Stück, ohne nachzuschlagen.
2. Je Aufgabe Stichpunkte: **was**, **wo** (Beleg, Profil, Customizing, App) und **warum**.
3. Dann die Musterantworten öffnen und die getroffenen Punkte zählen.
4. Lektionsnummern der verfehlten Punkte notieren und mit der Liste aus P097 zusammen in P099 bearbeiten.

# Aufgabe 1: Klein anfangen

:::exam Kundenfrage
"Wir kommen von LE-TRA und wollen mit TM klein anfangen, nur mit Lieferungen. Später wollen wir wissen, ob wir schon Funktionen nutzen, die mehr kosten. Unsere Disponenten sollen nur ihre Planungs-Apps sehen und vor dem Start üben."
:::

:::solution Musterantwort
1. **Basic Shipping** entspricht LE-TRA und ist in S/4HANA Enterprise Management enthalten; Advanced TM braucht Enhanced LOB Functions (P001, P002).
2. **Lieferbasiert** geht mit Basic Shipping, auftragsbasiert braucht Advanced TM (P004).
3. **Nutzung prüfen:** `/SCMTMS/AUDIT` zeigt, ob Advanced-Funktionen genutzt werden (P002).
4. **Apps:** Business-Rolle für die Transportplanung; Kataloge steuern, was erlaubt ist, Spaces/Pages, was vorne steht (P005).
5. **Üben:** Szenariovorlage im Scenario Builder, jeder Disponent erzeugt seine Kopie mit persönlichem Präfix; nur im Test- oder Schulungssystem (P020).
:::

# Aufgabe 2: Lieferungen aus der Tour

:::exam Kundenfrage
"Lieferungen sollen erst nach der Tourenplanung entstehen, mit den Terminen aus der Tour, nachts automatisch. Was passiert, wenn ein Auftrag auf zwei Lkw verteilt ist? Nach der Lieferanlage darf niemand mehr die Tour ändern, und kleine Mengenänderungen sollen nichts auslösen."
:::

:::solution Musterantwort
1. **Szenario:** Order Integration with Delivery Proposal; TM schlägt Lieferungen vor, LE legt sie an, die Termine kommen aus dem Frachtauftrag (P029).
2. **Nachts:** `/SCMTMS/DLV_BATCH` mit Selektionsprofil und Lieferprofil (P029, P051).
3. **Zwei Lkw:** liegen die FUs auf mehreren FOs, entstehen mehrere Lieferungen, je FO ein Vorschlag (P051).
4. **Fixieren:** im Lieferprofil das Planungsergebnis fixieren (P029).
5. **Kleine Änderungen:** Change Controller an der Freight-Unit-Art, Mengentoleranz-Bedingung `/SCMTMS/CC_QUAN_TOL` (P030).
:::

# Aufgabe 3: Große und kleine Aufträge

:::exam Kundenfrage
"Aufträge über 20 t sollen ohne Planung sofort eine Freight Order bekommen. Kleine Aufträge nach Süddeutschland laufen mal direkt, mal über unseren Hub Nürnberg - das System soll entscheiden. Bei Einzelfällen wollen die Disponenten nur die Route festlegen."
:::

:::solution Musterantwort
1. **Große Aufträge:** Short-Cut-Prozess; Bedingung zur Belegtyp-Ermittlung in den Advanced Settings der FUB-Regel - über 20 t FO-Typ, sonst FU-Typ (P049).
2. **Folge:** direkt erzeugten FOs kann man keine weiteren FUs hinzufügen (P049).
3. **Hub:** Nürnberg als Umschlagort der Transportzone zuordnen, Lanes Hamburg -> Nürnberg und Nürnberg -> Zone (P043).
4. **Entscheiden:** die VSR-Optimierung wählt den Umschlag, wenn er günstiger ist, mit je einer FO zum Hub und ab dem Hub (P043).
5. **Nur Route:** Transportvorschlag mit "Save Route Only" - nur die FU-Stufen werden gespeichert (P043).
:::

# Aufgabe 4: Trailer und Verfolgung

:::exam Kundenfrage
"Unsere Trailer werden von verschiedenen Zugmaschinen gezogen. Wir wollen jede Fahrt verfolgen und Abweichungen sofort sehen. Unsere Spediteure melden Ereignisse per EDI, und bei Verspätung soll der Kunde informiert werden."
:::

:::solution Musterantwort
1. **Trailer Unit:** der Trailer ist Bedarf und Kapazität; je Zugmaschinen-Abschnitt eine Road FO als Mover (P053).
2. **Verfolgen:** Execution Tracking with External Event Management am FO-Typ; TM legt je FO einen Event Handler mit erwarteten Ereignissen an (P057).
3. **Abweichungen:** EM vergleicht Ist- mit erwarteten Ereignissen, Alerts bei Abweichung (P057).
4. **Spediteure:** Global Track and Trace, Anbindung per Public API oder EDI 213/214 (P059).
5. **Kunde:** Delay aktualisiert die erwartete Ankunftszeit in TM, ein Event-to-Action-Skript benachrichtigt (P059).
:::

# Aufgabe 5: Raten und Vereinbarungen

:::exam Kundenfrage
"Der Einkauf pflegt Raten in Excel. Zum Monatsanfang steigen sie um 10 %, gültig erst nach Freigabe. Den Dieselzuschlag rechnen wir nach Index zu einem Stichtag, Gewichtsstaffeln Stufe für Stufe. Für Gefahrgut soll eine Vereinbarung nie greifen; für eine Sonderstrecke finden wir die Vereinbarung selbst, sonst normal."
:::

:::solution Musterantwort
1. **Excel:** leere Ratentabelle als xlsx laden, pflegen, hochladen (P065).
2. **Erhöhung:** Update Rates mit neuer Gültigkeit und +10 %; Approval Workflow je Ratentabellentyp, Status Awaiting Approval (P066).
3. **Dieselzuschlag:** Fuel Surcharge Model 2 mit Index Base Date (P072).
4. **Staffeln:** Calculation Method Type Clipping (P073).
5. **Ausschluss:** Exclusion-Condition `TCM_FAGDEX` in der Vereinbarung (P071).
6. **Eigene Findung:** Charge Calculation Rule mit `TCM_FAGDET` im Calculation Profile; Rückfall mit `Std Determ.` (P071).
:::

# Aufgabe 6: Frachtkosten an den Kunden

:::exam Kundenfrage
"Die Frachtkosten der Freight Order sollen in der Kundenfaktura erscheinen, nach Gewicht auf die Lieferpositionen verteilt. Intern wollen wir die Kosten ausgehender Lieferungen in der Ergebnisrechnung sehen."
:::

:::solution Musterantwort
1. **Verteilen:** TM verteilt die Kosten der Freight Order auf die Lieferpositionen (P082).
2. **Konditionsart** mit Konditionsfunktion `FCTM` im Kalkulationsschema (P082).
3. **Kopiersteuerung** Lieferung -> Faktura mit Preisquelle `I` (P082).
4. **Voraussetzungen:** SD mit dem internen TM integriert, genau eine Freight Order je Lieferung, nur eine Währung (P082).
5. **Ergebnisrechnung:** Kostenverteilung mit Ziel CO-PA für Kundenauslieferungen (P080).
:::

# Aufgabe 7: Frachtverträge ausschreiben

:::exam Kundenfrage
"Wir wollen unsere Lkw-Verträge für nächstes Jahr ausschreiben, auf Basis der Transporte dieses Jahres. Die Leitung muss vor dem Versand zustimmen. Bei der Auswahl wollen wir höchstens drei Frachtführer und die bisherigen mit einem Mindestanteil."
:::

:::solution Musterantwort
1. **Ablauf:** Strategic Freight Procurement - Prepare RFQ, Submit RFQ, Evaluate responses and optimize, Generate agreements (P083).
2. **Bedarf:** historische Transporte als Prognose; Freight Agreement Master RFQ anlegen, z. B. aus dem bestehenden Freight Agreement (P083, P084).
3. **Zustimmung:** der Leiter der Einkaufsorganisation genehmigt den Master RFQ; danach entstehen die Einzel-RFQs je Frachtführer (P084).
4. **Auswahl:** automatischer Vergleich im Comparison Cockpit mit Restriktionen max. Anzahl Frachtführer und min. Zielanteile der Incumbents (P085).
5. **Vergabe:** "Create/Update Agreement" erzeugt die Freight Agreements (P085).
:::

# Quiz

:::quiz
Frage: Ein großer Auftrag bekam per Short-Cut direkt eine Freight Order. Der Disponent will eine kleine Sendung dazuladen. Was gilt?
- [ ] Geht per Drag and Drop im Cockpit
- [x] Geht nicht; direkt erzeugten FOs kann man keine FUs hinzufügen
- [ ] Geht nur mit dem VSR-Optimierer
Erklärung: P049.
:::

:::quiz
Frage: Welche Einstellung in der Kopiersteuerung Lieferung -> Faktura holt die Frachtkosten aus TM?
- [ ] Konditionsfunktion `FCTM`
- [x] Preisquelle `I`
- [ ] Use Case Type 31
Erklärung: P082; `FCTM` ist die Konditionsfunktion der Konditionsart, nicht die Kopiersteuerung.
:::

# Quellen

- Szenario-Trainings P021, P032, P050, P060, P074, Lektion P043 und Karten von P080-P085 mit deren Quellen: SAP Learning S48600, S4TM2, S4TM3; SAP-Hilfe; U20 Mandant 510.

## Karte
Frage: Welches TM entspricht LE-TRA, und welche Integrationsart geht damit?
Antwort: Basic Shipping; damit geht die lieferbasierte Integration.
Quelle: P002, P004 (SAP-Hilfe "Report for Basic TM Usage vs. Advanced TM Usage", "Integration with Transportation Management")

## Karte
Frage: Womit prüft man, ob Advanced-TM-Funktionen genutzt werden?
Antwort: `/SCMTMS/AUDIT`
Quelle: P002 (SAP-Hilfe "Report for Basic TM Usage vs. Advanced TM Usage")

## Karte
Frage: Was entsteht, wenn die Freight Units eines Auftrags auf zwei Freight Orders liegen und Lieferungen aus TM erzeugt werden?
Antwort: Mehrere Lieferungen, je Freight Order ein Vorschlag.
Quelle: P051 (S48600 U7 L1)

## Karte
Frage: Wie verhindert man, dass kleine Mengenänderungen den Change Controller auslösen?
Antwort: Mengentoleranz-Bedingung `/SCMTMS/CC_QUAN_TOL`.
Quelle: P030 (S4TM2 U3 L7)

## Karte
Frage: Wie bekommen Aufträge über 20 t automatisch direkt eine Freight Order?
Antwort: Bedingung zur Belegtyp-Ermittlung in den Advanced Settings der FUB-Regel (über 20 t FO-Typ, sonst FU-Typ).
Quelle: P049 (S4TM2 U7 L3)

## Karte
Frage: Was speichert die Übernahme "Save Route Only" eines Transportvorschlags?
Antwort: Nur die FU-Stufen; Frachtbelege entstehen später.
Quelle: P043 (S4TM2 U6 L2)

## Karte
Frage: Wie wird ein Trailer, der von wechselnden Zugmaschinen gezogen wird, in TM abgebildet?
Antwort: Als Trailer Unit (Bedarf und Kapazität); je Zugmaschinen-Abschnitt eine Road FO als Mover.
Quelle: P053 (S4TM2 U8 L1)

## Karte
Frage: Wie binden Spediteure Ereignisse an Global Track and Trace an?
Antwort: Per Public API oder EDI 213/214.
Quelle: P059 (S48600 U7 L5)

## Karte
Frage: Wie fällt TM bei eigener Vereinbarungsfindung (`TCM_FAGDET`) auf die Standardfindung zurück?
Antwort: Mit der Checkbox `Std Determ.`, wenn die Condition nichts liefert.
Quelle: P071 (S4TM3 U3 L2)

## Karte
Frage: Welche 3 Einstellungen und Voraussetzungen bringen TM-Frachtkosten in die SD-Faktura?
Antwort:
- Konditionsart mit Konditionsfunktion `FCTM`
- Preisquelle `I` in der Kopiersteuerung Lieferung -> Faktura
- genau eine Freight Order je Lieferung, nur eine Währung
Quelle: P082 (S4TM3 U5 L3)

## Karte
Frage: Welche 4 Schritte hat Strategic Freight Procurement?
Antwort:
1. Prepare RFQ
2. Submit RFQ
3. Evaluate responses and optimize
4. Generate agreements
Quelle: P083 (S4TM3 U6 L1)

## Karte
Frage: Wann nimmt man im Comparison Cockpit den automatischen Vergleich?
Antwort: Wenn Raten mit Restriktionen minimiert werden sollen, z. B. Anzahl Frachtführer oder Anteile der Incumbents.
Quelle: P085 (S4TM3 U6 L3)
