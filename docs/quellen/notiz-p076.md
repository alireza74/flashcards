# Notiz P076 Freight Settlement Document anlegen (11.12.2026)

Quellen: A = S48600 U8 L3 "Settling Freight Charges" (`s48600-u8-l3.txt`), B = S4TM3 U4 L1 "Creating Freight Settlement Documents" (`s4tm3-u4-l1.txt`). U20 in dieser Sitzung nicht verbunden.

1. FSD = Geschaeftsbeleg, der die Transportkosten aus TM uebernimmt und nach MM gebucht wird; dort entstehen Bestellung (PO) und Leistungserfassungsblatt (SES), gegen die die Rechnung des Carriers geprueft wird. (A, B)
2. Rechnungspruefung in MM mit `MIRO` (Logistik-Rechnungspruefung); bei ERS (Self-Billing) beruht die automatisch erzeugte Rechnung auf den FSD-Daten. (B)
3. Kosten werden in TM auf Basis Freight Order, Service Order oder Freight Booking berechnet; die eigentliche Rechnungspruefung findet in MM statt. (A, B)
4. Abrechnung umfasst: (a) Kosten an FI uebergeben -> Rueckstellungen (accruals), Zuordnung zu CO-Objekt; (b) Abrechnung mit dem Carrier: Verbindlichkeit buchen, Rueckstellungen aufloesen. (A, B)
5. Vor Uebergabe an FI muessen Leistungen erfasst und abgenommen sein; das SES erzeugt das System automatisch aus einer Bestellung fuer externe Dienstleistungen. Vor Abrechnung mit Carrier: Rechnung (manuelle Rechnungspruefung) oder Gutschrift (Gutschriftsverfahren). (A, B)
6. Einzel-FSD fuer eine FO, Service Order oder FB; Sammel-FSD fuer mehrere FOs/FBs; mehrere FSDs gleichzeitig moeglich. (A, B)
7. Inhalt FSD: Allgemeine Daten (Belegart, Einkaufsorganisation, Zahlungsbedingungen, Belegwaehrung), Geschaeftspartner (Rechnungssteller, Zahlungsempfaenger, weitere; manuell oder automatisch), Orders (abgerechnete Belege/Positionen), Charges (je FSD-Position Reiter Charges mit den abrechnungsrelevanten Kosten). (A, B)
8. Kosten im FSD: meist aus FO/FB kopiert, oder neue Kostenberechnung auf Basis Freight Agreement; manuell aenderbar. FSD online oder im Batch. (A, B)
9. Anlegewege: aus Arbeitsvorrat / Belegübersicht / Freight Settlement Overview (Einzel oder Sammel); direkt aus den Apps FO/FB; Teil-FSD fuer bereits abgerechnete Belege; Massenanlage per Batch-Report. (B; A ohne Teil-FSD)
10. Reports: `/SCMTMS/SFIR_CREATE_BATCH` Anlegen von FSDs, `/SCMTMS/SFIR_TRANSFER_BATCH` Buchen von FSDs nach MM. (B)
11. Buchung nach MM per Background RFC; bei Side-by-Side ueber die Exchange Infrastructure. (B)
12. Teil-FSD: Fakturierungsstatus der FO wechselt von Completely Invoiced auf Partially Invoiced, bevor das zusaetzliche FSD entsteht. Kosten zu abgerechneter FO hinzufuegen geht, entfernen nicht. (B)
13. Entfernen nicht moeglich -> Gutschrift (credit memo) auf Basis des FSD. (A)
14. Customizing-Logik: die Belegart der FO/FB bestimmt die FSD-Art; die Einkaufsorganisation in FO/FB bestimmt das Settlement Profile. (A)
15. PO und SES dienen nur technisch zum Buchen der Rueckstellungen. SES = Liste der Leistungen des Lieferanten zu einer PO mit Beschreibung, Mengen, Werten. (A)

U20 Mandant 510 (Nachtrag 11.12.2026): FSD-Arten in Tabelle `/SCMTMS/C_SFIR_T`; Reports `/SCMTMS/SFIR_CREATE_BATCH` und `/SCMTMS/SFIR_TRANSFER_BATCH` vorhanden (Paket /SCMTMS/BATCH).
