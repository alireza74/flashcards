# Faktennotiz P026 Verpackungsinformationen

Kurs S48600 U5 L3 "Managing Packaging Information" (Cache `s48600-u5-l3.txt`,
Slug managing-packaging-information_dec53742-711f-43fc-9bd8-18abe1bf0d3e). U20 Mandant 510, 04.12.2026.

1. Packmittel umschliessen oder sichern die Ware; Packmittel + Ware bilden die Handling Unit. (Kurs)
2. Fuer jedes Packmittel Materialstamm pflegen, passende Materialart waehlen, z. B. VERP (fuer Packmittel). (Kurs) U20 T134T: VERP = "Verpackung"/"Packaging".
3. Packmittel-Arten: Kisten (Crates), Kartons (Boxes), Container, Gitterboxen (Wire Baskets), Paletten; Packmittel koennen auch Ladungstraeger sein (Paletten). (Kurs)
4. HU = logistische Einheit aus Packmitteln und Waren. Mit Handling Unit Management verfolgt das System die ganze HU statt einzelner Materialien; HU ist Grundeinheit fuer Material- und Informationsfluss; ein Vorgang an der HU loest Hintergrundvorgaenge fuer enthaltene Materialien und Packmittel aus (mehrere Bewegungen -> ein Eintrag). (Kurs)
5. Jede HU hat eine eindeutige Identifikationsnummer; kettenuebergreifend oft weltweit eindeutig noetig -> SSCC (Serial Shipping Container Code) zuordenbar. (Kurs)
6. Drei Verfahren fuer Packhierarchie: Packvorschriften (Logistik allgemein, LO), Packspezifikationen (EWM), Package Building (TM; in EWM bei Cartonization genutzt). (Kurs)
7. Packvorschrift: Vorlage fuer das Anlegen einer HU; legt Materialien und Packmittel fest; HU-Vorschlag automatisierbar. U20 TSTCT: POP1 "Packvorschrift anlegen", POP2 aendern, POP3 anzeigen.
8. Packspezifikation: aus Packvorschriften entstanden, EWM, Stammdaten; definiert alle Packstufen eines Produkts (welche Mengen in welche Packmittel in welcher Folge). U20: /SCWM/PACKSPEC "Packspezifikation pflegen".
9. Package Building: ermittelt aus Produktmengen eine Packhierarchie mit moeglichst wenig obersten Packstuecken. Modi: regelbasiert (lagen- und volumenbasiert), detailliert gemischt per Optimierer (PBO, x/y/z-Position und Ausrichtung). Merkmale u. a. Trennmaterial, tiefe Hierarchie, Unvertraeglichkeiten, Orientierungsprofil, Ladefolge je Paket; beruecksichtigt Materialstamm, Package-Building-Profil. (Kurs)
10. Packvorschrift/-spezifikation regelbasiert; Package Building nicht regelbasiert, sondern Restriktionen + Optimierung fuer gemischte Paletten. Immer gleiche Packstruktur -> PI/PS; gemischte Paletten (mehrere Produkte/Kunden) -> Package Building. (Kurs)
11. UPB (Unified Package Building): vereinheitlicht TM, EWM, LO; wiederverwendbare Komponente mit UPB-Engines und konfigurierbaren UPB-Regeln. Engines: Packvorschriften (PI), Package Builder (PB), Packspezifikationen (PS). Anwendungen: TM, EWM, LO. Eingabe: Positionen (Materialien), Ergebnis: Packhierarchie. Bei mehreren Restriktionen gilt die spezifischste. (Kurs)
12. UPB in TM: frueh bei der Freight-Unit-Bildung (Pakete je FU) oder spaet auf Kapazitaetsbelegen, z. B. Straßen-Frachtauftraege (kundengemischte Pakete). (Kurs)
13. Hilfe 2025 FPS01 loio a5f6365334cb4d9eb41d466f6385f459 "Transfer of Packing Information from LE to TM": wird in P027 verwendet.

Nicht aufgenommen: "normalized quantities" (nur im Lernziel des Kurses, im Text nicht erklaert); Simulation/Uebung des Kurses; Details UPB-Konfiguration (P028).
