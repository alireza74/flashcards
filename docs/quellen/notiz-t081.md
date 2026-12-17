# Notiz T081 Neuer Reiter mit Daten aus einem Unterknoten

Quelle: `eg.txt` 5.4.3 (Z. 7627-7867). U20: siehe Stand-Datei.

1. Ziel: neuer Unterknoten der Freight Order; Daten als Liste auf einem Reiter, mit Toolbar-Actions.
2. Schritt 1: Unterknoten unter ROOT mit Kardinalitaet 1:N anlegen (Beispiel `ZENH_ROOT_SUBNODE`, 3.3.5).
3. Schritt 2: Editor fuer neue Web-Dynpro-Komponentenkonfiguration: `https://[server]:[port]/sap/bc/webdynpro/sap/configure_component`. Component Name `FPM_LIST_UIBB_ATS`, Configuration ID `ZENH_WDCC_DEMO_LIST_UIBB`, Knopf New. Neue Konfiguration ist kein SAP-Standard, gehoert dem Kunden/Partner.
4. Schritt 3: Beschreibung, Paket (lokal oder transportierbar -> Transportauftrag).
5. Schritt 4: Feeder-Klasse `/BOFU/CL_FBI_GUIBB_LIST_ATS` (vordefiniert).
6. Schritt 5: "Edit Parameters": Business Object `/SCMTMS/TOR`, Node `ZENH_ROOT_SUBNODE` = Datenquelle fuer die Feeder-Klasse.
7. Schritt 6 Spalten: List UIBB Schema -> Knopf "Column" -> Popup mit allen Attributen des Knotens. Pro Spalte Display Type (Text View, Input Field, Checkbox ...), Header, ferner Tooltip, F4-Suchhilfe usw.
8. Schritt 6 Toolbar: Toolbar Schema -> "Toolbar Element" -> Popup mit FBI-Standard-Actions (z. B. Create, Delete) und allen Actions des Knotens. Beispiel: Create und Delete. Pro Element Display Type, Explanation Text, Text, Tooltip; ferner Hotkey, Image Source.
9. Schritt 7: sichern -> Konfiguration kann in die FO-UI eingebunden werden.
10. Schritt 8: FO-UI mit `sap-config-mode=X`, technische Hilfe (Kontextmenue rechte Maustaste) zeigt Start-Komponentenkonfiguration `/SCMTMS/WDCC_FRE_ORDER`. Gibt es schon ein Component Customizing: Link "Start Component -> Component Customizing". Sonst anlegen ueber `https://[server]:[port]/sap/bc/webdynpro/sap/customize_component`, Beschreibung, ggf. Transportauftrag.
11. Schritt 9: Reiter Navigation rechts -> Main Page -> Overview Page Schema (`/SCMTMS/WDCC_FRE_ORDER` konfiguriert eine Overview Page Component).
12. Schritt 10: Knopf "UIBB" -> "List Component".
13. Schritt 11: Attribute: Component `FPM_LIST_UIBB_ATS`, Window Name `LIST_WINDOW`, Configuration ID `ZENH_WDCC_DEMO_LIST_UIBB`, Instance ID 1, Title "Enhancement Node Demo Data".
14. Schritt 12: Wire Schema, Knopf "Wire". Wire verbindet neues UIBB mit dem UI-Teil, der die aktuelle BO-Instanz kennt. "Correct wiring is essential."
15. Wire-Attribute (Tabelle im Text verrutscht, Zuordnung nach Reihenfolge): Component `FPM_LIST_UIBB_ATS`; Configuration ID `ZENH_WDCC_DEMO_LIST_UIBB`; Instance ID 1; Source Component `FPM_FORM_UIBB`; Source Configuration Name `/SCMTMS/WDCC_TOR_INIT_SCREEN` (Einstiegsbild der FO-UI mit FO-Nummer); Source Node Association `ZENH_ROOT_SUBNODE` (Komposition ROOT -> Unterknoten); Port Type Collection; Port Identifier CO; Connector Class `/BOFU/CL_FBI_CONNECTOR` (Grundfunktionen zur Verbindung von FPM, FBI und BOBF).
16. Laufzeit: ROOT haelt die bearbeitete FO-Instanz; ueber die BOPF-Assoziation ROOT -> Unterknoten holt das neue List UIBB die Daten.
17. Schritt 13: sichern; Liste als Reiter, Anzeigen und Bearbeiten der Unterknoten-Instanzen einer FO.

EG-Fehler: Unterknoten heisst mal `ZENH_ROOT_SUBNODE`, mal `ZENH_SUBNODE`; Wire-Tabelle im Text verrutscht.

## U20 Mandant 510 (11.12.2026)
18. WDY_CONFIG_DATA: `/SCMTMS/WDCC_TOR_INIT_SCREEN` = `FPM_FORM_UIBB`; `/SCMTMS/WDCC_FRE_ORDER` = `FPM_OVP_COMPONENT`.
19. SEOCLASS: `/BOFU/CL_FBI_GUIBB_LIST_ATS`, `/BOFU/CL_FBI_CONNECTOR` existieren.
