# Notiz T078 Feld auf der Freight-Order-Oberflaeche

Quelle: Enhancement Guide TM 9.x, Kap. 5.4.1 (`eg.txt` Z. 7210-7458). U20: siehe unten.

1. Beispiel: Gruppe von Erweiterungsfeldern auf dem Reiter General Data der Freight-Order-UI. (EG 5.4.1)
2. Schritt 1: Freight-Order-UI (Anzeigen) aus dem Benutzermenue starten, `sap-config-mode=X` in der URL, Show Customizable Areas. Alternative: in NWBC ueber Technical Help zum Component Customizing. (EG 5.4.1)
3. Schritt 2: Freight Order anzeigen, Reiter General Data (FORM UIBB), oberster Bereich -> erster Form UIBB; Ziel: neue Gruppe mit 3 Erweiterungsfeldern; Schraubenschluessel startet den Configurator. (EG 5.4.1)
4. Zu erweiternde Standardkonfiguration: `/SCMTMS/WDCC_FRE_ORDER_GEN_GNINF`. (EG 5.4.1) EG nennt im Alternativweg einmal `/SCMTMS/WDCC_FRE_ORDER_GNINF` (Widerspruch). Editor muss im Edit-Modus sein.
5. Schritt 3: in der Konfiguration General Settings -> Feeder Class Parameters: dort FBI View und ggf. Business Object & Node. Ist der UIBB direkt einem BO-Knoten zugeordnet: Felder direkt am Knoten anlegen, weiter mit Schritt 5. (EG 5.4.1)
6. Im Beispiel: FBI View `/SCMTMS/FRE_ORDER_GEN`, keine direkte Knotenzuordnung -> FBI View anzeigen, um BO/Knoten zu finden. (EG 5.4.1)
7. Schritt 4: FBI View anzeigen: Alternative 1 `SE84` > Repository Information System > Web Dynpro > Component Configurations, Feld Component Configuration, F8, Eintrag markieren, F7, Display Configuration. Alternative 2: Web-Dynpro-Anwendung `WD_ANALYZE_CONFIG_COMP`. (EG 5.4.1)
8. FBI View `/SCMTMS/FRE_ORDER_GEN` gehoert zu BO `/SCMTMS/TOR`, Knoten ROOT; Node UI Structure `/SCMTMS/S_UI_FRE_ORDER_GEN`. (EG 5.4.1)
9. Schritt 5: Erweiterungsfelder am Knoten anlegen (EG 3.4.3): Append-Struktur zum Extension Include; Beispiel Extension Include `/SCMTMS/INCL_EEW_TOR_ROOT`, Append `ZENH_DEMO_TOR_ROOT` mit `ZENH_ENTRY_DATE` (`/SCMTMS/DATETIME`), `ZENH_PURORG_ID` (`/SCMTMS/PURCH_ORG_ID`), `ZENH_APPROVED` (`FLAG`). (EG 5.4.1)
10. Enthaelt die UI-Struktur des FBI View das Extension Include automatisch, sind die Felder schon im Feldkatalog -> weiter mit Schritt 7. (EG 5.4.1)
11. Schritt 6: UI-Struktur in `SE11` pruefen. Wenn nicht enthalten, zwei Optionen: (a) Extension Include `/SCMTMS/INCL_EEW_TOR_ROOT` in die UI-Struktur aufnehmen - einfach, aber moeglicher UI-Performance-Overhead durch Felder, die dieser UIBB nicht braucht; (b) eigenes Append in der UI-Struktur nur mit den benoetigten Feldern. (EG 5.4.1)
12. Schritt 7: Konfiguration erweitern: Add Group; Text "Demo Enhancement Group", Start Row/Column 13/A, End Row/Column 13/H. Dann Abschnitt Form UIBB Schema -> Element -> Add Element at Next Level; Felder im Popup markieren, OK. Reihenfolge mit Up/Down; Attribute im unteren Bereich; Beispiel Flag: Display Type Check Box, Tooltip. (EG 5.4.1)
13. Schritt 8: Label-Texte: ab NW 7.31 kein direkter Label-Text in der Konfiguration (NW 7.02 ging das); Label kommt automatisch aus dem Datenelement (DDIC). Eigene, uebersetzbare Labels: OTR-Texte mit `SOTR_EDIT` anlegen und im FBI View des UIBB den Erweiterungsfeldern zuordnen. (EG 5.4.1)
14. Schritt 9: Save, ggf. Transportauftrag; Test: Customizing-Modus aus (`sap-config-mode` leer), Freight Order anzeigen, Gruppe pruefen, im Aendern-Modus Daten eingeben, sichern, UI schliessen und wieder oeffnen -> Werte gespeichert. (EG 5.4.1)

EG-Auffaelligkeiten: Konfigurationsname (Punkt 4) zweimal unterschiedlich; Verweis "section 2.3" fuer FBI View (gemeint 5.2); Web-Dynpro-Anwendung "section 5.4" (gemeint 5.3).

## U20 Mandant 510 (11.12.2026)

15. `WDY_CONFIG_DATA`: `/SCMTMS/FRE_ORDER_GEN` existiert, Komponente `/BOFU/FBI_VIEW` (= FBI View). (U20)
16. Weder `/SCMTMS/WDCC_FRE_ORDER_GEN_GNINF` noch `/SCMTMS/WDCC_FRE_ORDER_GNINF` existieren in U20. Vorhanden: `/SCMTMS/WDCC_FRE_ORDER_GEN` (Komponente `FPM_COMPOSITE_UIBB`); Form-Konfigurationen mit GNINF z. B. `/SCMTMS/WDCC_FOR_GEN_GNINF` (Komponente `FPM_FORM_UIBB_GL2`). Welche Form-Konfiguration auf dem FO-Reiter General Data liegt, nicht geprueft. (U20)
17. `DD03L` zu `/SCMTMS/S_UI_FRE_ORDER_GEN`: enthaelt `.INCLUDE /SCMTMS/INCL_EEW_TOR_ROOT` (Position 0093) -> in U20 sind Erweiterungsfelder am TOR-ROOT automatisch in der UI-Struktur (Schritt 6 entfaellt hier). (U20)
18. Transaktionen `SOTR_EDIT` und `SE84` vorhanden (`TSTC`). (U20)
