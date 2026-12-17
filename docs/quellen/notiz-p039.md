# Faktennotiz P039 Interaktiv planen 2

Quellen: K1 = S48600 U6 L3 (`s48600-u6-l3.txt`), K2 = S4TM2 U5 L1 (`s4tm2-u5-l1.txt`), H3 = Hilfe "Use of Drivers in Planning" 8c7b3156
(`hilfe-8c7b.txt`), H4 = Hilfe "Gantt Chart for Transportation Planning" 6ce81f54 (`hilfe-6ce8.txt`), U = U20 510 DD03L /SCMTMS/C_TORTY.

Karte
1. Planen auf der Karte: FUs/FOs Ressourcen zuordnen, Zwischenlokation zu FU oder FO hinzufuegen, Umkreissuche, zugehoerige Umschlaglokationen zeigen; per Drag and Drop und Kontextmenue. (K1)
2. Unplanned FUs waehlen + "Start Planning" im Kontextmenue -> System zeigt moegliche Zuordnungen FU zu Ressource, man waehlt. (K1, K2)
3. Drag and Drop: FU auf Ressource oder Ressource auf FU; auch Multi-Relationen mit ungeplanten FUs. (K1, K2)
4. Stufe splitten: FU/Multi-Relation auf eine Lokation ziehen -> Lokation wird in die FU-Stufe eingefuegt, Karte aktualisiert; gilt auch fuer FOs. (K1, K2)
5. FO ohne Fahrzeug: FO auf einzelne Fahrzeugressource oder Multi-Spot mit mind. einer (aktiven oder passiven) Fahrzeugressource ziehen, Planungsoption waehlen. (K1, K2)
6. Fuer eine Ressource: Kontextmenue findet zugeordnete Belege (geplante FOs) und zeigt sie auf der Karte. (K2)
7. Planungen auf der Karte erscheinen nach Verlassen der Karte auch in der Tabellensicht. (K1, K2)
8. Kontextmenue-Text Umschlaglokationen: K1 "Show Related Transshipment Locations", K2 zusaetzlich "Show Assigned Transshipment Locations" -> nur K1-Text verwenden.

Gantt
9. FOs und Fahrzeugressourcen als Zeitbalken, Planung per Drag and Drop. Ungeplante FOs auf Ressourcen oder Ressourcen auf FOs. (K1, K2)
10. Faellt die FO auf ein anderes Datum als geplant, uebernimmt die FO das Drop-Datum. Terminierung nur auf Anforderung ueber Button "Scheduling" oben im Gantt. (K1, K2)
11. Doppelsicht: oben ungeplante FOs, unten verfuegbare Ressourcen; horizontal oder vertikal; Bereichsgroesse per Maus. (K1, K2)
12. Ungeplante FOs auf Fahrzeugressourcen ziehen und TUs anlegen; Ladeaktivitaet einer FO in den Balken einer anderen FO ziehen -> beide FOs werden zusammengefasst. (K1, K2)
13. Overlap = Ressource mehrfach verplant, nicht ausfuehrbar; rote Linie; Overlap-Sicht; aufloesbar durch Terminieren der Ressource. (K1, K2)
14. FOs per einem Klick fixieren/entfixieren; direkt zu Ressourcen oder Trailer Units navigieren; Schwerpunkt Strassentransport (LKW und Trailer). (K1)
15. Hilfe: mehrere Kapazitaetsbelege gleichzeitig ziehen und auf einen anderen fallen lassen -> FUs der gezogenen Belege kommen in den Zielbeleg; typuebergreifend (z. B. zwei Ocean Bookings auf ein Air Booking). (H4)
16. Hilfe: Drop-Modi "Assign and schedule based on drop time" (Default; Start/Ende aus Drop-Position, nah an anderem Beleg -> direkt davor/danach) und "Assign and schedule based on original time" (urspruengliche Zeiten bleiben; typisch: terminierte Order einem Fahrer oder LKW zuordnen). (H4)
17. Voraussetzung Gantt (Hilfe): Farbschemata, Label-Schemata/Tooltips, Felder, Hierarchien/Sichten/Layouts im Customizing Basic Functions > Gantt Chart. (H4)

Fahrer
18. Fahrer zu bestehenden FOs und Fahrzeugressourcen; FOs mit automatisch zugeordnetem Fahrer; nur Strassen-FOs und LKW. Ein oder mehrere Fahrer je FO oder je Stufe. Fahrerteam: einer faehrt, der andere schlaeft. (K1, H3)
19. Voraussetzung: Fahrer als Geschaeftspartner mit Rolle Driver; Eigenschaften: Heimatlokation, Org-Einheit, Gueltigkeit, Abwesenheiten, arbeitsfreie Zeiten, letzte geplante Lokation und Verfuegbarkeit, Qualifikationen. (K1)
20. Automatische Zuordnung, wenn im FO-Typ Fahrerzuordnung verlangt und Fahrer im Ressourcenstamm als Default-Fahrer. (K1)
21. FO-Typ: Einzelfahrer oder Team (zwei), Anzahl benoetigter Fahrer; je FO oder je Stufe; Checkbox "Settings Can Be Changed in Freight Order". U20 Felder /SCMTMS/C_TORTY: REQ_DRV_CNT, DRV_ASSGN_TYPE, DRV_SETTINGS_CHGEABLE. (H3, U)
22. Manuell im Cockpit: Drag and Drop aus Fahrerliste auf FO (bzw. Stufe, wenn je Stufe), Spalte Driver, Detailbereich (wenn im Layout aktiviert), Button "Assign Driver" mit Dialog (ersetzen oder hinzufuegen). (K1, H3)
23. Default-Fahrer einer Ressource einer FO ohne Fahrzeug zugeordnet -> System ordnet die FO dessen Fahrzeug zu; hat die FO schon ein anderes Fahrzeug, bleibt es. (H3)
24. Nichtverfuegbarkeit als Abwesenheit (FO darf nicht ueberlappen, ggf. Split) oder Pause (darf ueberlappen); nur bei Terminierung und VSR-Optimierung beruecksichtigt. (H3)

Nicht aufgenommen: Attribute-based planning (Farbcodierung), Trailer-Koppeln-Details der Hilfe, Kontextbestimmung, Hierarchietyp mit Gruppierung Driver (in Ansaetzen), Zoom-Wertebereich (K1 Monat, K2 Jahr - widerspruechlich).
