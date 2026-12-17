# Notiz T075 FBI View, Instanz, Controller

Quelle: Enhancement Guide TM 9.x, Kap. 5.2 bis 5.2.3 (`eg.txt` Z. 6775-6888). U20 in dieser Sitzung nicht verbunden.

1. FBI = Floor Plan Manager BOPF Integration; in SAP TM 8.0 eingesetzt, um FPM mit den BOPF-basierten BOs zu integrieren. (EG 5.2)
2. FBI liefert generische FPM-Feeder-Klassen und die passende Anwendungskonfiguration, um Services von in BOPF modellierten BOs zu nutzen; modifikationsfreie UI-Umgebung. (EG 5.2)
3. FBI-Funktionen: Daten von BO-Knoteninstanzen in den Standard-GUIBBs FORM und LIST bearbeiten; Action-Parameter annehmen und Actions auf Knoteninstanzen ausfuehren; OVS (Overview Search) auf Basis von Knoten-Queries; externe IDs auf Einstiegsbildern eingeben und in interne IDs umsetzen (Alternative Key Conversion); UI-spezifische Services: Navigation zu mehreren Zielen, Dialogfenster mit Datenbearbeitung, UI-spezifische Nicht-BOPF-Actions. (EG 5.2)
4. FBI View (Design Time): Dort wird die Design-Time-UI-Struktur eines Bausteins definiert; enthaelt die Klassen zur Konvertierung/Mapping der BO-Daten auf diese UI-Struktur. (EG 5.2.1)
5. Ein FBI View haengt eng an einem BO-Knoten; "Related Views" erlauben Daten aus mehreren Knoten in einer UI-Struktur. (EG 5.2.1)
6. Nicht-BO-Actions werden ebenfalls im FBI View definiert. (EG 5.2.1)
7. FBI Views sind als Konfiguration der Web-Dynpro-Komponente `/BOFU/FBI_VIEW` gespeichert. (EG 5.2.1)
8. Kopf (Header): Pflicht sind Business Object und Knoten; optional UI-Struktur (sonst Knotenstruktur), optional Mapper-Klasse (sonst MOVE-CORRESPONDING), optional Exit-Klasse, weitere Einstellungen wie Read-Only. (EG 5.2.1)
9. Related Views (optional): Kette von Views, um Daten aus mehreren Knoten zu lesen, z. B. zu einer flachen Struktur fuer eine Liste; jede Related View mit Pflicht-Suffix gegen Namenskollisionen gleichnamiger Attribute. (EG 5.2.1)
10. Field Descriptions (optional): weitere Eigenschaften fuer Strukturattribute, werden an den FPM-Feldkatalog uebergeben, z. B. Sorting Allowed, Allow Filter, Domain Fixed Values, Fixed Values, F4-Werte aus Code Value List. (EG 5.2.1)
11. Actions (optional): neue Event-IDs definieren; fuer neue und bestehende (Standard-FBI- und BO-Actions, automatisch beruecksichtigt) zusaetzlich: Name und Tooltip (OTR-Aliase, an den FPM-Action-Katalog), Event-ID, deren enable/disable geerbt wird, erlaubt im Read-Only-Modus, nur bei markiertem Satz, Navigationsziel (dann ruft FBI die Navigation Class statt Standardbehandlung). (EG 5.2.1)
12. FBI View Instance (Laufzeit): haelt die Schluessel der angezeigten Instanzen (aus den Wires der UIBBs). (EG 5.2.2)
13. Eine View Instance bereitet Aenderungen vor, fuehrt Actions aus und meldet Change Notifications an den Controller. (EG 5.2.2)
14. Sie reagiert auf das FBI-spezifische SYNCUP-Event: wertet Change Notifications aus und bestimmt, welche Schluessel aufgefrischt werden muessen. (EG 5.2.2)
15. Sie liest Daten aus Knotenpuffern oder bei geaenderten Schluesseln aus der BO-Schicht; ruft bei Bedarf Conversion-Klassen fuer geaenderte Saetze (z. B. Beleg-ID in technischen Schluessel) und ruft Exit-Methoden an den passenden Stellen. (EG 5.2.2)
16. FBI Controller (Laufzeit): orchestriert zwischen View Instances und BO-Schicht; enthaelt keine Anwendungslogik, nur technisches Framework. (EG 5.2.3)
17. Controller hat einen Modification Buffer fuer UI-Aenderungen, die von dort an die BO-Schicht gehen; zentralisiert die Antworten der BO-Schicht. (EG 5.2.3)
18. Controller sammelt die Change Notifications der BO-Schicht, die UI-Aktualisierungen ausloesen. (EG 5.2.3)
19. Weitere Puffer halten gelesene Knotendaten und Properties von Knoten/Attributen (z. B. Pflichtfeld, eingabebereit); sie vermeiden redundante BOPF-Service-Aufrufe. (EG 5.2.3)
