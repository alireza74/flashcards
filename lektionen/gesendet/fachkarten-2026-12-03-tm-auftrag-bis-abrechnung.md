---
bereich: SAP TM > Prozess
lektion: TM Auftrag bis Abrechnung (Order-based)
datum: 2026-12-03
---

## Karte
Frage: In welcher Reihenfolge laufen die 4 Schritte der order-based Transportplanung (ERP-Auftrag bis Planung)?
Antwort:
1. Auftrag in SAP ERP anlegen
2. Order-based Transportation Requirement (OTR) anlegen
3. Freight Units anlegen
4. Transportplanung durchführen
Quelle: SAP-Hilfe S/4HANA 2025 "Integration of ERP Orders"

## Karte
Frage: Was ist ein Order-based Transportation Requirement (OTR)?
Antwort: Der TM-Beleg, den TM aus einem ERP-Auftrag (z. B. Kundenauftrag) anlegt.
Erklärung: Auftragsnummer und Positionsnummern aus ERP stehen als Referenz im OTR (Kopf- bzw. Positionsebene).
Quelle: SAP-Hilfe S/4HANA 2025 "Integration of ERP Orders"

## Karte
Frage: Wie werden die Einteilungen (Schedule Lines) eines ERP-Auftrags im OTR abgebildet?
Antwort: Als Positionen vom Typ **Schedule Line** im OTR.
Quelle: SAP-Hilfe S/4HANA 2025 "Integration of ERP Orders"

## Karte
Frage: Wovon hängt ab, ob TM Freight Units automatisch beim Anlegen des OTR erzeugt oder ob der Benutzer das manuell anstößt?
Antwort: Vom Customizing der OTR-Art.
Quelle: SAP-Hilfe S/4HANA 2025 "Integration of ERP Orders"

## Karte
Frage: Welche Menge verwendet TM beim Erzeugen von Freight Units aus einem OTR?
Antwort: Angeforderte oder bestätigte Menge - je nach Customizing der OTR-Art.
Quelle: SAP-Hilfe S/4HANA 2025 "Integration of ERP Orders"

## Karte
Frage: Für welche OTR-Positionen erzeugt TM Freight Units?
Antwort: Nur für transportrelevante Positionen.
Erklärung: Bei einer Stückliste entweder nur für die Kopfposition oder nur für die Komponenten - gesteuert über die Warenbewegungsrelevanz des Materials im ERP-Customizing.
Quelle: SAP-Hilfe S/4HANA 2025 "Integration of ERP Orders"

## Karte
Frage: Was steuert die Freight Unit Building Rule (FUBR)?
Antwort: Wie TM Freight Units bildet, u. a. Konsolidierung und Split (z. B. Splitmenge).
Erklärung: Beispiel aus der Hilfe: FUBR mit Splitmenge 1.500 kg.
Quelle: SAP-Hilfe S/4HANA 2025 "Integration of ERP Orders", "Integration Based on EWM Transportation Units"

## Karte
Frage: Wann fasst TM den Bedarf mehrerer OTR-Positionen in eine Freight Unit zusammen?
Antwort: Wenn Komplettlieferung gefordert ist oder die Positionen zur selben Liefergruppe gehören.
Erklärung: Konsolidierung kann verhindert werden, z. B. wenn Auftragszusammenführung nicht erlaubt ist (Inkompatibilitäten).
Quelle: SAP-Hilfe S/4HANA 2025 "Integration of ERP Orders"

## Karte
Frage: Können in der TM-Planung Freight Units aus OTRs mit unterschiedlichen ERP-Auftragsarten zusammengefasst werden?
Antwort: Ja, z. B. Bestellung und Kundenauftrag.
Quelle: SAP-Hilfe S/4HANA 2025 "Integration of ERP Orders"

## Karte
Frage: Welche 2 Wege der Durchführung gibt es bei der Transportplanung in TM?
Antwort:
- mit eigenen Ressourcen
- per Tendering und Subcontracting (Frachtführer)
Quelle: SAP-Hilfe S/4HANA 2025 "Integration of ERP Orders"

## Karte
Frage: In welcher Fiori-App sieht man die Übersicht order-based Freight Orders?
Antwort: **Transportation Cockpit**
Quelle: SAP-Hilfe S/4HANA 2025 "Integration of ERP Orders"

## Karte
Bereich: SAP TM > Abrechnung
Frage: Welche 2 MM-Belege entstehen beim Buchen eines Freight Settlement Document (FSD)?
Antwort:
- Service-Bestellung (Purchase Order for Services)
- Leistungserfassungsblatt (Service Entry Sheet, SES)
Erklärung: Die Werte der TM-Kostenzeilen (Charge Lines) werden in diese Belege übernommen.
Quelle: SAP-Hilfe S/4HANA 2025 "Freight Settlement Document"

## Karte
Bereich: SAP TM > Abrechnung
Frage: Welcher TM-Beleg verbindet TM mit MM bei der Frachtkostenabrechnung?
Antwort: Freight Settlement Document (FSD)
Quelle: SAP-Hilfe S/4HANA 2025 "Freight Settlement Document"

## Karte
Bereich: SAP TM > Abrechnung
Frage: Was muss in MM rückgängig gemacht werden, wenn ein Freight Settlement Document storniert wird?
Antwort: Service-Bestellung, Leistungserfassungsblatt (SES) und Abgrenzungsbuchung.
Quelle: SAP-Hilfe S/4HANA 2025 "Reversing a Freight Settlement Document"
