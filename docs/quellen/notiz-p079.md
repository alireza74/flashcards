# Notiz P079 Frachtkosten korrigieren (11.12.2026)

Quelle: S4TM3 U4 L4 "Correcting Freight Charges" (`s4tm3-u4-l4.txt`). U20 nicht verbunden.

1. Nach Buchung eines FSD: weichen die tatsaechlichen Kosten ab, korrigiert ein Charge-Correction-Beleg die Differenz.
2. Zwei Korrekturbelege: Credit Memo (CM) und Charge Correction Advice (CCA).
3. CM fuer alle Verkehrsarten ausser Luft; bei Luftfracht (Freight Booking) CCA. Beide sind FSDs einer bestimmten Kategorie; Kategorie in der FSD-Art.
4. CM und CCA sind FSD-Arten -> muessen nach MM gemappt werden, Integrations-Customizing wie beim Buchen des FSD.
5. CM = Gutschrift vom Carrier bei Ueberzahlung; Bezug FO, FB oder Service Order.
6. Ueberberechnung (overcharge): Carrier fordert mehr als geplant (ueber Toleranz); man verlangt weniger als der Carrier berechnet/erwartet; man erwartet Gutschrift fuer zu viel Gezahltes; Storno einer falsch berechneten Position.
7. CM fuer einzelne FO/FB/Service Order mit Bezug auf FSD bzw. FSD-Positionen (bei Sammelabrechnung); Zugriff und Anlage ueber die Uebersicht der FSDs. System zeigt den bereits abgerechneten Betrag.
8. Automatischer Change Process: System nutzt bestehendes FSD fuer CM; erlaubt grosse Aenderungen (Agreement, Calculation Sheet, Kostenzeile hinzu/weg).
9. Beispiel "Reverse and Repost with new FSD": FO 2000 USD, voll abgerechnet (FSD, PO, SES). Rabatt -> 1800 USD, FO Over Invoiced. CM storniert FSD, gebucht nach MM: neue PO und SES mit Retourenkennzeichen. Neues FSD 1800 USD, neue PO und SES; FO wieder Completely Invoiced. Ergebnis: 2 FSD, 1 CM, 3 SES.
10. CM nur fuer voll abgerechnete Belege mit Status Accruals Posted.
11. Customizing: TM > Settlement > Freight Settlement > Define Credit Memo Reason Codes and Types for Freight SDs (Arten und Grundcodes).
12. Einstellung Influence Invoicing Status an der Default-CM-Art: CM bestimmt Fakturierungsstatus von FO/FB/Service Order mit.
13. Einstellung Automatically Propose Credit Amount: System uebernimmt Restgutschriftsbetrag in den CM.
14. Rechnungspruefung CM: `MIRO`, Gutschrift waehlen, FO eingeben, Betrag, buchen.
15. Freight Dispute Management: Klaerung von Abweichungen in Logistikmengen und Kosten in FO/FB zwischen Carrier/LSP und Auftraggeber.
16. Erwartete Kosten auf SAP Business Network for Logistics; Carrier prueft, kann Dispute anlegen: Mengen (Gewicht, Volumen, Strecke) oder Kosten (USD oder Stunden).
17. Auch zwischen LSP und Carrier oder Carrier und Subunternehmer.
18. FO: Dispute in BN4L auf Basis eingereichter Rechnungen; Shipper-Sicht in TM oder BN4L. FO und Ocean-FB: Rechnung per Web UI oder API; Ocean-FB-Dispute im S/4HANA des Shippers. Self-Billing: Dispute in BN4L oder S/4HANA.
19. Beispiele: automatische Toleranz-Annahme (5500 statt 5000 kg, 500 -> 550 USD, automatisch genehmigt); ungeplante Kosten (Detention/Demurrage, Toleranz greift nicht, Workflow, manuell genehmigt); geaenderte Rate (Gegenvorschlag, ggf. zweite Runde); manuelle Kosten aus Agreement (100 USD/h, 4 h = 400 USD; Dispute auf QTY, RATE oder beides, nicht Price per unit); Ablehnung (Carrier akzeptiert oder schlaegt neuen Betrag vor); gemischt.

U20 Mandant 510 (Nachtrag 11.12.2026): Domaene /SCMTMS/ERP_UPD_STRATEGY_4_FDI (Feld ERP_UPD_STRATEGY in /SCMTMS/C_FCP) Wert 03 = "Reverse and Repost with New FSD"; Alternative 02 = "Create New FSD for Delta Amount".
