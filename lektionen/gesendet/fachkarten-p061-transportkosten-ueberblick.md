---
bereich: SAP TM > Prozess
lektion: P061 Transportkosten in S/4HANA: Überblick, Stammdaten
nummer: P061
stufe: 3
quellen: SAP Learning S48600 U8 L1, S4TM3 U1 L1 und U2 L1
---

# Lernziel

Nach dieser Lektion kannst du erklären, wo die Kostenberechnung im TM-Prozess sitzt, welche Belege Kosten anfragen und wie Freight Agreement, Calculation Sheet, Charge Type, Rate Table und Scale zusammenhängen.

# Kosten im TM-Prozess

TM hat fünf Hauptbereiche: Requirements and Order Management, Transportation Planning, Transportation Execution, **Freight Costing and Settlement**, Analytics and Collaboration.

Wer keine eigene Flotte hat, muss den externen Frachtführer bezahlen. Dafür pflegt man in TM **Freight Agreements**, **Calculation Sheets** und **Rate Tables**. Die Kostenberechnung damit läuft schon in der Planung (Carrier Selection) und später für die Abrechnung nach dem Transport.

Im **Charge Management** stehen die Agreements im Mittelpunkt:

| Seite | Agreement | Ergebnis der Berechnung | Abrechnung |
|---|---|---|---|
| Kunde (Verkauf) | Forwarding Agreement | im Forwarding Order | Forwarding Settlement Document, im ERP Billing Document |
| Lieferant (Einkauf) | Freight Agreement | in der Freight Order | Freight Settlement Document, im ERP Abgrenzung, später Purchase Order und Service Entry Sheet für Rechnungsprüfung oder Self-Billing |

Die Agreements verweisen auf Calculation Sheets mit allen Kostenelementen; die Calculation Engine rechnet daraus die Beträge.

:::important Fokus der Kurse
Der Kurs S4TM3 behandelt nur die **Einkaufsseite** (Frachtkosten an Frachtführer). Kosten und Abrechnung zum Forwarding Order (Verkaufsseite) und LSP-Szenarien im Detail sind nicht Teil davon.
:::

# Wie die Kostenberechnung arbeitet

Die Kosten (Charge) bestimmt TM aus drei Dingen: Bedingungen im Business Rules Framework, den Stammdaten der Kostenberechnung und der Konfiguration. Das Ergebnis geht an den anfragenden Beleg zurück. Dazu liefert die Berechnung **Charge Type**, **Charge Category** und **Subcategory**, damit die Buchhaltung Org-Einheit, Kosten- oder Erlösempfänger und Sachkonto findet.

Beispiele: Ein Versender fragt einen Frachtführer nach einem Angebot (Verteilzentrum zu Kunde), beauftragt einen Transport vom Werk ins Verteilzentrum oder bestellt Zusatzleistungen wie Container reinigen oder Zollabwicklung.

Kosten anfragen können diese Belege: Freight Order, Freight Booking, Service Order, Dispute, Freight Agreement RFQ, Forwarding Quotation, Forwarding Order, Forwarding Settlement Document, Freight Settlement Document.

Die Integration läuft über MM mit FI/CO: Zahlung, Fakturierung und Abrechnung, Abgrenzung der Frachtkosten auf Finanzkonten.

# Die Stammdaten

| Objekt | Was es ist |
|---|---|
| **Freight Agreement** | Vertrag zwischen Versender oder LSP und Frachtführer; Zahlungsbedingungen, Limits, Gültigkeit, gültige Calculation Sheets |
| **Calculation Sheet** | hierarchische Tabelle: welche Charge Types für einen Beleg erlaubt sind und in welcher Reihenfolge sie gerechnet werden |
| **Charge Type** | eine bestimmte Kostenart, z. B. Haul (Haulage), BAF (Bunker Adjustment Factor), FSC (Fuel Surcharge) |
| **Rate Table** | Preise (Raten) für eine Leistung, je Gültigkeitszeitraum, nach Scales aufgebaut |
| **Scale** | eine Dimension der Rate Table, z. B. Gewicht oder Entfernung |
| **Scale Template** | Vorlage, um Scales leicht anzulegen |

Für Freight Agreements, Calculation Sheets, Rate Tables und Scales gibt es Vorlagen (Templates), um neue Stammdaten mit wenig Aufwand anzulegen.

```diagram
Freight Agreement : Vertrag, mehrere Calculation Sheets
Calculation Sheet : Charge Types und Reihenfolge
Rate Table : Preise je Gültigkeit
Scale : Dimension, z. B. Gewicht
```

Bild aus dem Kurs: Das Freight Agreement ist das Buch, die Calculation Sheets sind die Kapitel, die Charge Types die Kostenkategorien, die Rate Tables die Preislisten und die Scales die Regeln, wie sich die Preise mit Gewicht oder Entfernung ändern.

TM findet das Freight Agreement nach Organisation (z. B. Einkaufsorganisation), Geschäftspartner (Frachtführer), Gültigkeitszeitraum und Vorbedingungen. Im Customizing des Freight-Agreement-Typs legt man fest, ob ein oder mehrere Partner im Agreement stehen dürfen.

Das **Master Data Cockpit** zeigt die Stammdaten des Charge Managements je Org-Einheit, Geschäftspartner und Charge Type samt ihren Beziehungen.

# Beispiel Road-Sea-Road

Ein Container geht von Denver nach Köln. Kundenauftrag in SD, beim Sichern entsteht die Freight Unit. Der Disponent legt die Route fest, die FU bekommt drei Stages:

| Stage | Weg |
|---|---|
| Vorlauf | Lkw Denver nach Newark (Hafen) |
| Hauptlauf | Schiff Newark nach Rotterdam |
| Nachlauf | Lkw Rotterdam nach Köln |

Es entstehen zwei Freight Orders (Vor- und Nachlauf) und ein Freight Booking (Hauptlauf). Für jeden Beleg berechnet TM den Betrag, mit dem der Frachtführer bzw. die Reederei bezahlt wird.

# Quiz

:::quiz
Frage: Wo landet das Ergebnis der Kostenberechnung für den Frachtführer?
- [ ] im Forwarding Order
- [x] in der Freight Order
- [ ] im Freight Agreement
:::

:::quiz
Frage: Was ist eine Scale?
- [ ] eine Kostenart wie BAF
- [ ] ein Vertrag mit dem Frachtführer
- [x] eine Dimension einer Rate Table
:::

:::quiz
Frage: Wonach findet TM das Freight Agreement?
- [x] Organisation, Geschäftspartner, Gültigkeit und Vorbedingungen
- [ ] nur nach der Freight-Order-Art
- [ ] nach dem Charge Type
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir verschicken Container per Lkw zum Hafen, per Schiff weiter und per Lkw zum Kunden. Wir wollen die Kosten jedes Frachtführers schon bei der Planung sehen und später sauber abrechnen. Welche Stammdaten brauchen wir und wo stehen die Beträge?"
:::

:::solution Musterantwort
1. **Belege:** Vor- und Nachlauf als Freight Orders, Hauptlauf als Freight Booking; jeder Beleg fragt die Kostenberechnung an.
2. **Stammdaten:** je Frachtführer ein Freight Agreement mit Calculation Sheets; darin Charge Types (z. B. Haul, BAF, FSC) mit Rate Tables, die auf Scales (z. B. Gewicht, Ort) aufbauen.
3. **Zeitpunkt:** Kosten schon in der Planung (Carrier Selection) und für die Abrechnung nach dem Transport.
4. **Abrechnung:** aus der Freight Order das Freight Settlement Document, im ERP Abgrenzung, später Purchase Order und Service Entry Sheet.
5. **Überblick:** Master Data Cockpit je Org-Einheit, Frachtführer und Charge Type.
:::

# Quellen

- SAP Learning S4TM3 "Exploring Charges and Settlement in SAP S/4HANA TM", Unit 1 "Evaluating Transportation Management", Unit 2 "Managing Charge Calculation Master Data", gelesen am 11.12.2026.
- SAP Learning S48600, Unit 8 "Managing Charge Calculation Master Data", gelesen am 11.12.2026.

## Karte
Frage: Welche drei Stammdatenobjekte pflegt man in TM, um die Kosten eines externen Frachtführers zu berechnen?
Antwort: Freight Agreement, Calculation Sheet, Rate Table
Erklärung: Dazu kommen Charge Types und Scales als Bausteine.
Quelle: SAP Learning S4TM3 U1 L1

## Karte
Frage: Wann rechnet TM die Frachtkosten mit Freight Agreements?
Antwort: Schon in der Planung (Carrier Selection) und für die Abrechnung nach dem Transport.
Quelle: SAP Learning S4TM3 U1 L1

## Karte
Frage: Worin unterscheiden sich Forwarding Agreement und Freight Agreement?
Antwort:
- Forwarding Agreement: Kundenseite, Ergebnis im Forwarding Order
- Freight Agreement: Lieferantenseite, Ergebnis in der Freight Order
Quelle: SAP Learning S4TM3 U1 L1

## Karte
Frage: Was entsteht im ERP aus einem Freight Settlement Document?
Antwort: Zuerst Abgrenzungen, später Purchase Order und Service Entry Sheet für Rechnungsprüfung oder Self-Billing.
Quelle: SAP Learning S4TM3 U1 L1

## Karte
Frage: Aus welchen drei Dingen bestimmt TM eine Charge?
Antwort:
- Bedingungen im Business Rules Framework
- Stammdaten der Kostenberechnung
- Konfiguration
Quelle: SAP Learning S4TM3 U2 L1

## Karte
Frage: Warum liefert die Kostenberechnung Charge Type, Charge Category und Subcategory mit?
Antwort: Damit die Buchhaltung Org-Einheit, Kosten- oder Erlösempfänger und Sachkonto bestimmen kann.
Quelle: SAP Learning S4TM3 U2 L1

## Karte
Frage: Welche Belege der Einkaufsseite fragen in TM Kosten an (4 Beispiele)?
Antwort:
- Freight Order
- Freight Booking
- Service Order
- Freight Settlement Document
Erklärung: Dazu u. a. Dispute, Freight Agreement RFQ und die Belege der Verkaufsseite.
Quelle: SAP Learning S4TM3 U2 L1

## Karte
Frage: Was ist ein Calculation Sheet?
Antwort: Eine hierarchische Tabelle, die festlegt, welche Charge Types für einen Beleg erlaubt sind und in welcher Reihenfolge sie gerechnet werden.
Quelle: SAP Learning S4TM3 U2 L1

## Karte
Frage: Was ist ein Charge Type? Nenne drei Beispiele.
Antwort: Eine bestimmte Kostenart, z. B. Haul (Haulage), BAF (Bunker Adjustment Factor), FSC (Fuel Surcharge).
Quelle: SAP Learning S4TM3 U2 L1

## Karte
Frage: Was ist eine Rate Table?
Antwort: Eine Liste von Preisen (Raten) für Transportleistungen, je Gültigkeitszeitraum, aufgebaut nach Scales.
Quelle: SAP Learning S4TM3 U2 L1

## Karte
Frage: Was ist eine Scale in TM?
Antwort: Eine Dimension einer Rate Table, z. B. Gewicht oder Entfernung.
Quelle: SAP Learning S4TM3 U2 L1

## Karte
Frage: In welcher Hierarchie hängen die Stammdaten der Kostenberechnung zusammen?
Antwort:
1. Freight Agreement
2. Calculation Sheet (mehrere je Agreement, mit Charge Types)
3. Rate Table
4. Scale
Quelle: SAP Learning S48600 U8 L1

## Karte
Frage: Wonach findet TM das passende Freight Agreement?
Antwort: Nach Organisation, Geschäftspartner, Gültigkeitszeitraum und Vorbedingungen.
Erklärung: Typisch Einkaufsorganisation und Frachtführer.
Quelle: SAP Learning S48600 U8 L1

## Karte
Frage: Was zeigt das Master Data Cockpit im Charge Management?
Antwort: Die Stammdaten der Kostenberechnung je Org-Einheit, Geschäftspartner und Charge Type samt ihren Beziehungen.
Quelle: SAP Learning S48600 U8 L1
