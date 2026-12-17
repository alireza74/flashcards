# Faktennotiz P036 Planungsprofil und weitere Profile

Quellen: K2 = S4TM2 U4 L2 (s4tm2-u4-l2.txt), K1 = S48600 U6 L2 (s48600-u6-l2.txt), H3 = Hilfe "Planning Profile" 2025.002 (hilfe-6605.txt).

1. Planungsprofil = benutzerspezifische Gruppierung von Parametern fuer die Transportplanung (H3); beeinflusst und steuert das Planungsergebnis (K2, K1).
2. Pflicht fuer Optimierer-Lauf im Hintergrund und fuer interaktive (manuelle) Planung im Cockpit (K2, K1); relevant fuer Terminierungsaktionen in der FO (K1).
3. H3: beruecksichtigt bei manueller Planung, Ladeplanung, VSR-Optimierung (interaktiv und Hintergrund).
4. Berechtigungsobjekt T_PRFOPPID (H3). Ein Planungsprofil wird als Standardprofil gewaehlt; findet das System keins, nimmt es dessen Werte (H3).
5. Besteht aus Einstellungen (Subprofilen), je mit eigener App; Einstellungen unabhaengig pflegbar und in anderen Planungsprofilen wiederverwendbar (H3, K2).
6. Subprofilzuordnung: fuer jedes Subprofil ausser Selektionsprofilen und Carrier-Selection-Einstellungen festlegbar, ob es in Planungssitzungen geaendert werden darf (H3).
7. Planungshorizont: Zeitraum, in dem Planung neue Frachtbelege anlegen darf; in Tagen, Stunden, Minuten; beginnt bei aktueller Systemzeit, ausser Offset (Vergangenheit oder Zukunft) (K2).
8. Belegartfindung: Default aus Customizing, direkt im Planungsprofil, oder per Bedingung; gilt fuer manuell und per VSR angelegte FOs/FBs (K2). H3: Capacity Document Creation Settings = Standardbelegart oder Bedingung, dazu Requirement Grouping Profile.
9. Parallelverarbeitungsprofil: verkuerzt Laufzeit grosser Optimierungen; im Customizing definiert, dem Planungsprofil zugeordnet (K2); H3: fuer verschiedene Funktionen, z. B. Entfernungs-/Dauerermittlung.
10. Strategien aus Programmen; SAP liefert Standardstrategien, eigene ueber Process Controller (K2, K1).
11. H3 Standardstrategien: manuelle Planung VSRI_SCH, Terminierung VSS_EMBED, Pruefungen VSR_CHECK (Kapazitaet, Inkompatibilitaet, Mehrfachressourcen, Gefahrgut), VSR-Optimierung VSR_DEF/VSR_1STEP, Ladeplanung ALP_DEF, Transportvorschlaege VSR_DEF/VSR_1STEP.
12. K2 nennt abweichend: Terminierung VSS_DEF, Ladeoptimierung ALC_DEF; Carrier Selection TSPS_DEF; VSR_1STEP steuert, ob direkt nach VSR die Carrier Selection laeuft.
13. Kapazitaetsselektion: Fahrzeugressourcen, Container, Fahrer, Fahrplaene; Felder z. B. Lokation, Equipment-Typ, ID, Planungssperre, Eigentuemer (K2). ADR-Limit: VSR beruecksichtigt ADR-Punkte (K2, K1, H3). Ressourcen mit Planungssperre: Anzeige in Cockpit-Ressourcenliste steuerbar (K2/K1 "nicht angezeigt", H3 "angezeigt" - widerspruechlich, nur "steuerbar" verwenden).
14. ADR-Freistellung bei hoechstens 1000 Punkten (K2).
15. Kapazitaetsverfuegbarkeit: Verfuegbarkeit von Ressourcen und Equipment-Typen ueber Schichtfolgen und Fabrikkalender (K1, H3).
16. Optimierer-Einstellungen: Laufzeit, max. Umschlagorte und -prozesse, FO-Bildungsregel, grob/detailliert, Process-Controller-Strategie, Transportvorschlaege (K2, K1, H3). Erweitert: Ziel niedrigste Kosten oder kuerzeste Dauer; Gewichtung Varianz Frachtfuehrer/Routen/Abfahrtstermine; Kapazitaetsrestriktionen je Verkehrstraeger; Kapazitaet/ADR-Limit ignorieren (K2, K1, H3).
17. VSR: erzeugt Plan aus geplanten FOs, nutzt vorhandene FOs als Startloesung, minimiert Gesamtkosten unter Restriktionen, liefert beste gefundene Loesung; mehrere alternative Transportvorschlaege je FU moeglich; Erklaerungswerkzeug (K2).
18. Ladeplanung: Laufzeit, Strategie, Regeln, z. B. max. Hoehenunterschied zwischen Stapeln einer Reihe (K2, K1, H3); H3: Engine Reihen-Stapel oder freie Positionierung; zu ignorierende Positionen (z. B. Retouren).
19. Restriktionen und Kosten: Kosten zu FUs und Transportmitteln, meist keine echten Kosten, sondern Steuerung des Ergebnisses (z. B. Frueh- und Verspaetungskosten) (K2, K1, H3).
20. Inkompatibilitaet; H3: manuelle Planung darf verletzen / nicht / Warnung.
21. Carrier Selection: Transportation Allocations oder Business Shares (K2, K1, H3); K2: Strategie TSPS_DEF, Rangfolge nach Kosten, Prioritaet, Kosten+Prioritaet, Kosten*Prioritaet. Beispieltabelle K2: Carrier 1 1000/20, Carrier 2 1100/10, Carrier 3 1200/30; Kosten+Prioritaet: Carrier 1 vorn (1020). Kosten*Prioritaet: Carrier 2 vorn; Tabellenwert Carrier 1 "2000" ist Rechenfehler (1000*20=20000), Rangfolge bleibt.
22. Manuelle Planung: Zuordnung von Belegen zu Kapazitaetsbeleg, Aufheben der Zuordnung, Zuordnung Ressourcen und Anlage Referenzbelege, Fahrer (H3: Standard-LKW mit Standardfahrer), Loesen von Warnungen (leere Stufen) (K2, K1, H3).
23. Terminierung: Lade-/Entladedauern (K2, K1, H3); K2: Strategie entscheidet, ob FU-Termine Restriktion sind, Vorwaerts-/Rueckwaertsterminierung; H3: Koppel-/Entkoppeldauern, Lenk- und Arbeitszeitrestriktionen.
24. UPB-Einstellungen: UPB-Profil fuer spaete Paketbildung (K1, H3).
25. Cockpit-Einstellungen: Verhalten des Cockpits, z. B. Kontextermittlung (H3).
26. Anlegen: App "Create Planning Profile" (H3).

Nicht aufgenommen: K2 "acht Einstellungen" (Bild, nicht im Text lesbar); Package Building Profile aus K2 (nur einmal genannt); Integration Echtzeitdaten, inkrementelle Planung (H3, nur Verweise); U20 (nicht erreichbar).
