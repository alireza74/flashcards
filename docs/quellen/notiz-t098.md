# Faktennotiz T098 Planungs-UI und Stammdatenobjekte erweitern (11.12.2026)

Quellen: Enhancement Guide TM 9.x Kap. 9.1 (eg.txt Z. 14760-15017) und 9.3 (Z. 15090-15094); U20 Mandant 510 (11.12.2026).
Vorwissen P037/P039 (Gantt fachlich, Seitenlayout) - dort schon Karten zu Seitenlayout, Gantt aktivieren, Overlap usw.

1. EG 9.1: Gantt Chart seit TM 9.2, visuelle und interaktive Planung; UI mit HTML5.
2. EG 9.1: Einbindung in die Web-Dynpro-UI (FPM/FBI) ueber eine "HTML Island" in einer Web-Dynpro-Freestyle-Komponente (UIBB);
   diese implementiert IF_FPM_UI_BUILDING_BLOCK und IF_FPM_UIBB_MODEL.
3. EG 9.1: JavaScript: generischer Wiederverwendungsteil zeichnet das Gantt; Anwendungsteil (SAP TM, Proxy) liefert Anwendungs- und
   Customizing-Daten und mappt zwischen Gantt und Anwendungsdaten. Erweitern des JavaScript-Codes ist (Stand TM 9.2/9.3) nicht moeglich.
4. EG 9.1: Moeglich: Layout des Transportation Cockpit und Farbschema des Gantt definieren.
5. EG 9.1 Schritt 1: NWBC Application Administration > Planning > General Settings > Page Layouts > Page Layouts for Transportation
   Cockpit; New; Felder Page Layout (z. B. ZENH_GANTT_CHART), Validity (User/alle/Rolle), Activate Command Line, Transportation Proposal Layout.
6. EG 9.1 Schritt 2: Abschnitt Visibility Pushbutton = welche Actions in der Cockpit-Toolbar sichtbar sind.
7. EG 9.1 Schritt 3: je Bereich Position, Breite, Sichtbarkeit; Beispiel Gantt Chart Bottom Left, 50 %, Gantt-Layout aus Customizing.
8. EG 9.1 Schritt 4: Gantt-Customizing: IMG TM > Basic Functions > Gantt Chart.
9. EG 9.1 Schritt 5: Define Color Schemes and Patterns for Gantt Chart: Farbschemata und Muster fuer Aktivitaeten, Ressourcen;
   Schwellwerte (z. B. Farbwechsel bei Kapazitaet); eigene Farben per RGB; Muster z. B. fuer den Status einer Aktivitaet.
10. EG 9.1 Schritt 6: Define Field Lists and Label Schemes for Gantt Chart: Feldlisten = Spalten im Selection Panel; vorher Felder und
    ihre Quelle definieren. Strukturen: Activity /SCMTMS/S_GNT_ACTIVITY; Freight Unit und Road Freight Order /SCMTMS/S_GNT_ORDER
    (Felder TOR Root); Handling Resource, Trailer, Trailer Unit, Truck /SCMTMS/S_GNT_RESOURCE.
11. EG 9.1: Fuellen zur Laufzeit per MOVE-CORRESPONDING; nur Felder der Feldlisten des Layouts werden gelesen (Performance).
    Extension Field am Root von /SCMTMS/TOR ist automatisch in /SCMTMS/S_GNT_ORDER und wird gefuellt. Feld, das der Standard
    nicht liest: zusaetzlich zur DDIC-Struktur Erweiterungscode in der Datenbereitstellungsklasse (kein automatisches Move-Corresponding).
12. EG 9.1: Labels: z. B. Balken mit Quellort am Anfang, Belegnummer in der Mitte, Zielort am Ende; Tooltip-Label kombiniert Felder.
13. EG 9.1 Schritt 7: Define Layouts for Gantt Charts: Hierarchien, Views, Layouts; Standard liefert vordefinierte, eigene moeglich.
14. EG 9.1: Abschnitt nur Entwurf.
15. EG 9.3 "Master Data Objects": nur "(This is a draft Version! To be completed in the next version)" - kein Inhalt.
16. U20: /SCMTMS/S_GNT_ORDER ("Gantt-Diagramm-Struktur fuer Auftraege"), /SCMTMS/S_GNT_ACTIVITY, /SCMTMS/S_GNT_RESOURCE vorhanden,
    Paket /SCMTMS/GNT_CUST. /SCMTMS/S_GNT_ORDER enthaelt "include /scmtms/s_tor_root_k".

Nicht aufgenommen: Name der Datenbereitstellungsklasse (im Guide nicht genannt); Stammdaten-Erweiterung (EG 9.3 leer; T027 deckt
Stammdaten-BOs am Beispiel Location ab); Einzelwerte der Beispieltabelle Schritt 3 (im Text verrutscht).
