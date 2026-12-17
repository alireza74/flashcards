# Faktennotiz P040 Freight Orders terminieren

Quellen: K3 = S4TM2 U5 L2 "Practice Freight Order Scheduling" (`s4tm2-u5-l2.txt`), K1 = S48600 U6 L3 (Aktivitaeten), H5 = Hilfe "Scheduling" 19988352
(`hilfe-1998.txt`), H6 = Hilfe "Scheduling of Freight Orders" 4d706c52 (`hilfe-4d70.txt`), U = U20 510 TPARAT, TB003T (10.12.2026).

1. Terminierung bestimmt Start- und Endzeiten (Abfahrt/Ankunft FO, Abholung/Zustellung FUs, Koppeln/Entkoppeln Trailer); beachtet relative Reihenfolge der Aktivitaeten und Pickup-/Delivery-Fenster der FUs; fuer eine oder mehrere FOs, nach Planungsprofil. (K3)
2. Aktivitaeten: Fahren, Laden, Entladen, Prepare, Finalize, Koppeln, Entkoppeln. Dauer Fahren aus dem Transportnetz, die anderen aus den Terminierungseinstellungen des Planungsprofils. (K1)
3. Ausloeser: Button Scheduling im Cockpit, Button Scheduling in der FO, automatisch bei Eingabe Abfahrtsdatum + Enter, wenn User-Parameter /SCMTMS/SCH_FORCE aktiv. (K3, H5)
4. /SCMTMS/SCH_FORCE: X = alle UIs mit Terminierung, T = nur Transportation Cockpit (H5); U20-Text "X = Force scheduling after date change | T = Only in TC" (U). Hilfe H6: erzwingt automatische Vorwaertsterminierung nach Datenaenderung, Abfahrt wird fixiert. (H6)
5. Constraints (K3): Lade-/Entladefenster der FUs, Termine (Appointments) der FO, Lade-/Entladedauern, Lokationsfolge, bestehende FOs auf Ressourcen, Koppel-/Entkoppeldauern, Kalenderressourcen und Kalender/Kapazitaeten der Handling Resources, Kalender der Fahrzeugressourcen. K1 zusaetzlich: Abwesenheiten Fahrer, Ausfallzeiten Fahrzeuge, Min/Max Goods Wait Time an Umschlagorten.
6. Ungeplante Anforderungsbelege terminieren (ungefaehre Transportzeit ohne Planung): Default Route anwenden, Schedule waehlen, FU-Building starten; Ergebnis im Gantt und im Beleg (geplante An-/Abfahrt je Stufe), Beleg bleibt ungeplant. (K3)
7. Vorwaerts: erst Start/Ende der ersten Aktivitaet, dann Nachfolger; rueckwaerts: erst letzte Aktivitaet, dann Vorgaenger; moeglichst wenig Leerlauf. Default vorwaerts. (H5)
8. Kursbeispiel: Lager voll (95 von 100 m3) -> vorwaerts (Ware schnell raus); Lager kaum belegt (5 m3) -> rueckwaerts (Lieferfenster genau treffen). (K3, H5)
9. FO-Terminierung: Optionen "nach Planungsprofil" (ohne Profil vorwaerts), "vorwaerts" (Abfahrt fixiert, ab aktuellem Stopp), "rueckwaerts" (Ankunft fixiert, ab letztem Stopp/Ziel). (H5)
10. Einstellungen: Koppel-/Entkoppeldauern (sonst 0), requested oder acceptable Pickup/Delivery, Richtung, Strategie. (H5)
11. Strategie in den Terminierungseinstellungen des Planungsprofils. K3: "Standardstrategie VSS_DEF"; VSS_EMBED seit S/4HANA 2020, ABAP-Engine statt C++, kein RCCF-Aufruf, "default scheduling strategy", cost-based requested dates moeglich, beachtet keine Customizing-Scheduling-Constraints. Hilfe: VSS_EMBED ist Default, VSS_DEF = Optimizer Server. (K3, H5) -> Lektion: Default laut Hilfe 2025 VSS_EMBED.
12. Scheduling Constraints (Customizing Planning > General Settings > Define Scheduling Constraints) fuer VSR, nur Fahrzeugressourcen, Beispiel Ostkueste-Westkueste mit Pausen. Hilfe empfiehlt stattdessen Driving and Working Constraint Profiles: Ruhezeiten ohne Unterbrechung, auf UI sichtbar; Scheduling Constraints von embedded nicht mehr unterstuetzt. (K3, H5)
13. Driving and Working Constraint Profiles: Regeln fuer Pausen/Nachtruhe; im Customizing; in Kapazitaetsverfuegbarkeits- und Terminierungseinstellungen des Planungsprofils aktivieren; Terminierung und VSR planen Ruhezeiten in Strassen-FOs; sichtbar in Listen/Hierarchien und Gantt. (K3)
14. Ressourcenverfuegbarkeit fuer Fahrzeug-, Kalender-, Handling-Ressourcen: Fabrikkalender, Kapazitaetsvarianten, Ausfallzeiten, bestehende Aktivitaeten. (K3)
15. Execution-basiert: gemeldetes Event fixiert die Aktivitaet; Aktivitaeten vor der letzten ausgefuehrten ignoriert; hat ein Stopp eine Aktivitaet In Execution/Executed, werden alle Aktivitaeten dieses Stopps ignoriert. (H5)
16. App "Explain Scheduling Results" zur Analyse. (K3; H5 "Explanation Tool for Scheduling")
17. Datumsfluss: Forwarding Order (requested/acceptable) -> FUs (laut FU-Typ) -> FO (geplante Ab-/Ankunft); Aenderung in FWO -> FUs, und FO, wenn noch nicht in Ausfuehrung; sonst Ausfuehrungssperre bei Konflikt. Aenderung geplante Zeiten in FO -> Lade-/Entladezeiten der FU angepasst. (H6)
18. TUs werden zusammen mit den FOs terminiert; schedule-basierte Freight Bookings: Zeiten aus dem Fahrplan; schedule-basiert keine Lade-/Entladedauern. (H6)
19. Fahrer in K3: Rolle "TM Labor Resource"; K1/H3: Rolle Driver; U20 TB003T: TM0001 "Driver", kein Text "Labor". -> Lektion nennt TM0001 Driver. Default-Truck-Handling in den Einstellungen der manuellen Planung: Default-LKW ignorieren oder nutzen, wenn kein anderer LKW zugeordnet. (K3, U)

Nicht aufgenommen: Hilfe-Beispieltabelle mit Daten 2013; Preferred Means of Transport im Embedded Scheduling (Liste nicht gelesen); Rollentext "TM Labor Resource" (in U20 nicht gefunden).
