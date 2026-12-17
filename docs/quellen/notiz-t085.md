# Notiz T085 Einfache eigene Oberflaeche

Quelle: `eg.txt` 5.4.7 (Z. 8863-9528). U20 am 11.12.2026 nicht erreichbar, nichts geprueft.

## EG 5.4.7
1. TM nutzt FPM fuer Web Dynpro ABAP (NetWeaver-Standardtechnik). Feeder-Klassen verbinden FPM-UIs mit der Anwendung; Interfaces z. B. `IF_FPM_GUIBB_FORM`, `IF_FPM_GUIBB_LIST`, `IF_FPM_GUIBB_SEARCH`, `IF_FPM_GUIBB_TREE`.
2. `GET_DEFINITION` definiert den Feldkatalog; `GET_DATA` liefert zur Laufzeit die Daten.
3. FBI liefert generische, fertig implementierte Feeder-Klassen; damit neue UI auf bestehendem BOPF-BO ohne eigenen Code (komplexere UIs brauchen ggf. Code, z. B. in einer Exit-Klasse eines FBI View).
4. Beispiel: kleine UI auf Freight Order BO `/SCMTMS/TOR` von Grund auf.
5. Schritt 1: SE80, Web-Dynpro-Anwendung `ZENH_TOR_UI`, Komponente `FPM_OVP_COMPONENT`, Interface View `FPM_WINDOW`, Plug `DEFAULT`; Paket z. B. `$TMP`.
6. Schritt 2: Kontextmenue Create/Change Configuration -> Anwendungskonfiguration `ZENH_TOR_UI`. Zum Transportieren ein Paket nehmen, das bei jedem Schritt einen Transportauftrag verlangt.
7. Schritt 3: Abschnitt Assign Web Dynpro Component -> Assign Configuration Name: WDCC `ZENH_WDCC_TOR_UI` (Komponente `FPM_OVP_COMPONENT`) zuordnen, dann per Klick auf den Namen anlegen. Sie traegt den ganzen Inhalt der UI.
8. Schritt 4: General Settings -> Floorplan Settings -> Application Controller Settings: Web Dynpro Component `/BOFU/WDC_FBI_CONTROLLER`, Configuration Name `/SCMTMS/WDCC_APPCC`.
9. Schritt 5: Navigation: Seite INIT (Initial Page) neu, Seite MAIN (Main Page, vorbelegt).
10. Schritt 6-8: Initial Screen, SECTION_1 (One Column Layout): Form UIBB `FPM_FORM_UIBB`, Konfiguration `ZENH_WDCC_TOR_UI_ALTKEY`; Konfiguration ueber das Schraubenschluessel-Symbol in der Vorschau anlegen (oder Configure UIBB). Feeder `/BOFU/CL_FBI_GUIBB_ALTKEY_FDR`, Parameter BO `/SCMTMS/TOR`, Knoten ROOT, Alternative Key TOR_ID. Feld TOR_ID als Input Field, FPM Event ID `FPM_LEAVE_INITIAL_SCREEN` -> ENTER im Feld statt Knopf Continue.
11. Schritt 9-10: zweites Form UIBB `FPM_FORM_UIBB_GL2`, Konfiguration `ZENH_WDCC_TOR_UI_INIT` (Bootstrap-Konfiguration). Feeder `/BOFU/CL_FBI_GUIBB_BOOTSTRAP`, BO `/SCMTMS/TOR`, Knoten ROOT, URL Key Provider `/BOFU/CL_FBI_URL_KEYPROVIDER`, Preselection Key Provider `/BOFU/CL_FBI_PRSEL_KEYPROVIDER`.
12. Schritt 11: zwei Wires (Collection, CO, `/BOFU/CL_FBI_CONNECTOR`): ALTKEY -> INIT; INIT -> `/BOFU/WDC_FBI_CONTROLLER` / `/SCMTMS/WDCC_APPCC`.
13. Schritt 12-15: Main Page, Form UIBB `ZENH_WDCC_TOR_UI_ROOT`, Feeder `/BOFU/CL_FBI_GUIBB_FORM`, BO `/SCMTMS/TOR`, Knoten ROOT, Handles Toolbar = ja; Gruppen Root Node Information (TOR_ID, TOR_CAT, TOR_TYPE) und Administrative Data (CREATED_BY/ON, CHANGED_BY/ON), alle Text View. Wire INIT -> ROOT.
14. Test: in der Anwendungskonfiguration Knopf Test, TOR ID eingeben, ENTER.
15. Schritte 1-15 = Grundschritte zur Nutzung der fertigen FBI-Feeder.
16. Schritt 16: Toolbar Schema der Main Page, Global Toolbar: Standardfunktionen Save (`FPM_SAVE_1`, Event `FPM_SAVE`) und Edit (`FPM_EDIT_1`, Event `FPM_EDIT`). Im Edit Mode sind Input Fields eingabebereit, Text View bleibt nur Anzeige.
17. Schritt 17-18: Form UIBB `ZENH_WDCC_TOR_UI_BUPA` (Feeder `/BOFU/CL_FBI_GUIBB_FORM`, ROOT), Felder CONSIGNEEID, SHIPPERID, TSPID als Input Field; Wire INIT -> BUPA. Test: Carrier eingeben, sichern, F5, Aenderung ist gespeichert.
18. Schritt 19-20: List UIBB `FPM_LIST_UIBB_ATS`, Konfiguration `ZENH_WDCC_TOR_UI_ITEM`, Feeder `/BOFU/CL_FBI_GUIBB_LIST`, Knoten ITEM_TR, Handles Toolbar ja; Spalten ITEM_ID, ITEM_DESCR, PRODUCT_ID, GRO_VOL_VAL/UNI, GRO_WEI_VAL/UNI. Neu hinzugefuegte Spalten sind zunaechst Text View; fuer Eingabe Display Type Input Field. Toolbar: FBI-Actions `FBI_CREATE` und `FBI_DELETE`. Wire INIT -> ITEM mit Source Node Association ITEM_TR.

## EG-Fehler / Auffaelligkeiten
- Schritt 7: "Configuration Name FPM_FORM_UIBB" - gemeint ist Component Name (vgl. Schritt 9).
- Schritt 11: erster Wire hat Source Component `FPM_FORM_UIBB_GL2` fuer ALTKEY, angelegt wurde ALTKEY aber mit `FPM_FORM_UIBB`.
- Schritt 12 nennt Feld "View" statt "Window Name".

## U20 Mandant 510 (11.12.2026)
19. Alle Feeder und Provider existieren: `/BOFU/CL_FBI_GUIBB_ALTKEY_FDR` ("FBI Alternative Key Feeder for Initial Screen"), `/BOFU/CL_FBI_GUIBB_BOOTSTRAP`, `/BOFU/CL_FBI_URL_KEYPROVIDER`, `/BOFU/CL_FBI_PRSEL_KEYPROVIDER`, `/BOFU/CL_FBI_GUIBB_FORM`, `/BOFU/CL_FBI_GUIBB_LIST`, `/BOFU/CL_FBI_CONNECTOR`; WD-Komponente `/BOFU/WDC_FBI_CONTROLLER`; WDCC `/SCMTMS/WDCC_APPCC` zu `/BOFU/WDC_FBI_CONTROLLER`.
