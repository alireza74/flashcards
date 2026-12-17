# Notiz P089 Customizing-Landkarte Belegarten (11.12.2026)

Quellen: H1 = SAP-Hilfe S/4HANA 2025 "Configuration of Printing" (loio 50de5edffd994c9586b69e7158fd50de);
H2 = SAP-Hilfe S/4HANA 2025 "Settings for the Forwarding Order" (loio 0cd3a71d629a435696455f60f7d5e984);
sonst fruehere Notizen (Nummer genannt). U20 nicht verbunden (Connect-Timeout).

1. Belegarten-Pfade (H1): Forwarding Order: Forwarding Order Management > Forwarding Order > Define Forwarding Order Types; Forwarding Quotation: Forwarding Order Management > Forwarding Quotation > Define Forwarding Quotation Types; Freight Order: Freight Order Management > Freight Order > Define Freight Order Types; Freight Booking: Freight Order Management > Freight Booking > Define Freight Booking Types; Container Unit: Freight Order Management > Transportation Unit > Define Transportation Unit Types; FSD: Settlement > Freight Settlement > Define Freight Settlement Document Types; Forwarding SD: Settlement > Forwarding Settlement > Define Forwarding Settlement Document Types; Credit Memos: Settlement > Forwarding/Freight Settlement > Define Credit Memo Reason Codes and Types for Forwarding/Freight SDs.
2. Freight Unit Types: Planning > Freight Unit > Define Freight Unit Types; Service Order Types: Freight Order Management > Service Order > Define ... Types (notiz-p030 Fakt 9).
3. OTR/DTR-Typen nur bei External TM System Integration: Integration > Logistics Integration > External TM System Integration > ... > Define ... Types (notiz-p023 Fakt 10).
4. Aktionsprofile (H1) werden den Belegarten zugeordnet: /SCMTMS/TOR_PRINT_ROAD (u. a. Frachtbrief, Ladeliste, Transportetiketten), /SCMTMS/TOR_PRINT_AIR, /SCMTMS/TOR_PRINT_SEA, /SCMTMS/TOR_PRINT_RAIL, /SCMTMS/TRQ_FWO_PRINT (Speditionsauftrag und Auftragsbestaetigung), /SCMTMS/TRQ_FWQ_PRINT (Forwarding Quotation), /SCMTMS/SFIR_PRINT (Pro-forma Supplier Freight Invoice Request, Dispute Case), /SCMTMS/CFIR_PRINT (Pro-forma Customer Freight Invoice Request), /SCMTMS/FAG_PRINT (Forwarding, Freight und Internal Agreement), /SCMTMS/CM_PRINT (Credit Memo).
5. Tabellen: TOR-Arten (FO, FB, FU, TU, SO, TC) in /SCMTMS/C_TORTY, Feld CAT (notiz-p031 Fakt 16, notiz-p053); TRQ-Arten in /SCMTMS/C_TRQTY (notiz-t042), z. B. Speditionsauftragsart FWDS (Karte T064).
6. FwO-Art (H2): Profile zuordnen: Planning Profile, Output Profile, Dangerous Goods Profile, Partner Determination Profile; ausserdem FUB-Regel oder Bedingung.
7. FwO-Art Vorschlagswerte (H2): Verkehrsart (air, sea, land), Default Shipping Type, Traffic Direction, Sales Organization.
8. FwO-Art Funktionen (H2): automatische Bestaetigung; automatische FU-Bildung; Approval Workflow und Credit Limit Check; Charge Calculation und Internal Charge Calculation an/aus und automatisch; Forwarding Settlement und Internal Settlement an/aus; prozessspezifische Parameter (z. B. AWB-Typ, Air Cargo Security Check); Change Tracking.
9. FwO-Art steuert die Oberflaeche: Eingabefelder und Menues passend zur Verkehrsart; Gefahrgutdaten an den Positionen nur, wenn ein Dangerous Goods Profile der FwO-Art zugeordnet ist (H2).
10. FUB-Regel in der FwO-Art per Condition; manuell im FwO-UI eingegebene FUB-Regel uebersteuert die Condition (notiz-t059 Fakt 9).
11. OTR-Typ: FUB-Regel, FUB-Regel-Bedingung, automatische FU-Bildung (notiz-p023 Fakt 10).
12. FUB-Regel bestimmt FU-Typ, TU-Typ oder FO-Typ, direkt oder per Bedingung (notiz-p049 Fakt 4, notiz-p025 Fakt 14).
13. FO-Art: manuell waehlt der Nutzer, aus der Planung ermittelt das System sie laut Customizing (notiz-p034 Fakt 7).
14. FB-Art kann Pickup- und Delivery-FO-Art fuer Vor-/Nachlauf festlegen (notiz-p034 Fakt 12).
15. FO-/FB-Art Kosten und Abrechnung: Enable Charge Calculation (notiz-p069 Fakt 13/17); FSD-Art zuordnen und Abrechnung freigeben (notiz-p077 Fakt 18); fuer Kostenverteilung aktivieren (notiz-p087 Fakt 17); Event Profile (notiz-p073 Fakt 17, auch FwO-Art).
