# Faktennotiz P042 VSR-Optimierer: Einstellungen und Hintergrundplanung

Quellen: K2 = S4TM2 U6 L1 (`s4tm2-u6-l1.txt`), K1 = S48600 U6 L4 (`s48600-u6-l4.txt`), H1 = Hilfe "VSR Optimization" (`hilfe-4a5a.txt`),
H4 = "Incremental Planning" 4918f352 (`hilfe-4918.txt`), H5 = "Explanation Tool" 89d8e71d (`hilfe-89d8.txt`), H6 = "Planning Run" c951a24c (`hilfe-c951.txt`),
H7 = "Constraints and Costs Settings" cb8671e3 (`hilfe-cb86.txt`), alle 2025.002, gelesen 10.12.2026. U20 nicht erreichbar.

1. Voraussetzungen VSR (H1): RFC-Verbindung zum Optimierungsserver (RCCF > Administration > Settings > Edit Destinations); Planungsprofil mit Optimizer Settings (Planungsstrategie), Constraints and Costs Settings, Capacity Selection Settings; optional Selektionsprofil FO/FB, Inkompatibilitaetseinstellungen, fuer One-Step Carrier Selection Settings; Transportation Lanes; bei Multimodal Umschlagorte oder Default Routes; BAdIs VSR Optimizer Preprocessing/Postprocessing.
2. Constraints-and-Costs-Kosten sind keine echten Kosten, sondern steuern die Optimierung (z. B. hoehere Spaet- als Fruehkosten -> lieber frueher liefern). (H7) K1: interne Kosten ohne Waehrung.
3. Nichtlieferkosten: fachlich Pflicht; ohne sie liefert das System nichts, weil das die billigste Loesung ist. (K1)
4. Anforderungsabhaengige Kosten: Nichtliefer-, Frueh-, Spaetkosten je Anforderungsbeleg (FU, Container-, Railcar-Unit, Consignment Order); direkt oder per Bedingung /SCMTMS/FU_PNLT_COST. (H7)
5. Fixkosten: einmal je genutzter Kapazitaet; bei Fahrplaenen je Abfahrt. (K2, H7) Fixkosten je Fahrzeugressource -> moeglichst wenige Fahrzeuge; bei Multiresourcen/Equipment-Typen ignoriert. (H7)
6. Variable Kosten je Dimension: Dauer, Distanz, transportierte Menge je Distanz, Zwischenstopp; inkl. Leerfahrten. (K2, H7)
7. Dauer: Kosten, Maximalwert, Einheit; ohne Einheit Sekunden. Zusaetzlich max. Dauer zwischen erstem und letztem Abhol- bzw. Lieferstopp. (K2, H7)
8. Distanz: Kostenbasis Planungsprofil, Transportation Lane oder Summe; ohne Einheit Kilometer. (K2, H7)
9. Routenbasiert: Summe Distanz je Stufe x Kostenfaktor je Stufe. Zielbasiert: Gesamtdistanz x Faktor der direkten Lane erste->letzte Lokation; direkte Lane noetig. Hilfe-Beispiel NY-Chicago 800 (Faktor 3), Chicago-Minneapolis 400 (Faktor 4), Faktor NY-Minneapolis 2: routenbasiert 4000, zielbasiert 2400. (H7) Nordamerika oft zielbasiert, Europa vor allem routenbasiert. (K2)
10. Menge: Einheit Pflicht, kein Maximalwert; Basis Lane/Fahrplan oder Planungskosten; distanzunabhaengig oder x Distanz. Beispiel 10 kg A->B zu 5/kg = 50; A->C->B mit zweiter FU 5 kg A->C = 125. (H7)
11. Zwischenstopps: max. Anzahl, Kosten je Stopp, max. Abhol- und Lieferstopps. (H7) Start und Ziel zaehlen nicht; "Anzahl Stopps plus eins" pflegen. (K2)
12. Auslastung: Mindestzielauslastung in % fuer Strassen-FOs, hart oder weich. Weich: Warnung, steuert, ob FOs unter Ziel behalten oder geloescht werden; hart: FUs bleiben ggf. ungeplant. Keine Constraint im Algorithmus, sondern Pruefung des Ergebnisses. (K1, H7)
13. Kostenfaktoren je Verkehrsmittel fuer Strafkosten (zu fruehe/spaete Abholung/Lieferung), multipliziert mit Frueh-/Spaetkosten der FU. (H7)
14. Kosten fuer Treibhausgas-Emissionen (CO2-Aequivalente); Kapazitaetsanpassung fuer Masse, Volumen, normierte Menge (nur VSR und Transportvorschlag). (H7)
15. Inkrementelle Planung (Optimizer Settings): ohne -> VSR loescht bestehende Frachtbelege und legt neue an; mit -> darf nicht loeschen, ergaenzt, sonst neue Belege; ohne neue Lokationen; ohne neue Kapazitaetsbelege (FUs ggf. ungeplant); mit Aenderung der Lokationsfolge (erste/letzte Lokation fix). (H4) Kurs: behaelt Ressource, Stopps, FUs; neue Stopps erlaubt ja/nein; BAdI vor Optimierungsaufruf je FO; Hinweis 1866364. (K1)
16. Hintergrund: typischerweise bei groesseren Volumen im Hintergrund, auch interaktiv im Cockpit. (K1) Report /SCMTMS/PLN_OPT: Planungsprofil, Anforderungs-Selektionsprofil, ggf. FO-Selektionsprofil. (H1)
17. Planning Run /SCMTMS/PLN_OPT: Selektionsprofile, Planungsprofil, Simulationslauf (nicht sichern), Kontextbestimmung Ressourcen/Belege, Kontextbestimmung Default-Fahrer; ruft VSR nach Strategie; Log Objekt /SCMTMS/TMS, Unterobjekt BP im Hintergrund. Parallele Sitzungen nur mit Parallelverarbeitungsprofil im Planungsprofil. (H6)
18. Interaktiv: Cockpit > Optimizer Planning; alle Eintraege, nur markierte (ohne Kapazitaet -> alle Kapazitaeten), markierte plus alle Ressourcen. Lauf abbrechen: RCCF > Administration > Display Active Session. (H1)
19. Explanation Tool: User-Parameter /SCMTMS/EXP = X fuer interaktive Laeufe; Berechtigung T_EXP_USR; zeigt Input (Belege, Netz, Ressourcen), Ergebnis (Status, Gruende fuer Nichtlieferung), Loesungsuebersicht mit Kostenaufschluesselung; Aufruf Cockpit > Explanation; BAdI /SCMTMS/PLN_EXP; Loeschprogramm /SCMTMS/PLN_EXP_DELETE regelmaessig einplanen. (H5, K2)
20. Empfehlung FU-Groesse: Mittelweg; Beispiel 20 t Mehl in 1-kg-Paketen: weder eine 20-t-FU noch 20.000 FUs zu 1 kg. (H1)
