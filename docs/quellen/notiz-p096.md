# Notiz P096 Fallstudie See-/Luftfracht mit Booking (11.12.2026)

Keine neuen Fakten. Quellen: Musterantworten und Karten von P015, P031, P034, P045, P046, P048, P061, P076, P079
(gesendete in `lektionen/gesendet/`, P061-P079 in `lektionen/`).

Fallstudie: Exporteur, Container Werk -> Hamburg -> Kapstadt (Seefracht), dazu Luftfracht ueber ein Gateway.

Zuordnung Schritt -> Lektionen:
1. Netz und Abfahrten: Standardroute mit Umschlaglokation, Ocean Carrier Schedule, Sailing Schedule mit Referenz, Abfahrtsregel, Fahrplanart: P015
2. Belege: Stufen auf FU-Ebene, Ocean Freight Booking (Hauptlauf), Road Freight Orders (Vor-/Nachlauf), Container Unit, CFS, Pickup-FO-Art in der Booking-Art, nur sequenzielle Stufen: P031, P034, P045
3. Kapazitaet und Konsolidierung: Kapazitaetsbedarf (Equipment-Typ, -Gruppe, Anzahl), LCL in FCL, VGM/SOLAS: P045
4. Frachtfuehrer und Zusatzleistungen: nur Carrier Selection (kein Tendering), nur Transportation Allocations; Service Order aus dem Booking, Service Item, FSD zur Service Order: P034, P046, P048
5. Kosten und Abrechnung: jeder Beleg fragt Kostenberechnung an, Freight Agreement + Version im Booking, FSD meist aus FO/FB kopiert, Credit Memo vs. Charge Correction Advice: P045, P061, P076, P079
6. Luftfracht: MAWB = Air Freight Booking, HAWB = Forwarding Order, Gateway- vs. BU-Konsolidierung, Internal Co-Load, Carrier Flight Schedule / Master Flight Schedule, `/SCMTMS/SCH_UPLOAD`: P015, P045

Quiz: P034/P046 (kein Tendering beim Booking), P079 (Charge Correction Advice bei Luft).
