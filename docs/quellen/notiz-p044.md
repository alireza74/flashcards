# Faktennotiz P044 Ladeplanung

Quellen: K5 = S48600 U6 L5 "Planning Loads" (`s48600-u6-l5.txt`, Slug planning-loads_e752a3f5-f4a9-4957-9f4d-e6e550c15409), K6 = S4TM2 U7 L2 "Load Planning"
(`s4tm2-u7-l2.txt`), H5 = Hilfe "Explanation Tool" (`hilfe-89d8.txt`), H7 = `hilfe-cb86.txt`; gelesen 10.12.2026. U20 nicht erreichbar.

1. Laderaum von Kofferaufbau-Lkw (box truck), Anhaengern, Sattelaufliegern, Containern planbar im Cockpit oder in Strassen-FO, Trailer Unit, Container Unit; auf Ebene der Belegpositionen. (K5, K6)
2. Ergebnis ist eine Naeherung unter Beachtung max. Achslasten und Hoechstgewicht, basiert auf Ressourcen-Stammdaten; Ergebnis muss geprueft werden. (K5)
3. Kursszenario Katie: bisher nur Gesamtgewicht/-volumen verglichen; Ware blieb liegen wegen Achslastverteilung; gewuenscht Ladeplan nach Gewicht, Abmessungen, Stapelbarkeit, Achslast, weiteren Regeln, als Anleitung fuers Lager. (K5)
4. Lkw/Anhaenger: Hoehe, Breite, Laenge, Gewicht des Laderaums, max. Achslast; Split Deck in Anhaenger/Auflieger -> zwei Decks. Container: Hoehe, Breite, Laenge, Gesamt- und Leergewicht. (K5)
5. Automatische Ladeplanung = Ladeoptimierung; Achslast bei Fahrzeugen mit zwei Achsgruppen. (K6)
6. VSR: eindimensionale Kapazitaet (Volumen, Masse), bis acht Dimensionen; VSO: dreidimensional (Paletten-/Kistengroesse), visuell. Kapazitaet im Fahrzeugressourcen-Stamm. (K6)
7. Stammdaten (Ressource): Kapazitaet Masse (zul. Gesamtgewicht), Innenlaenge/-breite/-hoehe; physische Eigenschaften Leergewicht, Cargo Body Distance; Achsgruppe: Achstyp (single, tandem, triple), Achsgruppenabstand, Abstand zwischen Achsen, Max-Gewicht je Gruppe, Leergewicht je Gruppe. Ohne Abmessungen keine Ladeplanung. (K5) Tab Physical Properties; Auflieger zusaetzlich King Pin Distance, Split Deck Position; Lkw Connector Distance. (K6)
8. FU-Masse aus Belegpositionen: Laenge, Hoehe, Breite, Bruttogewicht. (K6)
9. Load Planning Settings: Strategie (Process-Controller-Strategie, Folge von Methoden, Standard + eigene Logik), Laufzeit, Regeln mit Prioritaet und Parametern, aktiv/inaktiv. Zuordnung im Planungsprofil; ueber Planungsprofil im FO-Typ je FO-Typ unterschiedlich. (K6, K5)
10. Regelarten: fuer alle Ressourcentypen, nur Box Trucks, nur Anhaenger/Auflieger, nur Oberdeck Doppelstock; unteres und oberes Deck verschieden. (K6)
11. Position: Stack (uebereinander), Row (nebeneinander links->rechts; erste Row am Anfang des Laderaums), Line (hintereinander; erste Line links in Fahrtrichtung). (K6)
12. Regeln u. a.: Stapelhoehe auf-/absteigend in Fahrtrichtung, max. Hoehendifferenz benachbarter Stacks / in Row / in Line, Strafe fuer nicht ladbare Pakete nach Gewicht bzw. Gewicht x Volumen, hohe Dichte unten, beliebige Position. (K6)
13. Ladeplan: Ressource, Position in Ressource, Ladefolge, Row/Stack/Level, Bruttogewicht, Hoehe/Breite/Laenge, Stapelbarkeit. Statistik: Anzahl geladener Positionen, genutzte Flaeche Unter-/Oberdeck, Volumenauslastung %, Max- vs. Ist-Gewicht je Achsgruppe, max. vs. aktuelle Anhaengelast. 3D oder Tabelle; Objekte, Rows, Columns, Stacks ein-/ausblenden, faerben, Gitterlinien. (K5, K6) Lastverteilung belegt Einhaltung gesetzlicher Vorgaben. (K6)
14. Manuell im 3D-Ladeplan per Toolbar/Tastatur verschieben; Customizing Basic Functions > Load Planning > Define Layouts for 3D Load Plan: Activate Manual Load Planning, Tastenbelegung, Schrittweite. (K5)
15. Cockpit: Tab Load Plan; nur Hauptpositionen (Palette, nicht ihre Produkte); bei Multi-Items die Ebene darunter; Button Load Planning startet Optimierung. (K5)
16. Load Consolidation: Erweiterung; Pakete auf mehrere Lkw/Anhaenger/Container verteilen und platzieren; automatische Zuordnung FUs zu Ressourcentypen, Anzahl Ressourcen, Hauptlauf ohne Routing; Alternativen (20 ft, 40 ft, 40 ft HC), max. Instanzen, Kostenminimum ueber Fixkosten je Instanz, Kapazitaetspruefung, Inkompatibilitaeten FU-Ressourcentyp (Temperatur) und FU-FU (Gefahrgut), detaillierte Pruefung, exakter Ladeplan. (K5)
17. Explanation Tool auch fuer Ladeoptimierung/-konsolidierung: Position, Stack, Level, Row je Paket, Gewicht und Achslast je Achsgruppe. (H5)
