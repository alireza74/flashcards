# Notiz T084 Daten aus externen Quellen anzeigen

Quelle: `eg.txt` 5.4.6 (Z. 8398-8862). U20 am 11.12.2026 nicht erreichbar (Verbindungs-Timeout), nichts geprueft.

## EG 5.4.6
1. Anwendungsfall aus einem Kundenprojekt: externe Daten (nicht aus TM) auf der Freight-Order-UI zeigen. Reiter Document Reference zeigt Shipment-Nummern (aus ERP); zu diesen Shipments sollen Seriennummern der Produkte aus ERP gelesen und angezeigt werden.
2. Simulation der externen Quelle: Tabelle `ZENH_D_SERNUM` (SE11), Auslieferungsklasse A, Pflege erlaubt; Felder MANDT, BTD_ID, SERNUM_IDX, SERNUM, INUSE, WEIGHT, WEIGHT_UOM; Referenz WEIGHT -> WEIGHT_UOM; Erweiterungskategorie "Can Be Enhanced (deep)"; Datenart APPL1, Groessenkategorie 4, Pufferung nicht erlaubt.
3. Das FBI View `/SCMTMS/TOR_DOCREF` (Reiter Document Reference) ansehen: SE84 -> Web Dynpro -> Component Configuration -> Configurator starten. Dort stehen UI-Struktur, Mapper-Klasse und Exit-Interface-Klasse.
4. Kopien: Mapper `/SCMTMS/CL_UI_CONVERSION_TOR` -> `ZCL_ENH_UI_CONVERSION_SERNUM` (SE24); Exit-Interface-Klasse `/SCMTMS/CL_UI_VIEWEXIT_TOR` -> `ZCL_ENH_UI_VIEWEXIT_SERNUM` (SE24); Node-UI-Struktur `/SCMTMS/S_UI_CMN_DOCREF` -> `ZENH_S_UI_SERNUM` (SE11).
5. In `ZENH_S_UI_SERNUM` alle externen Felder aufnehmen (die Tabellenfelder ausser MANDT und BTD_ID).
6. Neues FBI View `ZENH_SERNUM`: Komponente `/BOFU/FBI_VIEW`; Kopf: BO `/SCMTMS/TOR`, Knoten DOCREFERENCE, Node-UI-Struktur `ZENH_S_UI_SERNUM`, Mapper `ZCL_ENH_UI_CONVERSION_SERNUM`, Exit-Interface-Klasse `ZCL_ENH_UI_VIEWEXIT_SERNUM`.
7. Neues List UIBB: Komponente `FPM_LIST_UIBB_ATS`, Konfiguration `ZENH_WDCC_SERNUM`, Feeder `/BOFU/CL_FBI_GUIBB_LIST_ATS`, Feeder-Parameter = FBI View `ZENH_SERNUM`; alle Felder von `ZENH_S_UI_SERNUM` als Spalten.
8. In `/SCMTMS/WDCC_FRE_ORDER` im Customizing-Modus das List UIBB auf dem Overview Page Schema einfuegen (Window `LIST_WINDOW`).
9. Wire: Quelle `FPM_FORM_UIBB` / `/SCMTMS/WDCC_TOR_INIT_SCREEN`, Port Type Collection, Port Identifier CO, Connector `/BOFU/CL_FBI_CONNECTOR`, Source Node Association DOCREFERENCE. Customizing sichern.
10. Mapper `BUILD_MAP_TABLE`: am Anfang `mv_call_exit = abap_true`; das zwingt zur Laufzeit den Aufruf von `CALL_EXIT_METHOD`.
11. In `CALL_EXIT_METHOD` (Code: `call_exit_meth`) bei `mv_ui_struct = 'ZENH_S_UI_SERNUM'` die statische Methode `ZCL_ENH_SERNUM_EXT_ACCESS=>READ_SERIAL_NUMBERS` mit CHANGING `ct_ui_data` rufen.
12. `CT_UI_DATA` enthaelt beim Aufruf zunaechst die Daten des Reiters Document Reference (Quelle BO `/SCMTMS/TOR`, Knoten DOCREFERENCE im FBI View).
13. `READ_SERIAL_NUMBERS`: CHANGING `CT_UI_DATA` TYPE ANY_TABLE. Ablauf: BTD_IDs der Eintraege mit `BTD_TCO = 'I001'` (Shipment; abhaengig vom Customizing der BTD-Typcodes) sammeln -> SELECT aus der externen Quelle -> `CT_UI_DATA` neu aufbauen: DOCREFERENCE-Attribute (KEY, BTD_ID, ...) plus externe Felder.
14. Hinweis: Zugriff auf externe Quellen mit hoechstmoeglicher Performance bauen; im echten Einsatz Puffer erwaegen, der nur bei Bedarf neu liest.
15. Test: Freight Order mit Eintrag auf Document Reference (Reiter ggf. per Personalisierung einblenden); Eintrag in `ZENH_D_SERNUM` mit gleicher BTD_ID (Verbindung zwischen BO-Eintrag und externem Eintrag).

## EG-Fehler / Auffaelligkeiten
- Code weist `ls_sernum_ui-btd_tco_txt` zweimal zu; `btditem_tco_txt` wird nicht gefuellt.
- Struktur `ZENH_S_SERNUM` im Code verwendet, im Guide nicht angelegt.
- Methodenname im Text `CALL_EXIT_METHOD`, im Code `call_exit_meth`.

## U20 Mandant 510 (11.12.2026)
16. Existieren: `/SCMTMS/CL_UI_CONVERSION_TOR` (Paket `/SCMTMS/UI_TOR`), `/SCMTMS/CL_UI_VIEWEXIT_TOR`, `/SCMTMS/S_UI_CMN_DOCREF`, `/BOFU/CL_FBI_GUIBB_LIST_ATS`, `/BOFU/CL_FBI_CONNECTOR`. WDY_CONFIG_DATA: `/SCMTMS/TOR_DOCREF` -> `/BOFU/FBI_VIEW`; `/SCMTMS/WDCC_FRE_ORDER` -> `FPM_OVP_COMPONENT`; `/SCMTMS/WDCC_TOR_INIT_SCREEN` -> `FPM_FORM_UIBB`.
17. `/SCMTMS/CL_UI_CONVERSION_TOR` erbt von `/SCMTMS/CL_UI_CONVERSION`. Dort: Attribut `MV_CALL_EXIT` (BOOLEAN), Methode `CALL_EXIT_METH` (leer, `RETURN`), Aufruf in `/BOFU/IF_FBI_VIEW_DATA_MAPPER~MAP_DATA_BO_NODE_TO_UI` bei `mv_call_exit = abap_true`. `BUILD_MAP_TABLE` der TOR-Klasse setzt `mv_call_exit = abap_true` fuer viele Standardstrukturen.
