---
bereich: SAP TM > Prozess
lektion: P003 Die fünf Stufen des TM-Prozesses
nummer: P003
stufe: 1
quellen: SAP Learning S48600 U1 L1 "Explaining the Transportation Management Features and Functions"; U20 Mandant 510 (Domänen /SCMTMS/TOR_CATEGORY, /SCMTMS/TRQ_CATEGORY)
---

# Lernziel

Nach dieser Lektion kannst du die fünf Stufen des TM-Prozesses nennen und je Stufe in zwei Sätzen erklären, welche Szenarien TM abdeckt und wie die wichtigsten TM-Belege heißen.

# Was TM abdeckt

TM ist nie ein Prozess für sich: Es hängt immer an Verkauf, Einkauf, Lager und Finanzen. SAP TM unterstützt **Verlader** (Shipper, Firmen, die ihre eigene Ware transportieren lassen) und **Logistikdienstleister** (LSP). Beispiele für Szenarien laut SAP-Kurs:

| Merkmal | Beispiele |
|---|---|
| Richtung | Inbound, Outbound, national, international |
| Ware | Stückgut, Schüttgut, flüssig, verpackt, lose |
| Versandart | LTL, FTL, LCL, FCL, CEP |
| Bewegung | Direkt, unimodal, multimodal, Hafen zu Hafen, Haus zu Haus, Export |
| Abschnitte | Abholung, Vorlauf, Hauptlauf, Nachlauf, Zustellung |

Die Kürzel der Versandarten:

- **FTL** Full Truck Load: ganzer Lkw, **LTL** Less than Truck Load: Teilladung
- **FCL** Full Container Load: ganzer Container, **LCL** Less than Container Load: Teil eines Containers
- **CEP** Courier Express Parcel: Kurier-, Express- und Paketdienst

# Die fünf Stufen

```diagram
Bedarfs- und Auftragsmanagement : Aufträge, Lieferungen -> Freight Units
Transportplanung : Freight Units -> Freight Orders, Frachtführer
Transportausführung : Status, Ereignisse, Abweichungen
Frachtkosten und Abrechnung : Vereinbarung, Kalkulation, Freight Settlement Document
Analytics und Collaboration : Overview Pages, Berichte, KPIs
```

**1. Bedarfs- und Auftragsmanagement.** Der Prozess beginnt mit dem Transportbedarf aus Aufträgen. Beim Verlader gibt es zwei Fälle:

- **Embedded** (alles in einem System): Belege aus SD, MM oder LE (Lieferungen) sind die Quelle.
- **Dezentral** (TM in einem eigenen System): Dort kommen die Bedarfe als **OTR** (auftragsbasierter Transportbedarf) oder **DTR** (lieferungsbasierter Transportbedarf) an.

Aus diesen Quellbelegen und den Freight-Unit-Building-Regeln entstehen eine oder mehrere **Freight Units**. Die Freight Unit ist die **kleinste Planungseinheit**: Ware, die über die ganze Transportkette zusammen transportiert wird.

**2. Transportplanung.** Freight Units werden Transportmitteln zugeordnet, dabei entstehen **Freight Orders**. Planen geht manuell, mit Optimierer oder halbautomatisch (Transportvorschläge, Verpackungshierarchien, Ladungsoptimierung). Die Ladungsoptimierung nutzt den Laderaum eines Containers oder Lkw dreidimensional möglichst gut aus. Geplant wird im **Transportation Cockpit** (Karte, Gantt, Drag-and-Drop, Ladeplanung). Die **Frachtführerauswahl** (manuell, per Optimierer oder per Ausschreibung) liefert eine Rangliste geeigneter Frachtführer.

**3. Transportausführung.** Grundlage ist die Freight Order mit den tatsächlichen Mengen. Abweichungen zwischen Planung und tatsächlicher Ware werden erfasst. Status ändern sich manuell (z. B. Ladestatus) oder automatisch über **SAP Event Management** oder **Global Track and Trace**.

**4. Frachtkosten und Abrechnung.** Im Mittelpunkt stehen **Frachtvereinbarungen** (Freight Agreements) mit Frachtführern. Sie verweisen auf **Kalkulationsblätter** mit den Kostenelementen. Das Ergebnis der Kostenberechnung steht in der Freight Order. Daraus entsteht das **Freight Settlement Document**; es geht ins ERP, dort entstehen Rückstellungen und später Bestellung und Leistungserfassungsblatt für die Rechnungsprüfung oder die Gutschriftsverfahren (Self-Billing).

**5. Analytics und Collaboration.** Overview Pages, Berichte und KPI-Dashboards für Verlader und Dienstleister, zugeschnitten auf Rollen, zum Beispiel die Overview Page für die Ausführung von Freight Orders.

# Die wichtigsten Belege

In U20 sind die Belegkategorien als Domänenwerte hinterlegt. Freight Unit, Freight Order und Co. sind alle Belege desselben Business Objects (TOR), Transportbedarfe ein anderes (TRQ):

| Beleg | Deutsch im System | Kategorie in U20 |
|---|---|---|
| Freight Unit | Frachteinheit | `FU` |
| Freight Order | Frachtauftrag | `TO` |
| Freight Booking | Frachtbuchung | `BO` |
| Service Order | Serviceauftrag | `SO` |
| Transportation Unit | Transporteinheit | `TU` |
| OTR | Auftragsbasierter Transportbedarf | `01` |
| DTR | Lieferungsbasierter Transportbedarf | `02` |
| Forwarding Order | Speditionsauftrag | `03` |

Dazu kommen **Freight Agreement** (Vertrag mit dem Frachtführer) und **Freight Settlement Document** (Prüfung der Frachtführerrechnung).

:::important
Die Kategorie der Freight Order ist `TO`, nicht "FO" - das sieht man später in Tabellen und Code immer wieder.
:::

# Im System

In U20 (Mandant 510), Transaktion `SE11`:

- Domäne `/SCMTMS/TOR_CATEGORY` > Wertebereich: die Kategorien der Frachtbelege.
- Domäne `/SCMTMS/TRQ_CATEGORY` > Wertebereich: die Kategorien der Transportbedarfe.

# Quiz

:::quiz
Frage: Was ist die **kleinste Planungseinheit** in TM?
- [ ] die Freight Order
- [x] die Freight Unit
- [ ] die Lieferposition
Erklärung: Die Freight Unit ist Ware, die über die ganze Kette zusammen transportiert wird.
:::

:::quiz
Frage: Woher kommen die Transportbedarfe im **dezentralen** Szenario?
- [ ] direkt aus SD-Aufträgen im selben System
- [x] als OTR oder DTR aus dem ERP-System
- [ ] aus Freight Settlement Documents
:::

:::quiz
Frage: Was bedeutet **LCL**?
- [ ] Full Container Load
- [x] Less than Container Load
- [ ] Less than Truck Load
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Erklären Sie mir in einfachen Worten, wie ein Transport in SAP TM von Anfang bis Ende abläuft - ich bin Logistikleiter, kein SAP-Experte."
:::

:::solution Musterantwort
1. **Bedarf:** Aus Ihren Kundenaufträgen, Bestellungen oder Lieferungen erzeugt TM automatisch Freight Units - die kleinsten Pakete, die zusammen transportiert werden.
2. **Planung:** Ihre Disponenten verteilen die Freight Units im Transportation Cockpit auf Freight Orders, also auf Lkw oder Container - von Hand oder mit Optimierer. Dabei wird ein Frachtführer gewählt, direkt oder per Ausschreibung.
3. **Ausführung:** Die Freight Order begleitet den Transport. Status wie "geladen" werden erfasst, von Hand oder automatisch über Event Management bzw. Global Track and Trace. Abweichungen werden festgehalten.
4. **Kosten:** Aus der Frachtvereinbarung rechnet TM die Frachtkosten. Das Freight Settlement Document geht in die Rechnungsprüfung.
5. **Auswertung:** Overview Pages und KPIs zeigen Ihnen Kosten und Ausführung in Echtzeit.
:::

# Quellen

- [SAP Learning S48600 U1 L1: Explaining the Transportation Management Features and Functions](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/explaining-the-transportation-management-features-and-functions_a7ef29e3-a6f2-4509-91c1-ecabff590104)
- U20 Mandant 510, gesehen am 03.12.2026: Domänen `/SCMTMS/TOR_CATEGORY`, `/SCMTMS/TRQ_CATEGORY` (Texte deutsch und englisch).

## Karte
Frage: Welche 5 Stufen hat der TM-Prozess laut SAP-Kurs S48600?
Antwort:
1. Bedarfs- und Auftragsmanagement (Requirements and Order Management)
2. Transportplanung
3. Transportausführung
4. Frachtkosten und Abrechnung (Freight Costing and Settlement)
5. Analytics und Collaboration
Quelle: SAP Learning S48600 U1 L1

## Karte
Frage: Was ist eine **Freight Unit**?
Antwort: Die kleinste Planungseinheit in TM: Ware, die über die ganze Transportkette zusammen transportiert wird.
Erklärung: Entsteht aus den Quellbelegen und den Freight-Unit-Building-Regeln.
Quelle: SAP Learning S48600 U1 L1

## Karte
Frage: Aus welchen Belegen entsteht der Transportbedarf im **embedded** TM, und woraus im **dezentralen** TM?
Antwort:
- embedded: direkt aus SD-, MM- und LE-Belegen (Aufträge, Bestellungen, Lieferungen)
- dezentral: aus **OTR** (auftragsbasiert) oder **DTR** (lieferungsbasiert)
Quelle: SAP Learning S48600 U1 L1

## Karte
Frage: Wofür stehen die Abkürzungen **OTR** und **DTR**?
Antwort:
- OTR: Order-Based Transportation Requirement - auftragsbasierter Transportbedarf
- DTR: Delivery-Based Transportation Requirement - lieferungsbasierter Transportbedarf
Quelle: SAP Learning S48600 U1 L1; U20 Domäne `/SCMTMS/TRQ_CATEGORY`

## Karte
Frage: Was bedeuten **FTL**, **LTL**, **FCL**, **LCL** und **CEP**?
Antwort:
- FTL: Full Truck Load
- LTL: Less than Truck Load
- FCL: Full Container Load
- LCL: Less than Container Load
- CEP: Courier Express Parcel
Quelle: SAP Learning S48600 U1 L1

## Karte
Frage: Was entsteht in der Transportplanung, wenn Freight Units einem Transportmittel zugeordnet werden?
Antwort: **Freight Orders**.
Quelle: SAP Learning S48600 U1 L1

## Karte
Frage: Auf welche 3 Arten kann man in TM einen Frachtführer auswählen?
Antwort:
- manuell
- mit Optimierungsalgorithmen
- über eine Ausschreibung (Tendering)
Erklärung: Ziel ist eine Rangliste geeigneter Frachtführer für eine Freight Order; berücksichtigt werden z. B. Kosten, Prioritäten, Inkompatibilitäten, Business Allocations.
Quelle: SAP Learning S48600 U1 L1

## Karte
Frage: In welcher Oberfläche plant man in TM?
Antwort: Im **Transportation Cockpit**.
Erklärung: Möglich sind z. B. Kartenplanung, Gantt-Diagramm, Drag-and-Drop, Ladeplanung.
Quelle: SAP Learning S48600 U1 L1

## Karte
Frage: Wie werden Status in der Transportausführung aktualisiert?
Antwort: Manuell (z. B. Ladestatus) oder automatisch über **SAP Event Management** oder **Global Track and Trace**.
Quelle: SAP Learning S48600 U1 L1

## Karte
Frage: Was passiert mit dem **Freight Settlement Document** im ERP?
Antwort: Es erzeugt zuerst Rückstellungen, später eine Bestellung und ein Leistungserfassungsblatt - für die Rechnungsprüfung oder das Self-Billing.
Quelle: SAP Learning S48600 U1 L1

## Karte
Frage: Worauf verweist eine **Frachtvereinbarung** (Freight Agreement) für die Kostenberechnung?
Antwort: Auf **Kalkulationsblätter** mit den Kostenelementen.
Erklärung: Das Ergebnis der Berechnung steht in der Freight Order.
Quelle: SAP Learning S48600 U1 L1

## Karte
Frage: Welche Kategorie hat die **Freight Order** in der Domäne `/SCMTMS/TOR_CATEGORY`?
Antwort: `TO`
Erklärung: Weitere: `FU` Freight Unit, `BO` Freight Booking, `SO` Service Order, `TU` Transportation Unit, `TC` Kopie für Ausschreibung.
Quelle: U20 Mandant 510, Domäne `/SCMTMS/TOR_CATEGORY`

## Karte
Frage: Wie heißen Freight Unit, Freight Order und Freight Booking in der deutschen Systemsprache?
Antwort:
- Freight Unit: Frachteinheit
- Freight Order: Frachtauftrag
- Freight Booking: Frachtbuchung
Quelle: U20 Mandant 510, Domäne `/SCMTMS/TOR_CATEGORY`

## Karte
Frage: Wie heißt die **Forwarding Order** auf Deutsch im System, und welche Kategorie hat sie?
Antwort: **Speditionsauftrag**, Kategorie `03` in `/SCMTMS/TRQ_CATEGORY`.
Quelle: U20 Mandant 510, Domäne `/SCMTMS/TRQ_CATEGORY`
