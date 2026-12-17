---
bereich: SAP TM > Prozess
lektion: P068 Frachtvereinbarung
nummer: P068
stufe: 3
quellen: SAP Learning S4TM3 U2 L6 "Creating Freight Agreements"
---

# Lernziel

Nach dieser Lektion kannst du die Vereinbarungsarten in TM unterscheiden, sagen, welche Organisation in welchem Beleg steht, und die wichtigsten Einstellungen der Vereinbarungsart (Agreement Type) nennen.

# Vereinbarungsarten

Agreements sind die Basis der Transportkostenberechnung. Eine Vereinbarung kann eine oder mehrere Parteien betreffen.

| Art | Wofür? |
|---|---|
| **Forwarding Agreement (FWA)** | Kosten, die du deinem **Kunden** berechnest (Verkauf) |
| **Freight Agreement (FA)** | Kosten, die dir der **Carrier** berechnet (Einkauf) |
| **Internal Agreement (IA)** | Kosten zwischen Organisationen desselben Buchungskreises und zwischen Buchungskreisen derselben Firma |
| **Service Agreement** | eine Art Freight Agreement, die nur Service Types oder Service Products enthält |

FWA und FA sind **langfristige Verträge**: die FWA mit dem Kunden, dem du Transportleistungen verkaufst, die FA mit dem Carrier, bei dem du sie einkaufst.

# Organisationen und Belege

Organisationseinheiten regeln Zuständigkeiten (z. B. für Genehmigungen) und Berechtigungen. In TM teilt man sie in Sales und Purchasing sowie Planning und Execution. Ein **Forwarding House** stellt eine Geschäftseinheit eines Logistikdienstleisters dar und kann alle Funktionen übernehmen.

| Organisation | steht in |
|---|---|
| **Sales Organization** | Forwarding Documents, OTR, DTR, Forwarding Settlement Documents |
| **Purchasing Organization** | Freight Orders, Freight Bookings, Service Orders, Freight Settlement Documents |

# Inhalt und Findung

Eine Vereinbarung enthält Vertragsdaten:

- Organisationseinheit (Sales oder Purchasing Organization)
- beteiligte Parteien (z. B. Auftraggeber oder Carrier)
- Zahlungsbedingungen
- Gültigkeitsdaten

TM findet die Vereinbarung über **Organisation, Business Partner, Gültigkeit und Vorbedingungen**. Die Standard-Findungsregel:

| Vereinbarung | Standard-Findung nach |
|---|---|
| Freight Agreement | Purchasing Organization und Carrier |
| Forwarding Agreement | Sales Organization und Kunde |

Für komplexere Regeln legt man eine **BRF+-Condition** an. Eine manuelle Auswahl ist auch möglich; dafür stellt man im Calculation Profile den Agreement Determination Type so ein, dass alle Vereinbarungen angezeigt werden. Details zur Findung folgen in P070 und P071.

:::important
Vor dem Einrichten der Vereinbarungen das logistische Modell prüfen: Purchasing Organizations, Business Partner und Geschäftsregeln (z. B. geplantes oder tatsächliches Versanddatum) bestimmen, wie die Vereinbarungen gepflegt werden.
:::

# Agreement Type im Customizing

In der Vereinbarungsart (z. B. Customizing Freight Agreement Type) stellt man u. a. ein:

- erlaubte **Vorbedingungen** in der Vereinbarung, z. B. Transportation Mode oder Service Level
- **Text Schema** für Notizen
- **Default Calculation Sheet Template** für Kalkulationsblätter, die aus der Vereinbarung angelegt werden
- **Multiple Parties Allowed**: ein oder mehrere Partner, z. B. eine FA mit einem Carrier für mehrere Purchasing Organizations
- Display Time Determination Type: Zeit editierbar oder nur Anzeige
- External Delivery Date Determination Rule, wenn ein anderes System das Lieferdatum bestimmt
- Kalender für Abfahrt, Transit und Ankunft
- Allocation Type für Transportation Allocations
- Direct Shipment Order Scheduling Type
- Reiter für Änderungsbelege (Change Documents)

# Quiz

:::quiz
Frage: Mit welcher Vereinbarung berechnet TM die Kosten, die der Carrier dir in Rechnung stellt?
- [ ] Forwarding Agreement
- [x] Freight Agreement
- [ ] Internal Agreement
:::

:::quiz
Frage: In welchem Beleg steht die Purchasing Organization?
- [ ] Forwarding Order
- [ ] Forwarding Settlement Document
- [x] Freight Order
:::

:::quiz
Frage: Wo stellt man ein, ob eine Freight Agreement mehrere Partner haben darf?
- [x] in der Vereinbarungsart (Freight Agreement Type)
- [ ] im Calculation Sheet
- [ ] im Business Partner
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir haben mit einer Spedition einen Rahmenvertrag, der für alle drei Einkaufsorganisationen gilt. Wir wollen nur eine Vereinbarung pflegen. Außerdem verkaufen wir Transporte an Kunden weiter und verrechnen Kosten zwischen zwei Buchungskreisen unserer Firma."
:::

:::solution Musterantwort
1. **Einkauf:** eine Freight Agreement mit dem Carrier; in der Vereinbarungsart Multiple Parties Allowed, damit mehrere Purchasing Organizations eingetragen werden können.
2. **Findung:** Standard nach Purchasing Organization und Carrier, plus Gültigkeit und Vorbedingungen; bei komplexeren Regeln BRF+-Condition.
3. **Verkauf:** Forwarding Agreement mit dem Kunden, Findung nach Sales Organization und Kunde.
4. **Zwischen Buchungskreisen:** Internal Agreement.
:::

# Quellen

- SAP Learning, Kurs S4TM3, Unit 2, Lektion "Creating Freight Agreements", gelesen am 11.12.2026.

## Karte
Frage: Worin unterscheiden sich Forwarding Agreement und Freight Agreement?
Antwort:
- Forwarding Agreement (FWA): Kosten, die man dem Kunden berechnet (Verkauf)
- Freight Agreement (FA): Kosten, die der Carrier einem berechnet (Einkauf)
Quelle: SAP Learning S4TM3 U2 L6

## Karte
Frage: Wofür nutzt man ein Internal Agreement (IA) in TM?
Antwort: Für Kosten zwischen Organisationen desselben Buchungskreises und zwischen Organisationen verschiedener Buchungskreise derselben Firma.
Quelle: SAP Learning S4TM3 U2 L6

## Karte
Frage: Was ist ein Service Agreement in TM?
Antwort: Eine Art Freight Agreement, die nur Service Types oder Service Products enthält.
Quelle: SAP Learning S4TM3 U2 L6

## Karte
Frage: In welchen 4 Belegen steht die Purchasing Organization?
Antwort:
- Freight Order
- Freight Booking
- Service Order
- Freight Settlement Document
Quelle: SAP Learning S4TM3 U2 L6

## Karte
Frage: In welchen 4 Belegen steht die Sales Organization?
Antwort:
- Forwarding Documents
- OTR
- DTR
- Forwarding Settlement Documents
Quelle: SAP Learning S4TM3 U2 L6

## Karte
Frage: Welche 4 Vertragsdaten enthält eine Vereinbarung in TM?
Antwort:
- Organisationseinheit (Sales oder Purchasing Organization)
- beteiligte Parteien (z. B. Auftraggeber, Carrier)
- Zahlungsbedingungen
- Gültigkeitsdaten
Quelle: SAP Learning S4TM3 U2 L6

## Karte
Frage: Nach welchen 4 Kriterien findet TM eine Vereinbarung?
Antwort:
- Organisation
- Business Partner
- Gültigkeit
- Vorbedingungen
Quelle: SAP Learning S4TM3 U2 L6

## Karte
Frage: Wonach findet die Standard-Findungsregel eine Freight Agreement und wonach eine Forwarding Agreement?
Antwort:
- Freight Agreement: Purchasing Organization und Carrier
- Forwarding Agreement: Sales Organization und Kunde
Erklärung: Für komplexere Regeln legt man eine BRF+-Condition an.
Quelle: SAP Learning S4TM3 U2 L6

## Karte
Frage: Wo stellt man ein, ob eine Freight Agreement mit einem Carrier für mehrere Purchasing Organizations gelten kann?
Antwort: Im Customizing der Vereinbarungsart (Freight Agreement Type), Einstellung Multiple Parties Allowed.
Quelle: SAP Learning S4TM3 U2 L6

## Karte
Frage: Was muss man einstellen, damit der Benutzer eine Vereinbarung manuell auswählen kann?
Antwort: Im Calculation Profile den Agreement Determination Type so, dass alle Vereinbarungen angezeigt werden.
Quelle: SAP Learning S4TM3 U2 L6

## Karte
Frage: Was sind die wichtigsten Einstellungen der Vereinbarungsart (Agreement Type)?
Antwort:
- erlaubte Vorbedingungen (z. B. Transportation Mode, Service Level)
- Text Schema für Notizen
- Default Calculation Sheet Template
- Multiple Parties Allowed
- Kalender für Abfahrt, Transit, Ankunft
- Allocation Type
- Reiter für Änderungsbelege
Quelle: SAP Learning S4TM3 U2 L6

## Karte
Frage: Wofür ist das Default Calculation Sheet Template in der Vereinbarungsart?
Antwort: Es ist die Vorlage, wenn man ein Kalkulationsblatt aus der Vereinbarung heraus anlegt.
Quelle: SAP Learning S4TM3 U2 L6

## Karte
Frage: Welche 3 Werte hat der Agreement Determination Type im Calculation Profile?
Antwort:
- `MAX` Maximale Kosten
- `MIN` Minimale Kosten
- `MULTIPLE` Alle Vereinbarungen anzeigen (manuelle Auswahl)
Erklärung: Feld `MULTIPLE_AGREEMENT` in `/SCMTMS/C_CAPR`.
Quelle: U20 Mandant 510 gesehen (Domäne `/SCMTMS/AGREEMENT_DET`)
