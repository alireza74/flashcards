---
bereich: SAP TM > Prozess
lektion: P054 Advanced Shipping and Receiving (ASR)
nummer: P054
stufe: 3
quellen: SAP Learning S4TM2 U8 L3 "Advanced Shipping and Receiving"; SAP Learning S48600 U7 L2 "Integrating into Warehouse Processes"; SAP-Hilfe 2025 FPS02 "Advanced Shipping and Receiving"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du erklären, was Advanced Shipping and Receiving (ASR) von der TU-basierten Integration unterscheidet, welche neuen Objekte es bringt, welche Stammdaten nötig sind und wie der transportgetriebene Ablauf läuft.

# Was ist ASR

ASR (in U20 auf Deutsch "Erweiterter Warenannahme- und Versandprozess") ist ein integrierter End-to-End-Prozess zum Senden, Empfangen und Transportieren. Er basiert auf der **Freight Order** und nutzt **weder die EWM-TU noch das EWM-Vehicle**.

- **Mehrere Lager in einer FO:** Ein LKW kann an einem Ort laden und entladen oder an mehrere Lager desselben Orts liefern; auch für Bahn-FOs.
- **Lager im selben System:** Lean Warehouse Management (nur Lagerortebene, dafür ein Platzhalter-Lager für den Belegfluss in TM), Stock Room Management, EWM.
- **Komponenten:** TM, EWM, STRM, MM-IM und LE; für die Transportbedarfe braucht man MM und SD.
- **Partnerkommunikation:** harmonisiertes Datenmodell, EDIFACT für EDI-Nachrichten (z. B. DESADV, IFTSTA), eigene Apps und RF-Transaktionen.

:::tip
ASR und die TU-basierte Integration (P052) können parallel laufen.
:::

**Ziel:** Lieferant und Kunde haben dieselben Daten. Der Lieferant schickt die **ASN** (Advanced Shipping Notification), der Carrier das **Bordero**; damit hat der Kunde alles für einen effizienten Wareneingang.

**Multi-Pick/Multi-Drop:** Eine FO kann EWM- und IM-geführte Lagerorte enthalten, die sich einen Ladepunkt teilen. Statt getrennter Objekte für Inbound und Outbound gibt es eine FO mit mehreren Stopps.

# Neue Objekte

**Consignment Order:**

- bündelt Transportbedarfe nach Kriterien wie gleicher Quell- und Zielort, gleicher Liefertermin, gleicher Geschäftspartner
- Anlage per eingehender Nachricht oder manuell
- ihre Nummer ist die gemeinsame Referenz aller Partner
- Basis für Subcontracting, Kostenberechnung, Abrechnung mit dem Carrier und Tracking; **kein Tendering**
- hängt an **genau einer** Freight Order; eine FO kann viele Consignment Orders tragen
- kann auch an einer Container- oder Trailer-Unit hängen, deren Stage der Consignment Order entspricht

**Loading Point:** im Stammsatz als Ort angelegt, steht für eine **Gruppe von Toren**. Er ist gemeinsames Stammdatenobjekt für EWM- und Nicht-EWM-Lager. So legt man fest, welche Tore oder Lade-/Entladepunkte welche Lagerkomponente nutzt.

# Einstellungen

| Einstellung | Pflicht? |
|---|---|
| ASR am Quell- bzw. Zielort aktivieren; relevant sind Ortstyp **1003 Versandstelle** und **1200 Ladestelle** | ja |
| Ort mit Ortstyp 1200 (Loading Point) anlegen | ja |
| STRM- oder Lean-WM-Tore EWM-Toren oder Loading Points zuordnen | bei geteilten Toren und mehreren Lagerkomponenten; nicht bei reinem EWM |

In U20 hat der Freight Order Type ein eigenes Feld für ASR (ASR_SETTING) mit den Werten "Deaktivieren" (leer) und "Aktivieren" (1), aktiv z. B. bei TM07 und ZFA.

Setup Guides: SAP Note **3225241** (Basis) und **3271412** (mit GTS); Einschränkungen in Note 3289977.

# Szenarien

| Szenario | Ablauf |
|---|---|
| lagergetrieben | Auslieferung, Kommissionieren, Verpacken, **Ready for Shipping**, dann Transportplanung; Outbound startet in EWM |
| transportgetrieben, auftragsbasiert | Lieferung erst **nach** der Planung |
| transportgetrieben, lieferbasiert | Lieferung sofort, dann Planung |

Je nach Variante ist einer der beiden Belege blockiert, bis die andere Anwendung fertig ist.

# Transportgetriebener Ablauf auf Lieferbasis

1. Kundenauftrag bzw. SD-Lieferplan, Auslieferung; die **ODO** in EWM ist für die Ausführung blockiert.
2. Planung im Cockpit oder per Optimizer; dabei entsteht eine **lokale** Consignment Order.
3. Status **Ready for Warehousing** entsperrt die ODO: Kommissionieren, Verpacken, Bereitstellen.
4. Status **Ready for Shipping**: die Packstückdaten gehen an FU und FO.
5. Check-in an der Versandstelle, LKW dockt am Tor des Loading Points an, Laden per RF.
6. **Loading Finished**; spätestens jetzt legt das System die Consignment Order automatisch an.
7. Warenausgang: aktualisiert FU, FO und Consignment.
8. ASN (DESADV) auf Basis der Consignment Order; Bill of Lading drucken.
9. Abfahrt vom Tor, Check-out; die FO geht an den Carrier, der sie mit den Consignment-Referenzen an den Kunden schickt.

# Quiz

:::quiz
Frage: Worauf basiert ASR?
- [x] Auf der Freight Order, ohne EWM-TU und EWM-Vehicle
- [ ] Auf der EWM-Transporteinheit
- [ ] Auf dem ERP-Shipment
:::

:::quiz
Frage: Was gilt für die Consignment Order?
- [ ] Sie kann mehreren Freight Orders gleichzeitig zugeordnet sein
- [x] Sie hängt an genau einer FO; eine FO kann mehrere Consignment Orders tragen
- [ ] Sie ist Basis für Tendering
:::

:::quiz
Frage: Welcher Ortstyp steht für den Loading Point?
- [ ] 1003
- [x] 1200
- [ ] 1001
:::

# Szenario-Übung

:::exam Kundenfrage
"An unserem Werk gibt es ein EWM-Lager und einen Lagerort nur mit Bestandsführung. Ein LKW soll Fertigware laden und gleichzeitig Rohmaterial anliefern. Die Kunden wollen vorab eine Lieferavis per EDI."
:::

:::solution Musterantwort
1. **ASR** statt TU-Integration: eine FO mit EWM- und IM-geführten Lagerorten, Laden und Entladen am selben Ort (Multi-Pick/Multi-Drop).
2. **Stammdaten:** ASR am Ort aktivieren (Versandstelle 1003), Loading Point als Ort mit Typ 1200; IM-Lagerort mit Platzhalter-Lager (Lean WM); geteilte Tore zuordnen.
3. **Ablauf:** transportgetrieben; ODO bis zur Planung blockiert, Ready for Warehousing, Ready for Shipping, Laden per RF, Loading Finished, WA.
4. **Lieferavis:** Consignment Order als gemeinsame Referenz; ASN per DESADV auf ihrer Basis.
5. **Setup:** SAP Note 3225241 (Setup Guide).
:::

# Quellen

- SAP Learning, Kurs S4TM2, Unit 8, Lektion "Advanced Shipping and Receiving", gelesen am 10.12.2026.
- SAP Learning, Kurs S48600, Unit 7, Lektion "Integrating into Warehouse Processes", gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "Advanced Shipping and Receiving", gelesen am 10.12.2026.
- U20 Mandant 510: Domänen /SAPAPO/TM_LOCTYPE und /SCMTMS/TOR_ASR_SETTING, /SCMTMS/C_TORTY Feld ASR_SETTING, geprüft am 10.12.2026.

## Karte
Frage: Worauf basiert Advanced Shipping and Receiving und was nutzt es nicht?
Antwort: Auf der Freight Order; es nutzt weder die EWM-Transporteinheit noch das EWM-Vehicle.
Quelle: SAP Learning S4TM2 U8 L3; SAP-Hilfe 2025 FPS02 "Advanced Shipping and Receiving"

## Karte
Frage: Mit welchen Lagerlösungen im selben System arbeitet ASR?
Antwort: Lean Warehouse Management (Lagerortebene, Platzhalter-Lager), Stock Room Management, EWM.
Quelle: SAP-Hilfe 2025 FPS02 "Advanced Shipping and Receiving"

## Karte
Frage: Können ASR und die TU-basierte Integration nebeneinander laufen?
Antwort: Ja, beide Integrationen können parallel laufen.
Quelle: SAP-Hilfe 2025 FPS02 "Advanced Shipping and Receiving"

## Karte
Frage: Welche zwei Nachrichten geben dem Kunden bei ASR alles für den Wareneingang?
Antwort: Die ASN vom Lieferanten und das Bordero vom Carrier.
Quelle: SAP Learning S48600 U7 L2

## Karte
Frage: Welche zwei neuen Objekte bringt ASR?
Antwort: Consignment Order und Loading Point.
Quelle: SAP Learning S48600 U7 L2

## Karte
Frage: Nach welchen Kriterien bündelt eine Consignment Order Transportbedarfe?
Antwort: Z. B. gleicher Quell- und Zielort, gleicher Liefertermin, gleicher Geschäftspartner.
Quelle: SAP-Hilfe 2025 FPS02 "Advanced Shipping and Receiving"

## Karte
Frage: Wie viele Freight Orders kann eine Consignment Order haben?
Antwort: Genau eine; eine FO kann aber mehrere Consignment Orders tragen.
Quelle: SAP Learning S4TM2 U8 L3

## Karte
Frage: Wofür ist die Consignment Order Basis und wofür nicht?
Antwort: Basis für Subcontracting, Kostenberechnung, Abrechnung mit dem Carrier und Tracking; nicht für Tendering.
Quelle: SAP Learning S4TM2 U8 L3

## Karte
Frage: Was ist ein Loading Point?
Antwort: Ein Ort im Stammsatz, der eine Gruppe von Toren darstellt; gemeinsam nutzbar für EWM- und Nicht-EWM-Lager.
Quelle: SAP Learning S4TM2 U8 L3; SAP-Hilfe 2025 FPS02 "Advanced Shipping and Receiving"

## Karte
Frage: Welche Ortstypen sind für ASR relevant?
Antwort: 1003 Versandstelle und 1200 Ladestelle (Loading Point); ein Ort mit Typ 1200 ist Pflicht.
Quelle: SAP Learning S4TM2 U8 L3; U20 Mandant 510 Domäne /SAPAPO/TM_LOCTYPE

## Karte
Frage: Wann müssen STRM- oder Lean-WM-Tore EWM-Toren bzw. Loading Points zugeordnet werden?
Antwort: Bei geteilten Toren und mehreren Lagerkomponenten; bei reinem EWM nicht.
Quelle: SAP Learning S4TM2 U8 L3

## Karte
Frage: Welcher Status entsperrt im transportgetriebenen ASR-Ablauf die ODO?
Antwort: Ready for Warehousing; danach Kommissionieren, Verpacken, Bereitstellen.
Quelle: SAP Learning S48600 U7 L2

## Karte
Frage: Wann legt das System im transportgetriebenen ASR-Ablauf die Consignment Order spätestens an?
Antwort: Bei Loading Finished; vorher existiert sie nur als lokale Consignment Order aus der Planung.
Quelle: SAP Learning S48600 U7 L2

## Karte
Frage: Welche SAP Note ist der Setup Guide für ASR?
Antwort: 3225241 (mit GTS-Integration: 3271412).
Quelle: SAP Learning S4TM2 U8 L3
