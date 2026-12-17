# Notiz P054 Advanced Shipping and Receiving (Sitzung 22, 10.12.2026)

Quellen: K1 = s4tm2-u8-l3.txt (S4TM2 U8 L3 "Advanced Shipping and Receiving"); K2 = s48600-u7-l2.txt (S48600 U7 L2); H = hilfe-65c4.txt (Hilfe 2025.002 "Advanced Shipping and Receiving"); U = U20 510.

1. ASR: integrierter End-to-End-Prozess zum Senden, Empfangen, Transportieren; basiert auf der FO, nutzt weder EWM-TU noch EWM-Vehicle. (K1, H)
2. Gemischte und Multi-Warehouse-Szenarien in einer FO; Lade- und Entladeaktivitaeten am selben Ort; auch fuer Bahn-FOs. (H)
3. FO-basierte (ASR) und TU-basierte Integration koennen parallel laufen. (K1, H)
4. Lager im selben System: Lean WM (nur Lagerortebene, Platzhalter-Lager fuer den Belegfluss in TM), Stock Room Management, EWM. (K1, H)
5. Komponenten: TM, EWM, STRM, MM-IM, LE; MM und SD fuer Transportbedarfe noetig. (H)
6. Kommunikation: harmonisiertes Datenmodell, EDIFACT fuer EDI, eigene Apps und RF-Transaktionen. (H) EDI-Standards DESADV, IFTSTA. (K2)
7. Ziel: Lieferant und Kunde mit gleichen Daten; ASN vom Lieferanten, Bordero vom Carrier -> Kunde hat alles fuer den WE. (K2)
8. Multi-Pick/Multi-Drop: FO mit EWM- und IM-Lagerorten, gemeinsamer Ladepunkt; derselbe LKW laedt und entlaedt am selben Ort; keine getrennten Objekte fuer Inbound und Outbound. (K1, K2)
9. Neue Objekte: Consignment (Order) und Loading Point. (K2)
10. Consignment Order: buendelt Transportbedarfe nach Kriterien wie gleicher Quell-/Zielort, gleicher Liefertermin, gleicher Partner; Anlage per Inbound-Nachricht oder manuell. (H) ID als gemeinsame Referenz aller Partner; Basis fuer Subcontracting, Kosten, Abrechnung mit Carrier, Tracking; kein Tendering. Eine CO an genau eine FO, eine FO mit vielen COs; CO auch an Container-/Trailer-Unit mit entsprechender Stage. (K1)
11. Loading Point: im Stammsatz als Ort definiert, Gruppe von Toren; gemeinsames Stammdatenobjekt fuer EWM- und Nicht-EWM-Lager. (K1, K2, H)
12. Einstellungen: ASR am Quell-/Zielort aktivieren; Ortstyp 1003 Versandstelle und 1200 Ladestelle relevant; Ort mit Typ 1200 Pflicht; STRM-/Lean-WM-Tore EWM-Toren oder Loading Points zuordnen - Pflicht bei geteilten Toren und mehreren Lagerkomponenten, nicht bei reinem EWM. (K1) U20: Domaene /SAPAPO/TM_LOCTYPE 1003 Versandstelle, 1200 Ladestelle. (U)
13. Szenarien: lagergetrieben (Auslieferung, Kommissionieren, Verpacken, Ready for Shipping, dann Planung; Outbound-Start in EWM, H); transportgetrieben auftragsbasiert (Lieferung nach Planung) oder lieferbasiert (Lieferung sofort); danach wie lagergetrieben. (K1) Je nach Variante ist ein Beleg blockiert, bis die andere Anwendung fertig ist. (K2)
14. Transportgetrieben lieferbasiert: ODO blockiert bis Planung fertig; bei Planung lokale Consignment Order; Status Ready for Warehousing entsperrt ODO; Kommissionieren, Packen, Bereitstellen; Ready for Shipping -> Packstueckinfo an FU und FO; Check-in an der Versandstelle, Andocken am Tor des Loading Points; RF-Laden; Loading Finished, spaetestens dann automatische CO-Anlage; WA aktualisiert FU, FO, Consignment; ASN (DESADV) auf Basis CO; Bill of Lading; Abfahrt, Check-out; FO an Carrier, der sie mit CO-Referenzen an den Kunden schickt. (K2)
15. Notes: 3225241 Setup Guide, 3271412 Setup Guide mit GTS (K1, K2); 3289977 Einschraenkungen, 3512117 Best-Practice-Szenarien (H).
16. U20: FO-Typ-Feld ASR_SETTING, Datenelementtext "Erweiterter Warenannahme- und Versandprozess", Werte leer = Deaktivieren, 1 = Aktivieren; aktiv z. B. bei TM07, ZDSO, ZFA, ZLFE. (U)
