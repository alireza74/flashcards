# Notiz P045 Freight Booking (Sitzung 18, 10.12.2026)

Quellen: K = s48600-u6-l6.txt (S48600 U6 L6 "Creating Freight Bookings"); H1 = hilfe-bb8a.txt (Freight Booking, 2025.002);
H2 = hilfe-910f.txt (FCL Freight Bookings, 2025.002). U20 nicht erreichbar (Connect-Timeout).

1. Seefracht: Ressourcen knapper als im Inland, fahren oft nach festen Fahrplaenen; Schedules in TM bilden Abfahrtstage, -zeiten, Frequenz ab. (K)
2. Freight Booking reserviert Kapazitaet auf Schiff (oder Flugzeug). Vergleich: Booking = Flugticket kaufen (Kapazitaet buchen), FO = Gepaeck einchecken und an Bord bringen. (K)
3. Intermodal: Fracht in Container/Fahrzeug ueber mehrere Verkehrstraeger (Bahn, Schiff, Lkw) ohne Umschlag der Fracht selbst beim Wechsel. (K)
4. SOLAS (IMO) ab 01.07.2016: gepackter Container wird nur verladen, wenn VGM rechtzeitig dem Kapitaen und dem Terminal vorliegt. (K)
5. VGM = Gesamtgewicht Container inkl. Ware, Packmaterial, Tara. Zwei Methoden: Container wiegen, oder Summe gewogener Packstuecke/Ladung (inkl. Paletten, Staumaterial, Sicherung) plus Tara. VGM gehoert in die Shipping Instructions; Meldung an die naechste Partei, die den Container uebernimmt. (K)
6. Luftfracht-Bookings: Kapazitaetsreservierung bei Airlines, in der Planung als Kapazitaet nutzbar. Konsolidierung: Gateway-Konsolidierung und Business-Unit-Konsolidierung. (K)
7. Gateway-Konsolidierung: Gateway (Spediteur) erhaelt Fracht mehrerer Business Units, macht Flugplanung, Kapazitaetsmanagement, (De-)Konsolidierung, MAWB, Kommunikation mit Airline, Transfer zum/vom Flughafen. BU stellt HAWB zum MAWB aus; mehrere HAWB (Forwarding Orders) auf einen MAWB (Air Freight Booking). (K)
8. Business-Unit-Konsolidierung: BU hat direkte Kundenbeziehung, konsolidiert selbst, erstellt MAWB und HAWB; kein Gateway. MAWB = Air Freight Booking in TM, HAWB = Forwarding Order. (K)
9. Internal Co-Load: Booking von BU1 wird von unabhaengiger BU2 fuer deren Forwarding Orders genutzt. (K)
10. Definition Hilfe: Auftrag, dessen Ausfuehrung ein Frachtfuehrer (z. B. Reeder) plant; enthaelt Plan der logistischen Abwicklung, z. B. feste Abfahrtszeiten. Booking ist auch Beleg fuer die tatsaechliche Ausfuehrung. (H1)
11. Wichtigste Einstellungen im Freight Booking Type inkl. Verkehrstraeger; Customizing TM > Freight Order Management > Freight Booking > Define Freight Booking Types. (H1)
12. Mit Geografie und Zeiten in der See-Booking ist Carrier Selection moeglich (unter Beruecksichtigung von Transportation Allocations). Tracking ueber SAP EM; Change Controller fuer Reaktion auf Aenderungen. (H1)
13. Eigene Oberflaechen fuer See- und Luftfracht-Bookings. (H1)
14. Stages-Tab nur bei See-Bookings: zusaetzliche Stufen (z. B. weiterer Hafen), mehrere Vor- und Nachlaufstufen moeglich; kein Multi-Pick-up, nur Orte fuer Zusatzaktivitaeten (z. B. Wiegen); FU-Stufe bleibt unveraendert. (H1)
15. Items: Mengen/Gewichte, Ware, Pick-up/Delivery-FOs, Service Orders, Gefahrgut, Siegel, Aussenhandel, House B/L (See) bzw. Air Waybill (Luft). (H1)
16. Kapazitaetsbedarf: vor der Planung Kapazitaet beim Carrier reservieren, z. B. Equipment-Typ, -Gruppe, Containeranzahl; Overview zeigt Auslastung der reservierten Kapazitaet. (H1)
17. Subcontracting: Freight Agreement, Version, Item; FA und Version fuer Kostenberechnung. Kommunikationshistorie (Nachrichten, Buchungsnummer des Carriers). Carrier-Ranking nur See-Booking. (H1)
18. FCL-Booking aus FCL-Forwarding-Order (Shipping Type FCL) fuer die Hauptlauf-Stufe, oder Konsolidierung mehrerer LCL-Forwarding-Orders in ein FCL-Booking (im Cockpit, in der Booking-Oberflaeche, aus der LCL-FWO Tab Actual Route). (H2)
19. Je nach Movement Type des FCL-Bookings Pick-up- und Delivery-FOs anlegbar. (H2)
