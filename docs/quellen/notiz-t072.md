# Notiz T072 FPM: UI-Bausteine (UIBB)

Quelle: `eg.txt` 5, 5.1, 5.1.1 (Z. 6600-6671), U20 Mandant 510 (11.12.2026). Fakten zu Feeder-Klassen in `notiz-t073.md`.

## EG 5 / 5.1
1. UI von TM 9.0 ist mit Floor Plan Manager (FPM) und FPM BOBF Integration (FBI) gebaut; beide erlauben UI-Erweiterung per Konfiguration statt zusaetzlichem Code.
2. Kapitel 5 behandelt nur Grundlagen; Beispiele am Freight-Order-UI, Prinzipien gelten fuer jedes TM-UI. Fuer komplexere Erweiterungen mehr FPM-/FBI-Wissen aufbauen.
3. TM nutzt FPM seit Release 8.0. FPM ist eine Web-Dynpro-ABAP-Anwendung: Framework fuer neue Web-Dynpro-ABAP-Oberflaechen nach den SAP UI-Richtlinien.
4. FPM erlaubt die modifikationsfreie Zusammensetzung einzelner User Interface Building Blocks (UIBBs).

## EG 5.1.1
5. FPM setzt anwendungsspezifische Views (UIBBs) zu einer Anwendung zusammen -> einheitliche Struktur und einheitliches Interaktionsverhalten.
6. Statt individueller Web-Dynpro-Anwendung stellt FPM vordefinierte Generic UI Building Blocks (GUIBBs) bereit, wiederverwendbar zum Bau von UIBBs.
7. GUIBBs im TM-8.0-UI:
   - Overview Page `FPM_OVP_COMPONENT`: allgemeines Layout; Titelleiste, Toolbar, ein oder mehrere UIBBs.
   - Form GUIBB `FPM_FORM_UIBB`: flache Sammlung von Eingabeelementen, zeigt eine flache Struktur; braucht form-kompatible Feeder-Klasse.
   - List GUIBB `FPM_LIST_UIBB`: zeigt interne Tabelle; list-kompatible Feeder-Klasse.
   - Tree GUIBB `FPM_TREE_UIBB`: interne Tabelle hierarchisch; tree-kompatible Feeder-Klasse.
   - Tabbed GUIBB `FPM_TABBED_UIBB`: Registerleiste mit weiteren UIBBs, optional Master-UIBB darueber; keine Feeder-Klasse (manchmal fuer Layout missbraucht, dafuer nicht gedacht).
8. Anwendung liefert nur Daten und Layout-Konfiguration; Rendering macht das Framework.
9. GUIBBs ermoeglichen UI-Kompositionen ohne Aenderung des Anwendungscodes -> modifikationsfreie Kunden-UI-Erweiterungen.
10. Komposition (Konfiguration) in einer Design-Time-Anwendung (Web-Anwendung): Feldattribute, Position, Layout.
11. GUIBBs sind Design-Vorlagen: zur Design Time definiert die Anwendung Daten und Konfiguration; die konkrete Anzeige erzeugt das GUIBB erst zur Laufzeit, automatisch aus der Konfiguration.

## U20
12. TADIR: `FPM_OVP_COMPONENT` und `FPM_TABBED_UIBB` = WDYN in Paket `APB_FPM_CORE`; `FPM_FORM_UIBB`, `FPM_LIST_UIBB`, `FPM_TREE_UIBB` = WDYN in Paket `APB_FPM_GUIBB`.
