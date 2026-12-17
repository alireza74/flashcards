# Notiz P068 Frachtvereinbarung (11.12.2026)

Quelle: K = s4tm3-u2-l6.txt (S4TM3 U2 L6 "Creating Freight Agreements"), Inhalt ab Z. 66.

1. Agreements sind die Basis fuer die Berechnung von Transportkosten; eine oder mehrere Parteien. (K)
2. Forwarding Agreement (FWA): Kosten, die dem Kunden berechnet werden; Freight Agreement (FA): Kosten, die der Carrier einem berechnet. (K)
3. Internal Agreement (IA): Kosten zwischen Organisationen desselben Buchungskreises und zwischen Organisationen verschiedener Buchungskreise derselben Firma. (K)
4. Service Agreement = Art Freight Agreement, enthaelt nur Service Types oder Service Products. (K)
5. Organisationseinheiten bestimmen Zustaendigkeiten (z. B. Genehmigung) und Berechtigungen; Aufteilung Sales/Purchasing und Planning/Execution; Forwarding House = Geschaeftseinheit (LSP), alle Funktionen. (K)
6. Sales Organization steht in Forwarding Documents, OTR, DTR, Forwarding Settlement Documents. (K)
7. Purchasing Organization steht in Freight Orders, Freight Bookings, Service Orders, Freight Settlement Documents. (K)
8. Vertragsdaten: Organisationseinheit, beteiligte Parteien (z. B. Auftraggeber, Carrier), Zahlungsbedingungen, Gueltigkeitsdaten. (K)
9. Findung der Agreement nach Organisation, Business Partner, Gueltigkeit, Vorbedingungen; meist Purchasing Organization + Business Partner (Carrier bei FA, Kunde bei FWA). (K)
10. Im Customizing Freight Agreement Type: ein oder mehrere Partner erlaubt, z. B. eine FA mit einem Carrier fuer mehrere Purchasing Organizations. (K)
11. Manuelle Auswahl moeglich: dazu Agreement Determination Type im Calculation Profile auf 'Display All Agreements' (U3 L2). (K)
12. FWA = langfristiger Vertrag mit Kunde (Verkauf von Transportleistungen); FA = langfristiger Vertrag mit Carrier (Einkauf). (K)
13. Beim Konfigurieren logistisches Modell pruefen: Purchasing Organizations, Business Partner, Geschaeftsregeln (z. B. geplantes oder tatsaechliches Versanddatum) beeinflussen die Pflege. (K)
14. Standard-Findungsregel: FA nach Purchasing Organization und Carrier; FWA nach Sales Organization und Kunde; komplexe Regeln per BRF+-Condition. (K)
15. Agreement Type (Customizing), Einstellungen: Vorbedingungen in der Agreement (z. B. Transportation Mode, Service Level); Text Schema fuer Notizen; Default Calculation Sheet Template; Direct Shipment Order Scheduling Type; Display Time Determination Type (Zeit editierbar oder nur Anzeige); External Delivery Date Determination Rule; Multiple Parties Allowed; Departure-, Transit-, Arrival-Kalender; Allocation Type fuer Transportation Allocation; Change Document Reiter. (K)

Hinweis: Kurs schreibt in Z. 25 'Display All Agreements', in U3 L2 'Determine All Agreements' - in der Lektion den Namen aus U3 L2 nicht festlegen, nur "alle anzeigen".

U20 Mandant 510 (11.12.2026, Nachtrag):
16. Agreement Determination Type = Feld MULTIPLE_AGREEMENT (Domaene /SCMTMS/AGREEMENT_DET) im Berechnungsprofil /SCMTMS/C_CAPR; Festwerte: MAX Maximale Kosten, MIN Minimale Kosten, MULTIPLE Alle Vereinbarungen anzeigen. (U20 DD07T)
