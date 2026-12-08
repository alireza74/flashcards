# Faktennotiz P031 Transportbelege: Freight Order, Freight Booking, Service Order (05.12.2026)

Quellen: K = S48600 U6 L1 "Defining Transportation Documents" (Cache s48600-u6-l1.txt); H1 = Hilfe "Freight Order" (hilfe-f075.txt),
H2 = Hilfe "Freight Booking" (hilfe-bb8a.txt), H3 = Hilfe "Service Order" (hilfe-1c55.txt), alle 2025.002; U = U20 510.

1. K: Bedarfsbelege und ihre Stufen koennen Kapazitaetsbelegen zugeordnet werden; ein Kapazitaetsbeleg kann eine oder mehrere Bedarfsstufen transportieren.
2. K: Freight Unit = reiner Bedarf (verbraucht Kapazitaet); Freight Order und Freight Booking = reine Kapazitaet; andere Belege koennen beides sein.
   Reine Kapazitaetsbelege und Consignment Orders koennen untervergeben werden und sind Grundlage der Ausfuehrung; sie koennen vorab angelegt werden, um Kapazitaet eines Frachtfuehrers zu reservieren.
3. K: Freight Unit wird ueber die gesamte Transportkette nicht aufgeteilt. Package Unit = Bedarfe, die in denselben Packstuecken (Palette, Karton) reisen.
4. K: Consignment Order = logische Gruppierung von Bedarfen mit gleicher Quelle und gleichem Ziel, keine physische Kapazitaet, nur eine Stufe; oft fuer Kommunikation (Lieferavis), auch fuer Untervergabe.
5. K: Container Unit = Bedarf in einem Container; aus Sicht der Freight Unit Kapazitaet, selbst aber Bedarf. Beispiel China->Europa: Vorlauf Strasse (Freight Order), Hauptlauf See (Ocean Freight Booking), Nachlauf Strasse (Freight Order).
   Trailer Unit: Trailerbedarf auf Road Freight Order; Railcar Unit: Waggonbedarf auf Rail Freight Order.
6. K: Road Freight Order: Strasse, untervergeben oder eigener Fuhrpark; Kapazitaet, konsolidiert mehrere Bedarfe. Rail Freight Order analog Schiene.
   Ocean Freight Booking: untervergebene Seetransporte; Air Freight Booking: Flugzeug.
7. K: Consignment Orders koennen keinen Ocean/Air Freight Bookings zugeordnet werden. Freight Orders = Bewegungen von LKW und Lokomotiven; Freight Bookings = untervergebene Bewegung von Schiffen/Flugzeugen.
   Freight Order ohne Freight Unit/Transporteinheit = Leerfahrt.
8. K: Freight Orders/Bookings entstehen durch Planen und Konsolidieren von Freight Units auf Kapazitaet; vorher Stufen auf Freight-Unit-Ebene planen, weil Freight Orders sich auf einzelne Stufen einer aufgeteilten Kette beziehen.
   Beispiel DE->US: Vorlauf zum Ladehafen (PoL), Hauptlauf PoL->Loeschhafen (PoD), Nachlauf PoD->Ziel; je Stufe eigener Beleg an anderen Frachtfuehrer moeglich.
9. K: Inhalt Freight Order/Booking: Planungsinfo (Transportmittel, Stufen, Routing, Termine, Dauer, Entfernung), Belegabhaengigkeiten/Vorgaenger-Nachfolger, Transportkosten und Kostenverteilung, Ladung (Mengen, Gewichte, Waren), Ausfuehrung, Geschaeftspartner, Output, Status/Sperren, Untervergabe.
10. H1: Freight Order = Auftrag, dessen Ausfuehrung von Frachtfuehrer oder Verlader geplant wird; enthaelt Plan (wann, auf welches Fahrzeug FUs geladen werden), geplante Abfahrtszeiten, Ausfuehrungsdaten.
    Verwendung v. a. Landtransport (Road Freight Order) und Schiene (Rail Freight Order). Wichtigste Einstellungen in der Freight Order Type: Customizing TM > Freight Order Management > Freight Order > Define Freight Order Types.
11. H1: Freight Order kann direkt an Frachtfuehrer untervergeben werden oder erst Tendering; Carrier Selection und Ladeplanung moeglich; Change Controller fuer Reaktion auf Aenderungen.
    Struktur u. a. Fahrer, einmalige Lokationen/Adressen auf Stufenebene, Items (Mengen, Gefahrgut, Siegel), Service Items, Frachtvereinbarung fuer Kostenberechnung, Ereignisse direkt melden, CO2-Emissionen je Stufe (Road), Kommunikationshistorie mit Frachtfuehrer.
12. H2: Freight Booking = Auftrag, dessen Ausfuehrung von einem Frachtfuehrer (z. B. Reederei) geplant wird; Plan z. B. feste Abfahrtszeiten des Schiffs. Dient zum Reservieren von Frachtraum auf Schiff oder Flugzeug und ist zugleich Beleg fuer die Ausfuehrung.
    Einstellungen in der Freight Booking Type inkl. Verkehrsart (z. B. Luft): Customizing TM > Freight Order Management > Freight Booking > Define Freight Booking Types. Eigene Oberflaechen fuer Ocean und Air Freight Bookings.
13. H2: Registerkarte Stages nur bei Ocean Freight Bookings; zusaetzliche Vor-/Nachlaufstufen moeglich, aber kein Multi-Pick-up-Szenario.
14. H3: Service Order = Auftrag mit Aufgaben fuer einzelne Positionen (z. B. Container reinigen/begasen) oder den ganzen Beleg (z. B. Zollabfertigung fuer Freight Booking).
    Zweck: Leistungen erfassen, Kosten berechnen, nach Ausfuehrung Abrechnungsbelege anlegen.
15. H3: Anlage aus Freight Booking/Freight Order bzw. deren Positionen oder stand-alone ueber Service Order Type ("Create Service Order").
    Customizing: Freight Order Management > Service Order > Define Service Order Types; Define Item Types for Freight Order Management; Basic Functions > General Settings > Define Service Types.
    Service Order Type legt erlaubte Service Item Types fest (Kategorie Service); je Item Type erlaubte Service Types; nicht erlaubter Service Type -> Warnung.
16. U: Domaene /SCMTMS/TOR_CATEGORY: TO Freight Order, FU Freight Unit, BO Freight Booking, TC Freight Document Copy for Tendering, SO Service Order, TU Transportation Unit.
    Alle Belegarten in /SCMTMS/C_TORTY, Feld CAT. U20 510: BO-Arten BAIR, BODS, BSEA, ZFB1; SO-Art SOR1.

Nicht aufgenommen: Package Unit/Trailer/Railcar Unit vertieft; Air-Booking-Details (Carrier Routing, ULD); Multi-Pick-up; CO2-Details; Simulation und Uebung des Kurses (nicht lesbar); Texte der U20-Belegarten.
