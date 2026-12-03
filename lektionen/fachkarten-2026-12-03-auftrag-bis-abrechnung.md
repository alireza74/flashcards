---
bereich: SAP TM > Prozess
lektion: P01 Auftrag bis Frachtabrechnung
datum: 2026-12-03
---

## Karte
Frage: Was ist eine **Freight Unit** in SAP TM?
Antwort: Eine Menge Waren, die über die gesamte Transportkette zusammen transportiert wird.
Erklärung: Eine Freight Unit kann Transportbedingungen für die Planung enthalten.
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Freight Unit"

## Karte
Frage: Welche 2 Integrationsarten gibt es zwischen Auftrag/Lieferung und TM?
Antwort:
- lieferbasiert (delivery-based)
- auftragsbasiert (order-based)
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Integration with Transportation Management"

## Karte
Frage: Wie läuft die **lieferbasierte** Integration mit TM ab?
Antwort:
1. Kunden- oder Bestellung anlegen
2. Lieferung anlegen (normale Lieferabwicklung)
3. Lieferung geht an TM
4. TM erzeugt Freight Units und plant
5. TM führt aus und meldet Status zurück
Erklärung: Die Lieferabwicklung steuert den Prozess; TM plant für bereits vorhandene Lieferungen.
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Integration with Transportation Management"

## Karte
Frage: Wie läuft die **auftragsbasierte** Integration mit TM ab?
Antwort:
1. Kunden- oder Bestellung anlegen
2. Auftrag geht an TM
3. TM erzeugt Freight Units und plant
4. TM erzeugt die Lieferungen nach dem Planungsergebnis
5. Lieferinfos gehen zur Ausführung zurück an TM
Erklärung: Hier steuert die TM-Planung die Lieferungserstellung (Liefertermine und Gruppierung nach Ressourcen und Transportdauern).
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Integration with Transportation Management"

## Karte
Frage: Welche Integrationsart mit TM braucht eine Lizenz für Advanced Transportation Management?
Antwort: Die auftragsbasierte Integration.
Erklärung: Die lieferbasierte Integration geht mit Basic Shipping oder mit Advanced TM.
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Integration with Transportation Management"

## Karte
Frage: Wofür stehen **OTR** und **DTR** in SAP TM?
Antwort:
- OTR = Order-based Transportation Requirement (auftragsbasierte Transportanforderung)
- DTR = Delivery-based Transportation Requirement (lieferbasierte Transportanforderung)
Erklärung: Es sind TM-Objekte; in der Lieferabwicklung sind sie nicht sichtbar.
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Integration with Transportation Management"

## Karte
Frage: Entstehen bei **Embedded TM** aus Aufträgen und Lieferungen OTR/DTR?
Antwort: Nein. In Embedded TM erzeugen Aufträge und Lieferungen die Freight Units direkt, ohne TRQ, OTR oder DTR.
Erklärung: OTR/DTR gehören zum Side-by-Side-Betrieb mit Datenreplikation. Stand laut Hilfe zu S/4HANA 2025 FPS02 - im eigenen Release prüfen.
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Integration with Transportation Management"

## Karte
Frage: Was ist der Unterschied zwischen **Embedded** und **Side-by-Side** TM?
Antwort:
- Embedded: TM läuft in derselben S/4HANA-Instanz, Integration direkt, keine Replikation
- Side-by-Side: TM läuft in einer eigenen Instanz, Aufträge/Lieferungen gehen per Webservice-Nachricht dorthin, Daten werden repliziert
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Integration with Transportation Management"

## Karte
Frage: Was erzeugt die **VSR-Optimierung** in SAP TM?
Antwort: Einen Transportplan aus geplanten Freight Orders.
Erklärung: Eingangsdaten sind die Freight Units und die Kapazitäten. Der Optimierer fügt die Freight Units Schritt für Schritt in den Plan ein.
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "VSR Optimization"

## Karte
Frage: Wo kann man in SAP TM einen Frachtführer **manuell** zuordnen?
Antwort: Im Transportation Cockpit.
Erklärung: Möglich für Freight Units, Freight Orders und Freight Bookings.
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Definition of Carriers"

## Karte
Frage: Was ist ein **Freight Settlement Document** (FSD)?
Antwort: Der Beleg, mit dem die Frachtkosten-Rückstellungen gebucht werden und der die Grundlage der Rechnungsprüfung in MM ist.
Erklärung: Gilt für Freight Orders, Freight Bookings und Service Orders. Die Kosten selbst werden in TM am Frachtbeleg berechnet.
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Freight Settlement Document"

## Karte
Frage: Welche MM-Belege entstehen, wenn ein Freight Settlement Document gebucht wird?
Antwort:
- Bestellung für Dienstleistungen (PO)
- Leistungserfassungsblatt (Service Entry Sheet, SES)
Erklärung: Die Werte kommen aus den TM-Kostenzeilen. Das SES wird gleich mit bestätigt; das erzeugt die Finanzbuchungen für die Frachtkosten.
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Freight Settlement Document"

## Karte
Frage: Wogegen prüft die Logistik-Rechnungsprüfung in MM eine Frachtrechnung?
Antwort: Gegen die Daten, die aus dem Freight Settlement Document nach MM übertragen wurden.
Erklärung: Auch bei der automatischen Gutschrift (Evaluated Receipt Settlement) beruht die Rechnung auf diesen Daten.
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Freight Settlement Document"

## Karte
Frage: Was ist der Unterschied zwischen einem **Einzel**- und einem **Sammel**-Freight-Settlement-Document?
Antwort:
- Einzel: für genau eine Freight Order, Service Order oder ein Freight Booking
- Sammel: für mehrere Freight Orders oder Freight Bookings
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Freight Settlement Document"

## Karte
Frage: Was bedeutet der Lebenszyklus-Status **Posted** am Freight Settlement Document?
Antwort: Das FSD wurde erfolgreich gebucht; Bestellung (PO) und Leistungserfassungsblatt (SES) sind in MM angelegt.
Erklärung: Danach folgt "Invoice Verified", sobald mindestens eine Rechnung gegen das FSD in MM gebucht ist.
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Freight Settlement Document"

## Karte
Frage: Wo sieht man, warum das Buchen eines Freight Settlement Documents nach MM fehlgeschlagen ist?
Antwort: Auf der Registerkarte **Application Log** (Anwendungsprotokoll) im Freight Settlement Document.
Erklärung: Der Bestätigungsstatus zeigt die Art des Fehlers, z. B. "Purchase Order Creation Failed" oder "SES Creation Failed".
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Freight Settlement Document"

## Karte
Frage: Welche Stammdaten nutzt TM für die Berechnung der Transportkosten, und wie kommen sie in den Auftrag?
Antwort: Kalkulationsblätter (Calculation Sheets) und Ratentabellen (Rate Tables); eingebunden über die Frachtvereinbarung (Freight Agreement).
Quelle: SAP-Hilfe S/4HANA 2025 FPS02, "Freight Settlement Document" (Abschnitt Integration)
