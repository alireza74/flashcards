---
bereich: SAP TM > Prozess
lektion: P091 Analytics in TM
nummer: P091
stufe: 3
quellen: SAP-Hilfe "Analytics" (S/4HANA 2025 FPS02); S4TM3 U6 L2 "Preparing Freight Agreement RFQ Master"; S4TM2 U7 L1, U8 L5, learning.sap.com
datum: 2026-12-11
---

# Lernziel

Du weißt, was TM-Analytics im Standard liefert: **Overview Pages** mit Cards, **Detailsichten** und die **CDS-Views** dahinter. Du kennst die acht Overview Pages, die Zeitfilter und was man für die Nutzung einrichten muss.

# Overview Pages (OVP)

TM-Analytics besteht aus Fiori-Apps namens **Overview Pages**. Sie zeigen die KPIs, die du für das operative Geschäft brauchst, auf einen Blick. Jede OVP deckt einen anderen TM-Bereich ab, z. B. Freight Booking, Freight Order, Tendering oder Business Share. Aufruf über das **Fiori Launchpad**.

Eine OVP besteht aus **Cards** (ähnlich Kacheln). Jede Card zeigt Daten zu einem oder mehreren KPIs, als Liste, Tabelle oder Diagramm. Manche Cards fassen zusammen und erlauben Drill-down bis zu einzelnen Vorgängen.

- Cards sind **nur lesbar**: keine Eingaben, keine Abfragen, keine Suche.
- Daten in **Echtzeit** - so fallen Verzögerungen oder Engpässe früh auf.
- Größe und Reihenfolge der Cards kannst du selbst anpassen.
- Diagramm-Cards (Linie, Blase): Klick auf den **Kopf** -> Detailsicht ungefiltert; Klick auf einen **Datenpunkt** -> Detailsicht gefiltert auf diesen Punkt.

# Detailsichten

Klick auf einen Card-Kopf oder eine Zeile öffnet die **Detailed View**: Zusammenfassung als Donut-, Balken- und Liniendiagramm plus Tabelle der TM-Belege. Aus der Tabelle springst du direkt in den Beleg (z. B. Freight Order, Freight Booking) und kannst ihn dort ändern. Die Detailsicht selbst ist ebenfalls nur lesbar.

Manche OVPs haben zwei Detailsichten. Beispiel **Cost Analysis**: Die Card "Invoicing Block Analysis" führt zu "Transportation Invoice Blocked", alle anderen Cards zu "Transportation Costs".

```diagram
Overview Page : Cards mit KPIs
> Klick auf Card-Kopf, Zeile oder Datenpunkt
Detailed View : Diagramme + Belegtabelle
> Klick auf Beleg
Freight Order / Freight Booking : hier änderbar
```

# CDS-Views

Ein CDS-View ist ein **Query View**: eine SQL-Abfrage auf die Datenbank. Hinter jeder OVP stehen ein oder mehrere CDS-Views. Das sind Top-Level-Views (**Consumption Views**), die weitere CDS-Views enthalten; sie bestehen aus Kennzahlen und Merkmalen. Für den Zugriff braucht der Benutzer die passenden Berechtigungsobjekte.

| Overview Page | Detailsichten | CDS-Views |
|---|---|---|
| Allocation Analysis | Transportation Allocation | `C_TranspAllocComplianceQ` |
| Business Share Analysis | Business Share | `C_BusinessShareComplianceQ` |
| Cost Analysis | Transportation Costs, Transportation Invoice Blocked | `C_FreightSettlementCostQ`, `C_TranspOrdInvcgBlockStsQ` |
| Freight Booking Execution Monitoring | Freight Booking Execution, ... Execution Status | `C_FrtBkgExecutionQuery`, `C_FrtBkgExecutionStsQ` |
| Freight Booking Quantity Analysis | Freight Booking Quantity | `C_FrtBkgQuantityQuery` |
| Freight Order Execution Monitoring | Freight Order Execution, ... Execution Status | `C_FrtOrdExecutionQuery`, `C_FrtOrdExecutionStsQ` |
| Freight Order Quantity Analysis | Freight Order Quantity | `C_FrtOrdQuantityQuery` |
| Tendering Analysis | Tendering | `C_TenderingQuery` |

# Zeitfilter

SAP liefert für alle CDS-Views hinter den OVPs und den **Analytical List Pages (ALP)** Zeitfilter mit: **aktueller und vorheriger Monat**, rollierend über zwei Monate. Ändern kannst du das mit **Metadata Extensions** (SAP Note 2779334).

:::important Einrichtung
Für jede Fiori-ID eines Analytics-Bereichs muss der zugehörige **OData-Service im Gateway** aktiviert sein. Die Liste der Bereiche und technischen IDs steht in der SAP-Hilfe unter "Analytics".
:::

# Analytics an anderen Stellen

- **Frachteinkauf:** Analytics-Werkzeuge können historische Transportmengen für die Bedarfsermittlung auswerten (Prognose für die nächste Periode). Für den Strategic-Freight-Procurement-Prozess ist das **nicht Pflicht** - der Master RFQ hängt nicht daran (P084).
- **Allocation Type:** Feld **BW Relevance** - ob die Allocation-Art für Analytics auf Basis SAP BW relevant ist.
- **SAP Event Management** kann an SAP BW angebunden werden, um Transportauswertungen zu unterstützen.

:::pitfall
Overview Pages und Detailsichten sind reine Anzeige. Wer etwas ändern will, springt aus der Belegtabelle der Detailsicht in den Beleg selbst.
:::

# Szenario-Übung

:::exam Kundenfrage
Die Disposition will täglich sehen, welche Freight Orders verspätet sind, und auffällige Fälle direkt korrigieren. Die Einkaufsleitung möchte Auswertungen über drei Monate statt nur zwei. Was bietet der Standard, und was ist einzurichten?
:::

:::solution
- OVP **Freight Order Execution Monitoring** (CDS-Views `C_FrtOrdExecutionQuery`, `C_FrtOrdExecutionStsQ`), Aufruf im Fiori Launchpad; Daten in Echtzeit.
- Klick auf Card oder Datenpunkt -> Detailsicht; aus der Belegtabelle in die Freight Order springen und dort ändern (OVP und Detailsicht selbst sind nur lesbar).
- Einrichtung: OData-Service der Fiori-ID im Gateway aktivieren, Berechtigungsobjekte für die CDS-Views vergeben.
- Zeitraum: Standard-Zeitfilter = aktueller und vorheriger Monat; ändern per Metadata Extension (SAP Note 2779334).
:::

:::quiz
Frage: Was passiert bei Klick auf einen Datenpunkt in einer Linien-Card einer Overview Page?
- [ ] Der Beleg öffnet sich im Änderungsmodus.
- [x] Die Detailsicht öffnet sich, gefiltert auf diesen Datenpunkt.
- [ ] Die Detailsicht öffnet sich ungefiltert.
- [ ] Eine Abfrage mit Selektionsbild startet.
Erklärung: Ungefiltert öffnet sie sich bei Klick auf den Card-Kopf.
:::

:::quiz
Frage: Welchen Zeitraum decken die von SAP gelieferten Zeitfilter der TM-Analytics-CDS-Views ab?
- [ ] die letzten 12 Monate
- [ ] das laufende Geschäftsjahr
- [x] aktuellen und vorherigen Monat, rollierend
- [ ] nur den aktuellen Tag
Erklärung: Änderbar per Metadata Extensions (SAP Note 2779334).
:::

## Karte
Frage: Was ist eine Overview Page (OVP) in TM-Analytics?
Antwort: Eine Fiori-App mit Cards, die die KPIs eines TM-Bereichs in Echtzeit zeigt.
Erklärung: Je OVP ein Bereich, z. B. Freight Booking, Freight Order, Tendering, Business Share. Aufruf über das Fiori Launchpad.
Quelle: SAP-Hilfe "Analytics" (S/4HANA 2025 FPS02)

## Karte
Frage: Was kann man auf den Cards einer TM-Overview-Page nicht tun?
Antwort: Daten eingeben, Abfragen ausführen oder suchen - Cards sind nur lesbar.
Erklärung: Größe und Reihenfolge der Cards lassen sich aber anpassen.
Quelle: SAP-Hilfe "Analytics" (S/4HANA 2025 FPS02)

## Karte
Frage: Worin unterscheidet sich bei einer Diagramm-Card der Klick auf den Kopf vom Klick auf einen Datenpunkt?
Antwort:
- Kopf: Detailsicht ungefiltert
- Datenpunkt: Detailsicht gefiltert auf diesen Punkt
Quelle: SAP-Hilfe "Analytics" (S/4HANA 2025 FPS02)

## Karte
Frage: Was zeigt die Detailsicht (Detailed View) einer TM-Overview-Page?
Antwort: Zusammenfassung als Donut-, Balken- und Liniendiagramm plus Tabelle der TM-Belege.
Erklärung: Aus der Tabelle springt man direkt in den Beleg (z. B. Freight Order) und kann ihn dort ändern; die Detailsicht selbst ist nur lesbar.
Quelle: SAP-Hilfe "Analytics" (S/4HANA 2025 FPS02)

## Karte
Frage: Welche 2 Detailsichten hat die Overview Page Cost Analysis?
Antwort:
- Transportation Invoice Blocked (von der Card "Invoicing Block Analysis")
- Transportation Costs (von allen anderen Cards)
Quelle: SAP-Hilfe "Analytics" (S/4HANA 2025 FPS02)

## Karte
Frage: Was sind die CDS-Views hinter den TM-Overview-Pages?
Antwort: Query Views (SQL-Abfragen) auf oberster Ebene, sogenannte Consumption Views, die weitere CDS-Views enthalten.
Erklärung: Sie bestehen aus Kennzahlen und Merkmalen; Zugriff nur mit passenden Berechtigungsobjekten.
Quelle: SAP-Hilfe "Analytics" (S/4HANA 2025 FPS02)

## Karte
Frage: Welche 4 Overview Pages gibt es in TM-Analytics zu Freight Order und Freight Booking?
Antwort:
- Freight Order Execution Monitoring
- Freight Order Quantity Analysis
- Freight Booking Execution Monitoring
- Freight Booking Quantity Analysis
Erklärung: Dazu kommen Allocation Analysis, Business Share Analysis, Cost Analysis und Tendering Analysis (8 insgesamt).
Quelle: SAP-Hilfe "Analytics" (S/4HANA 2025 FPS02)

## Karte
Frage: Welche 4 Overview Pages gibt es in TM-Analytics außer denen zu Freight Order und Freight Booking?
Antwort:
- Allocation Analysis
- Business Share Analysis
- Cost Analysis
- Tendering Analysis
Quelle: SAP-Hilfe "Analytics" (S/4HANA 2025 FPS02)

## Karte
Frage: Welche CDS-Views speisen die Overview Page Cost Analysis?
Antwort:
- `C_FreightSettlementCostQ`
- `C_TranspOrdInvcgBlockStsQ`
Quelle: SAP-Hilfe "Analytics" (S/4HANA 2025 FPS02)

## Karte
Frage: Welche CDS-Views speisen die Overview Page Freight Order Execution Monitoring?
Antwort:
- `C_FrtOrdExecutionQuery`
- `C_FrtOrdExecutionStsQ`
Quelle: SAP-Hilfe "Analytics" (S/4HANA 2025 FPS02)

## Karte
Frage: Zu welcher Overview Page gehört der CDS-View `C_TenderingQuery`?
Antwort: Tendering Analysis
Quelle: SAP-Hilfe "Analytics" (S/4HANA 2025 FPS02)

## Karte
Frage: Welchen Zeitfilter liefert SAP für die CDS-Views hinter den TM-OVPs und ALPs, und wie ändert man ihn?
Antwort: Aktueller und vorheriger Monat, rollierend; ändern per Metadata Extensions.
Erklärung: Siehe SAP Note 2779334.
Quelle: SAP-Hilfe "Analytics" (S/4HANA 2025 FPS02)

## Karte
Frage: Was muss je Analytics-Bereich eingerichtet sein, damit die TM-Analytics-Apps laufen?
Antwort: Der OData-Service der jeweiligen Fiori-ID muss im Gateway aktiviert sein.
Erklärung: Liste der Bereiche und technischen IDs in der SAP-Hilfe unter "Analytics".
Quelle: S4TM3 U6 L2 "Preparing Freight Agreement RFQ Master"

## Karte
Frage: Wofür steht das Feld BW Relevance beim Allocation Type?
Antwort: Ob die Allocation-Art für Analytics auf Basis SAP BW relevant ist.
Quelle: S4TM2 U7 L1
