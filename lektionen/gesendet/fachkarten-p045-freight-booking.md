---
bereich: SAP TM > Prozess
lektion: P045 Freight Booking (See/Luft)
nummer: P045
stufe: 3
quellen: SAP Learning S48600 U6 L6 "Creating Freight Bookings"; SAP-Hilfe 2025 FPS02 "Freight Booking", "FCL Freight Bookings"
---

# Lernziel

Nach dieser Lektion kannst du erklären, wozu ein Freight Booking dient, wie es sich von einer Freight Order unterscheidet, was es enthält und wie See- und Luftfracht-Bookings in typischen Konsolidierungsszenarien genutzt werden.

# Warum See- und Luftfracht anders geplant werden

Im Inlandsverkehr plant man meist eigene oder frei verfügbare Lkw. Auf See sind die Ressourcen **knapper** und fahren oft nach **festen Fahrplänen**. TM bildet das mit **Schedules** ab (Abfahrtstage, -zeiten, Frequenz der Schiffe).

Darum kommt ein Schritt hinzu, den es im Inland so nicht gibt: das **Booking**.

# Booking oder Freight Order

Das Freight Booking **reserviert Kapazität** auf einem Schiff oder in einem Flugzeug. Der Kurs vergleicht:

| Beleg | Vergleich |
|---|---|
| Freight Booking | Flugticket kaufen: Kapazität buchen |
| Freight Order | Gepäck einchecken und an Bord bringen lassen |

Laut SAP-Hilfe ist das Booking ein Auftrag, dessen Ausführung ein **Frachtführer** (z. B. ein Reeder) plant, mit dem Plan der logistischen Abwicklung, etwa festen Abfahrtszeiten. Es ist zugleich der **Beleg für die tatsächliche Ausführung**.

# Booking-Typ und Oberflächen

Die wichtigsten Einstellungen, auch der **Verkehrsträger** (z. B. Luft), stehen im **Freight Booking Type**:
Customizing *Transportation Management > Freight Order Management > Freight Booking > Define Freight Booking Types*.

Es gibt **getrennte Oberflächen** für See- und Luftfracht-Bookings.

Weitere Funktionen laut Hilfe:

- **Carrier Selection** in der See-Booking, wenn Geografie und Zeiten erfasst sind (unter Beachtung von Transportation Allocations)
- Verfolgung über **SAP Event Management**
- **Change Controller** für die Reaktion auf Änderungen

# Inhalt eines Freight Bookings

- **Stages** (nur See-Booking): z. B. weiterer Hafen zwischen New York und Amsterdam; mehrere Vor- und Nachlaufstufen möglich. Kein Multi-Pick-up, nur Orte für Zusatzaktivitäten wie Wiegen. Die Stufe der FU bleibt unverändert.
- **Items:** Mengen und Gewichte, Ware, zugehörige Pick-up- und Delivery-FOs, Service Orders, Gefahrgut, Siegel, Außenhandel, **House Bill of Lading** (See) bzw. **Air Waybill** (Luft)
- **Kapazitätsbedarf:** schon vor der Planung beim Carrier reservieren, z. B. Equipment-Typ, Equipment-Gruppe, Anzahl Container. Die Übersicht zeigt, wie viel der reservierten Kapazität genutzt ist.
- **Subcontracting:** Freight Agreement, Version und Item; Agreement und Version dienen der Kostenberechnung
- **Kommunikationshistorie:** ein- und ausgehende Nachrichten, Buchungsnummer des Carriers
- Carrier-Ranking (nur See-Booking), Status, Sperren, Anlagen, Änderungsbelege

# FCL-Bookings in der Seefracht

Zwei Wege:

1. **Aus einer FCL-Forwarding-Order** (Shipping Type FCL): neues Booking für die Hauptlaufstufe anlegen oder vorhandenes wählen.
2. **Konsolidierung mehrerer LCL-Forwarding-Orders** in ein FCL-Booking: im Transportation Cockpit, in der Booking-Oberfläche oder aus der LCL-Forwarding-Order (Tab Actual Route).

Je nach **Movement Type** des Bookings lassen sich Pick-up- und Delivery-FOs anlegen (Vor- und Nachlauf).

# Containergewicht: SOLAS und VGM

Seit 01.07.2016 setzt die IMO die SOLAS-Vorgabe durch: Ein gepackter Container wird nur verladen, wenn die **Verified Gross Mass (VGM)** rechtzeitig vorliegt.

**VGM** = Gesamtgewicht des Containers: Ware + Packmaterial + Tara. Zwei Methoden:

- gepackten Container wiegen
- Summe der gewogenen Packstücke und Ladung (inkl. Paletten, Stau- und Sicherungsmaterial) plus Tara

Die VGM gehört in die **Shipping Instructions** und geht an die nächste Partei, die den Container übernimmt.

# Luftfracht: Konsolidierungsszenarien

Air Freight Bookings sind Kapazitätsreservierungen bei Airlines und dienen in der Planung als Kapazität.

| Szenario | Wer macht Flugplanung und MAWB | HAWB |
|---|---|---|
| Gateway-Konsolidierung | Gateway (Spediteur); auch Transfer zum Flughafen | Business Units stellen HAWB zum MAWB aus |
| Business-Unit-Konsolidierung | die Business Unit selbst, kein Gateway | die BU stellt HAWB und MAWB aus |

In TM gilt: **MAWB = Air Freight Booking**, **HAWB = Forwarding Order**. Mehrere HAWB können auf einen MAWB laufen.

**Internal Co-Load:** Ein Booking von Business Unit 1 wird von einer unabhängigen Business Unit 2 für deren Forwarding Orders genutzt.

# Quiz

:::quiz
Frage: Was ist der Kern eines Freight Bookings im Vergleich zur Freight Order?
- [x] Es reserviert Kapazität auf Schiff oder Flugzeug, wie ein gekauftes Ticket
- [ ] Es ersetzt die Freight Unit in der Seefracht
- [ ] Es ist nur ein Angebot ohne Ausführungsbezug
:::

:::quiz
Frage: Was entspricht in TM in der Luftfracht dem MAWB?
- [ ] Die Forwarding Order
- [x] Das Air Freight Booking
- [ ] Die Freight Unit
:::

:::quiz
Frage: Woraus besteht die VGM?
- [ ] Nur aus dem Warengewicht
- [x] Ware + Packmaterial + Tara des Containers
- [ ] Aus dem zulässigen Gesamtgewicht des Containers
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir sind Spediteur mit mehreren Niederlassungen. Wir wollen vor der Planung bei der Reederei 10 Container für eine Abfahrt reservieren und später sehen, wie viele davon belegt sind. Mehrere kleine Kundensendungen sollen in einen vollen Container. Und unsere Luftfracht laufen über eine zentrale Gateway-Niederlassung - wie bildet TM das ab?"
:::

:::solution Musterantwort
1. **Reservieren:** See-Freight-Booking mit Kapazitätsbedarf (Equipment-Typ, Equipment-Gruppe, Containeranzahl); die Übersicht zeigt die Auslastung der reservierten Kapazität. Abfahrten über Schedules.
2. **Kleine Sendungen bündeln:** mehrere LCL-Forwarding-Orders in ein FCL-Booking konsolidieren (Cockpit, Booking-Oberfläche oder aus der LCL-FWO, Tab Actual Route); je nach Movement Type Pick-up- und Delivery-FOs dazu.
3. **Gewicht:** VGM (Ware + Packmaterial + Tara) in die Shipping Instructions, sonst wird der Container nicht verladen.
4. **Luftfracht:** Gateway-Konsolidierung: das Gateway hält das Air Freight Booking (MAWB), plant Flüge und kommuniziert mit der Airline; die Niederlassungen stellen HAWB (Forwarding Orders) zum MAWB aus.
5. **Einstellungen:** Freight Booking Type je Verkehrsträger (Define Freight Booking Types).
:::

# Quellen

- SAP Learning, Kurs S48600, Unit 6, Lektion "Creating Freight Bookings", gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "Freight Booking", gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "FCL Freight Bookings", gelesen am 10.12.2026.

## Karte
Frage: Wozu dient ein Freight Booking?
Antwort: Es reserviert Kapazität auf einem Schiff oder in einem Flugzeug und ist zugleich Beleg für die Ausführung.
Quelle: SAP Learning S48600 U6 L6; SAP-Hilfe 2025 FPS02 "Freight Booking"

## Karte
Frage: Mit welchem Vergleich grenzt SAP Freight Booking und Freight Order ab?
Antwort: Booking = Flugticket kaufen (Kapazität buchen); Freight Order = Gepäck einchecken und an Bord bringen.
Quelle: SAP Learning S48600 U6 L6

## Karte
Frage: Warum unterscheidet sich die Seefrachtplanung von der Inlandsplanung?
Antwort: Ressourcen sind knapper und fahren oft nach festen Fahrplänen; TM bildet sie mit Schedules ab.
Quelle: SAP Learning S48600 U6 L6

## Karte
Frage: Wo stehen die wichtigsten Einstellungen eines Freight Bookings?
Antwort: Im Freight Booking Type (inkl. Verkehrsträger): Freight Order Management > Freight Booking > Define Freight Booking Types.
Quelle: SAP-Hilfe 2025 FPS02 "Freight Booking"

## Karte
Frage: Was erlaubt der Stages-Tab einer See-Booking, und was nicht?
Antwort: Zusätzliche Stufen (weiterer Hafen, mehrere Vor-/Nachläufe) für Zusatzaktivitäten wie Wiegen; kein Multi-Pick-up, die FU-Stufe bleibt gleich.
Quelle: SAP-Hilfe 2025 FPS02 "Freight Booking"

## Karte
Frage: Wie reserviert man im Booking Container-Kapazität vor der Planung?
Antwort: Über den Kapazitätsbedarf, z. B. Equipment-Typ, Equipment-Gruppe und Containeranzahl; die Übersicht zeigt die Auslastung.
Quelle: SAP-Hilfe 2025 FPS02 "Freight Booking"

## Karte
Frage: Wofür dienen Freight Agreement und Version im Booking?
Antwort: Zur Kostenberechnung (Subcontracting-Daten); das Agreement-Item ist für Service Items relevant.
Quelle: SAP-Hilfe 2025 FPS02 "Freight Booking"

## Karte
Frage: Auf welche zwei Arten entsteht ein FCL-Booking?
Antwort: Aus einer FCL-Forwarding-Order (Hauptlauf) oder durch Konsolidierung mehrerer LCL-Forwarding-Orders.
Quelle: SAP-Hilfe 2025 FPS02 "FCL Freight Bookings"

## Karte
Frage: Was ist die VGM, und wie wird sie ermittelt?
Antwort: Gesamtgewicht des Containers (Ware, Packmaterial, Tara); durch Wiegen des gepackten Containers oder Summe gewogener Packstücke plus Tara.
Quelle: SAP Learning S48600 U6 L6

## Karte
Frage: Was folgt aus SOLAS für einen Container ohne VGM?
Antwort: Er wird nicht auf das Schiff verladen; die VGM muss rechtzeitig vorliegen und gehört in die Shipping Instructions.
Quelle: SAP Learning S48600 U6 L6

## Karte
Frage: Was entsprechen MAWB und HAWB in TM?
Antwort: MAWB = Air Freight Booking, HAWB = Forwarding Order.
Quelle: SAP Learning S48600 U6 L6

## Karte
Frage: Was unterscheidet Gateway- und Business-Unit-Konsolidierung?
Antwort: Gateway: Spediteur-Gateway plant Flüge, erstellt MAWB, BUs stellen HAWB aus. BU-Konsolidierung: kein Gateway, BU erstellt MAWB und HAWB selbst.
Quelle: SAP Learning S48600 U6 L6

## Karte
Frage: Was ist Internal Co-Load?
Antwort: Ein Booking einer Business Unit wird von einer anderen, unabhängigen Business Unit für deren Forwarding Orders genutzt.
Quelle: SAP Learning S48600 U6 L6
