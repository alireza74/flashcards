# Faktennotiz P034 Planungsprozess vertieft

Quellen: S4TM2 U4 L1 "Transportation Planning" (s4tm2-u4-l1.txt), Hilfe 2025.002 "Creation and Editing of Freight Orders" (hilfe-14a4.txt), U20 510.

1. Auftragskonsolidierung: Auftraege mit gleichem Ship-from und Ship-to gruppieren; Ergebnis: eine oder mehrere FUs in einer FO; auch auf Positionsebene (Make-to-Order: Positionen mehrerer Auftraege, sobald produziert). (S4TM2)
2. Freight Unit = kleinste moegliche Transporteinheit. (S4TM2)
3. Restriktionen physisch (Fahrzeugkapazitaet, Be-/Entlademoeglichkeiten) oder prozessbedingt (z. B. Tour max. 25 Drops am Tag). (S4TM2)
4. Assets/Ressourcen/Zeiten: Fahrzeugkapazitaet, Kombinationen (LKW+Anhaenger), Kammern, Depots, Umschlagressourcen und Oeffnungszeiten (Kalender, Schichten), Fahrplaene, Inkompatibilitaeten. (S4TM2)
5. Prozess-/Ausfuehrungsrestriktionen: abnehmende Kapazitaeten, max. Umschlagorte, max. Distanz/Dauer/Stopps, Zeitfenster Pickup/Delivery, min./max. Lagerzeit im Hub, Be-/Entladedauern, Terminierungsrestriktionen. (S4TM2)
6. FO-Inhalt: Planungsinfo (Transportmittel, Stufen, Route, Termine, Dauer, Distanz), Vorgaenger/Nachfolger, Kosten und Kostenverteilung, Ladung, Ausfuehrung, Partner, Output, Status/Sperren, Untervergabe. (S4TM2)
7. Freight Order Type: beim manuellen Anlegen waehlt der Nutzer die Art; bei Anlage aus der Planung ermittelt das System sie laut Customizing. (S4TM2)
8. Inhalte FO-Art: Nummernkreis, Ermittlung Versender/Empfaenger, Untervergabe erlaubt, Loeschen oder nur Stornieren, Untervergaberelevanz, Stufenfolge, Kosten/Abrechnung/Kostenverteilung, Ausfuehrung (Bedingungen fuer Ready for Execution, Event-Management-Integration), Org-Einheiten-Ermittlung, Change Controller, Output. (S4TM2)
9. Stufenfolgen: definiert und linear; nichtlinear (sternfoermig, gleicher Start, verschiedene Ziele); nicht zusammenhaengend; sternfoermig nach FU-Stufen (z. B. Paket, Selbstabholung); umgekehrt (gleiches Ziel, z. B. Selbstanlieferung); linear mit (De-)Konsolidierung (Vorlauf stern, Hauptlauf linear, Nachlauf stern); undefiniert (nur Lokationen). (S4TM2)
10. Org-Ermittlung: zuerst Feld Condition; ohne Ergebnis Haken "Consider Organization Unit of User" und Zuordnung des Nutzers; sonst Default Org Unit. (S4TM2)
11. Freight Booking: Frachtraum auf Schiff/Flugzeug reservieren; Schiffsname bzw. Flugnummer; Raum wird durch Zuordnung von FUs oder Container Units verbraucht; Ocean = PoL -> PoD, Air = Abflug- -> Zielflughafen; Konsolidierungsorte CFS (See) bzw. Gateway (Luft). (S4TM2)
12. Unterschiede FB vs. FO: FB-Art kann Pickup- und Delivery-FO-Art fuer Vor-/Nachlauf festlegen; keine Fahrer an Bookings; Bookings nur sequenzielle Stufen; Selbstanlieferung/-abholung nur FO; alle Booking-Arten untervergebbar, FO-Arten koennen Untervergabe verbieten (eigene Flotte); fuer Bookings nur Carrier Selection, kein Tendering. (S4TM2)
13. Kopie mit anderer FO-Art: Stufenfolge und Einstellung Selbstanlieferung/-abholung muessen gleich sein; mehrere Kopien gleichzeitig moeglich. (Hilfe 14a4)
14. Aus der FU: je Stufe eine FO oder aufeinanderfolgende Stufen in einer FO. (Hilfe 14a4)
15. U20 510: Feld STOP_SEQ_TYPE in /SCMTMS/C_TORTY, Domaene /SCMTMS/STOP_SEQ_TYPE: 01 definiert und linear, 02 nichtlinear (sternfoermig), 03 nicht zusammenhaengend, 08 sternfoermig basierend auf FE-Abschnitten, 09 dasselbe umgekehrt, 10 linear mit (De-)Konsolidierungsabschnitten, 11 Linear mit Sammlung, 12 Linear mit Verteilung, 99 nicht definiert. (U20)
16. U20 510: alle Booking-Arten (BAIR, BODS, BSEA, ZFB1) haben 01; FO-Arten z. B. 1000 = 01, 2000 = 02, 3000 = 08, 4000 = 09. (U20)
