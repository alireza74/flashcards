---
bereich: SAP TM > Prozess
lektion: P084 RFQ Master für Frachtvereinbarungen
nummer: P084
stufe: 3
quellen: S4TM3 U6 L2 "Preparing Freight Agreement RFQ Master", Ergänzungen aus U6 L3, learning.sap.com
datum: 2026-12-11
---

# Lernziel

Du kannst einen **Freight Agreement Master RFQ** anlegen und weißt, was in Kopf und Positionen steht, wie Versionen und Verhandlungsrunden funktionieren und welche Rolle Analytics spielt.

# Bedarf ermitteln

Historische Transportmengen kannst du mit SAP-Analytics auswerten. TM bietet **Overview Pages (OVP)** mit KPIs, z. B. für Freight Booking, Freight Order, Tendering, Business Share Analysis und Allocation Analysis. Jede Overview Page wird von einem oder mehreren **CDS-Views** gespeist. Für jede Fiori-ID muss der **OData-Service im Gateway** aktiviert sein.

:::important
Analyse und Prognose sind nicht mit dem Master RFQ verknüpft. Analytics ist für SFP nicht Pflicht.
:::

# Master RFQ anlegen

Fiori: Contract Management > Create Freight Agreement RFQ Master. Vier Wege:

1. aus einem bestehenden **Freight Agreement** (wenn dieselben Trade Lanes regelmäßig ausgeschrieben werden)
2. aus einer **Vorlage**
3. **neu**
4. als **Kopie** eines bestehenden RFQ

Der Master RFQ ähnelt einem Freight Agreement und trägt schon den Gültigkeitszeitraum des künftigen Agreements. Nach Zuordnung von Frachtführern und Positionen genehmigt ihn der Leiter der Einkaufsorganisation (Approval-Workflow). Erst dann entstehen die Einzel-RFQs je Frachtführer.

# Kopf

| Feld | Bedeutung |
|---|---|
| Valid-From / Valid-To | Gültigkeit des künftigen Freight Agreements |
| RFQ Response Deadline | bis wann Frachtführer antworten können |
| Carrier KPI Profile | welche KPIs im Carrier-Fact-Sheet erscheinen |
| Incumbent | Kennzeichen für bisherige Frachtführer |

Ein Master RFQ kann für mehrere Einkaufsorganisationen und Frachtführer gelten. Frachtführer fügst du **nur im Kopf** hinzu.

# Positionen

- Frachtführer werden aus dem Kopf kopiert; auf Positionsebene kannst du sie nur **löschen**.
- Reiter **Trade Lanes** (gleiche Logik wie im Freight Agreement), **Capacities** (Seefracht meist TEU), **Commodity Code**, Notes, Attachments.
- **Capacity driver:** Dimensionen für den Kapazitätsbedarf. Sind Skalen der Rate Table als Capacity Driver markiert, gibst du den Bedarf für jede relevante Kombination der Skalenpositionen an.
- **Capacity dimension:** Dimension, in der du den Bedarf je Position eingibst.

# Versionen und Verhandlungsrunden

- **Version:** jederzeit; Kopie der aktuellen, Zähler +1, Übersicht im Reiter Versions. Die gerade angezeigte Version steht dort nicht.
- **Verhandlungsrunde:** Follow up > Create Negotiation Round; der RFQ geht erneut an die Frachtführer, der Zähler in den allgemeinen Daten steigt.

:::pitfall
Einen Frachtführer kannst du nicht nur einer einzelnen Position hinzufügen. Er muss in den Kopf und wird dann aus den Positionen gelöscht, die er nicht bekommen soll.
:::

:::quiz
Frage: Wer genehmigt den Master RFQ, bevor Einzel-RFQs entstehen?
- [ ] der Frachtführer
- [x] der Leiter der Einkaufsorganisation
- [ ] der Disponent der Freight Order
:::

:::quiz
Frage: Wofür steht das Datum Valid-From/Valid-To im Kopf des Master RFQ?
- [ ] Antwortfrist der Frachtführer
- [x] Gültigkeit des künftigen Freight Agreements
- [ ] Gültigkeit der Genehmigung
:::

## Karte
Frage: Auf welche 4 Arten kann man einen Freight Agreement Master RFQ anlegen?
Antwort:
- aus einem bestehenden Freight Agreement
- aus einer Vorlage
- neu
- als Kopie eines bestehenden RFQ
Erklärung: Aus einem Freight Agreement, wenn dieselben Trade Lanes regelmäßig ausgeschrieben werden.
Quelle: S4TM3 U6 L2 "Preparing Freight Agreement RFQ Master"

## Karte
Frage: Mit welcher Fiori-App legt man einen Freight Agreement Master RFQ an?
Antwort: Contract Management > Create Freight Agreement RFQ Master
Quelle: S4TM3 U6 L3 "Submitting and Evaluating Quotations and Award Process"

## Karte
Frage: Was steuern im Kopf des Master RFQ die Felder Valid-From/Valid-To, RFQ Response Deadline und Carrier KPI Profile?
Antwort:
- Valid-From/Valid-To: Gültigkeit des künftigen Freight Agreements
- RFQ Response Deadline: Antwortfrist der Frachtführer
- Carrier KPI Profile: KPIs im Carrier-Fact-Sheet
Quelle: S4TM3 U6 L2 "Preparing Freight Agreement RFQ Master"

## Karte
Frage: Was bedeutet das Kennzeichen Incumbent im Master RFQ?
Antwort: Der Frachtführer ist bisheriger Frachtführer.
Erklärung: Wird der Master RFQ aus einem Freight Agreement angelegt, sind dessen Frachtführer automatisch Incumbent; laut Kurs empfiehlt es sich, sie in der späteren Bewertung durch den Optimizer zu nutzen.
Quelle: S4TM3 U6 L2 und L3

## Karte
Frage: Wo fügt man Frachtführer zu einem Master RFQ hinzu?
Antwort: Nur im Kopf; auf Positionsebene kann man sie nur löschen.
Quelle: S4TM3 U6 L2 und L3

## Karte
Frage: Wer muss den Master RFQ genehmigen, und was passiert danach?
Antwort: Der Leiter der Einkaufsorganisation (Approval-Workflow); danach entstehen die Einzel-RFQs je Frachtführer.
Quelle: S4TM3 U6 L2 "Preparing Freight Agreement RFQ Master"

## Karte
Frage: Welche Reiter hat eine Position im Master RFQ für den Bedarf?
Antwort:
- Trade Lanes
- Capacities
- Commodity Code
- Notes, Attachments
Erklärung: In Capacities wird der Bedarf in verschiedenen Dimensionen angegeben, in der Seefracht meist TEU.
Quelle: S4TM3 U6 L2 "Preparing Freight Agreement RFQ Master"

## Karte
Frage: Was ist ein Capacity Driver im Master RFQ?
Antwort: Die Dimensionen, nach denen der Kapazitätsbedarf angegeben wird; als Capacity Driver markierte Skalen der Rate Table führen zu Bedarf je Kombination der Skalenpositionen.
Erklärung: Die Capacity Dimension ist die Dimension, in der der Bedarf je Position eingegeben wird.
Quelle: S4TM3 U6 L2 "Preparing Freight Agreement RFQ Master"

## Karte
Frage: Wie startet man im Master RFQ eine neue Verhandlungsrunde?
Antwort: Follow up > Create Negotiation Round
Erklärung: Der RFQ geht erneut an die Frachtführer, der Zähler in den allgemeinen Daten steigt.
Quelle: S4TM3 U6 L2 "Preparing Freight Agreement RFQ Master"

## Karte
Frage: Wie funktioniert die Versionierung des Master RFQ?
Antwort: Jederzeit neue Version als Kopie der aktuellen, Zähler +1; Übersicht im Reiter Versions.
Erklärung: Die gerade angezeigte oder bearbeitete Version steht nicht in der Übersicht.
Quelle: S4TM3 U6 L2 "Preparing Freight Agreement RFQ Master"

## Karte
Frage: Woraus beziehen die TM-Overview-Pages ihre Daten, und was muss dafür aktiv sein?
Antwort: Aus CDS-Views; je Fiori-ID muss der OData-Service im Gateway aktiviert sein.
Erklärung: Analytics ist für SFP nicht Pflicht, da Analyse und Prognose nicht mit dem Master RFQ verknüpft sind.
Quelle: S4TM3 U6 L2 "Preparing Freight Agreement RFQ Master"
