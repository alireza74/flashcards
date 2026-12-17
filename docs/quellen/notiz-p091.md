# Notiz P091 Analytics in TM (11.12.2026)

Quellen: `hilfe-629c.txt` (SAP-Hilfe "Analytics", S/4HANA 2025 FPS02, loio 629c30be88ce47d5ab247d37e533c6e0); `s4tm3-u6-l2.txt` (S4TM3 U6 L2);
`s4tm2-u7-l1.txt` (S4TM2 U7 L1); `s4tm2-u8-l5.txt` (S4TM2 U8 L5).

1. TM-Analytics liefert Apps namens Overview Pages (OVP) mit KPIs fuer das operative Geschaeft; jede OVP zeigt einen anderen TM-Bereich (z. B. Freight Booking, Freight Order, Tendering, Business Share). (Hilfe)
2. Eine OVP besteht aus Cards (wie Kacheln), je Card ein oder mehrere KPIs. Cards sind nur lesbar: keine Eingabe, keine Abfragen oder Suchen. Darstellung als Liste, Tabelle oder Diagramm; manche Cards Zusammenfassung mit Drill-down bis zu Einzelvorgaengen. (Hilfe)
3. Diagramm-Cards (Linie, Blase): Klick auf den Kopf -> Detailsicht ungefiltert; Klick auf einen Datenpunkt -> Detailsicht gefiltert auf diesen Punkt. (Hilfe)
4. Alle Cards zeigen Daten in Echtzeit; hilft, Verzoegerungen und Engpaesse zu erkennen. Cards lassen sich in Groesse und Reihenfolge anpassen. (Hilfe)
5. Jede OVP basiert auf einem oder mehreren CDS-Views; Aufruf der OVPs ueber das Fiori Launchpad. (Hilfe)
6. Detailsicht (Detailed View): Klick auf Card-Kopf oder Zeile; Zusammenfassung als Donut-, Balken- und Liniendiagramm plus Tabelle der TM-Belege; aus der Tabelle direkt in den Beleg (z. B. Freight Order, Freight Booking) springen und ihn aendern. Detailsichten sind ebenfalls nur lesbar. (Hilfe)
7. Manche OVPs haben zwei Detailsichten. Beispiel Cost Analysis: Card "Invoicing Block Analysis" -> Transportation Invoice Blocked; alle anderen Cards -> Transportation Costs. (Hilfe)
8. CDS-View = Query View, SQL-Abfrage auf die Datenbank. Die CDS-Views hinter den OVPs sind Top-Level-Views (Consumption Views), die weitere CDS-Views enthalten; bestehen aus Kennzahlen und Merkmalen (key figures, attributes). Zugriff braucht passende Berechtigungsobjekte. (Hilfe)
9. OVPs, Detailsichten, CDS-Views (Hilfe, Tabelle):
   - Allocation Analysis -> Transportation Allocation -> C_TranspAllocComplianceQ
   - Business Share Analysis -> Business Share -> C_BusinessShareComplianceQ
   - Cost Analysis -> Transportation Costs, Transportation Invoice Blocked -> C_FreightSettlementCostQ, C_TranspOrdInvcgBlockStsQ
   - Freight Booking Execution Monitoring -> Freight Booking Execution, Freight Booking Execution Status -> C_FrtBkgExecutionQuery, C_FrtBkgExecutionStsQ
   - Freight Booking Quantity Analysis -> Freight Booking Quantity -> C_FrtBkgQuantityQuery
   - Freight Order Execution Monitoring -> Freight Order Execution, Freight Order Execution Status -> C_FrtOrdExecutionQuery, C_FrtOrdExecutionStsQ
   - Freight Order Quantity Analysis -> Freight Order Quantity -> C_FrtOrdQuantityQuery
   - Tendering Analysis -> Tendering -> C_TenderingQuery
10. SAP liefert Zeitfilter fuer alle CDS-Views hinter OVPs und Analytical List Pages (ALP): aktueller und vorheriger Monat, rollierend zwei Monate. Aendern per Metadata Extensions; SAP Note 2779334. (Hilfe)
11. Je Fiori-ID des Analytics-Bereichs muss der OData-Service im Gateway aktiviert sein; Liste der Bereiche und IDs in der SAP-Hilfe unter "Analytics". (S4TM3 U6 L2)
12. SAP-Analytics-Werkzeuge koennen historische Transportmengen fuer die Bedarfsermittlung im Frachteinkauf auswerten; fuer den SFP-Prozess nicht Pflicht. (S4TM3 U6 L2)
13. Allocation Type hat das Feld BW Relevance: ob die Allocation-Art fuer Analytics auf Basis SAP BW relevant ist. (S4TM2 U7 L1)
14. SAP Event Management kann an SAP BW angebunden werden, um Transportauswertungen zu unterstuetzen. (S4TM2 U8 L5)

Nicht aufgenommen: Inhalte der einzelnen Cards/KPIs je OVP (nicht im Cache); App-IDs; U20-Pruefung der CDS-Views (U20 nicht verbunden).
