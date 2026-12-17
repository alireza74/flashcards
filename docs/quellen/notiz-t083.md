# Notiz T083 Action mit Parameter-Popup

Quelle: `eg.txt` 5.4.5 (Z. 8035-8397). U20: siehe Stand-Datei.

1. Ziel: Parameter-Action, die vor der Ausfuehrung ein Popup zur Eingabe der Parameter zeigt; zugleich Muster fuer ein Bestaetigungs-Popup mit OK und Cancel.
2. Schritt 1: `/BOBF/CUST_UI`, Enhancement-Action am ROOT der Freight Order (TOR): Action Name `ZENH_POPUP_PARAM_ACT`, Implementing Class `ZCL_ENH_A_POPUP_PARAM_ACT`, Parameter Structure `ZENH_S_A_POPUP_PARAM_ACT`, Action Cardinality Multiple Node Instances, Extensible Yes.
3. Parameterstruktur: `ZENH_COMMENT` (Typ `/SCMTMS/DESCRIPTION`), `ZENH_WORKS_IND` (Boolean). Erweiterungskategorie fuer die Struktur definieren, sichern, aktivieren. Ihre Felder lassen sich spaeter auf das Popup legen.
4. Nachrichtenklasse `ZENH_MESS` (SE91): 001 "Yes, it works! &1", 002 "No, it doesn't work! &1".
5. EXECUTE: `ASSIGN is_parameters->* TO <fs_parameters>` (Typ der Parameterstruktur); msgv1 = zenh_comment; wenn zenh_works_ind = abap_true -> `s001`, sonst `e002`; dann `msg_helper_add_symsg` in `eo_message`. (Unbenutzte Variable `lr_act_param TYPE REF TO /scmtms/s_tor_a_conf` im EG-Code.)
6. Schritt 2: `configure_component`: Component Name `FPM_FORM_UIBB`, Configuration ID `ZENH_WDCC_POPUP_ACTION` (Form mit den Action-Parametern als Eingabefelder).
7. Schritt 3: Beschreibung, Paket (`$TMP` oder eigenes), Transportauftrag.
8. Schritt 4: Feeder-Klasse `/BOFU/CL_FBI_GUIBB_ACTPRM_FDR` = generische Action-Parameter-Feeder-Klasse des FBI; nutzt die Parameter der zugeordneten Action.
9. Schritt 5: Feeder-Parameter: Business Object `/SCMTMS/TOR`, Node ROOT, Action `ZENH_POPUP_PARAM_ACT`, Action Parameter UI Structure `ZENH_S_A_POPUP_PARAM_ACT` (hier 1:1 die Parameterstruktur).
10. Schritt 6: Form UIBB Schema -> Element -> Add Group; Group Title "Enhancement Parameter Action"; Group Type beeinflusst Layout (Beispiel "Half Width, 1 Column" = eine Spalte; andere Optionen z. B. zwei Spalten, eine Zeile).
11. Schritt 7: Gruppe markieren -> "Child Element" -> Felder hinzufuegen. Weil UI-Struktur = Parameterstruktur, entsprechen die Felder genau den Action-Parametern; sonst braucht man eine **Action Parameter UI Mapper Class** in den Feeder Class Parameters. Felder: ZENH_COMMENT Label Comment, Display Type Input Field; ZENH_WORKS_IND Label "Flag whether it works or not", Check Box.
12. Schritt 8: sichern -> Popup-Definition fertig.
13. Schritt 9: `customize_component` fuer `FPM_OVP_COMPONENT` / `/SCMTMS/WDCC_FRE_ORDER` (Standardkonfiguration der FO-UI); New oder "Continue in Change Mode".
14. Schritt 10: Bereich Navigation -> New -> **Dialog Box**; Page ID `ENH_PARAM_ACTION`, Title "Demo Enhancement Parameter Action" (System schlaegt Werte vor).
15. Schritt 11: Dialog Name "Enhancement Parameter Action", **Button Sets** "OK and Cancel (OK is default button)", Tooltips fuer OK/Cancel, Action Type "Close Validation-Independent". Button Sets legt die Knoepfe des Popups fest; Default-Knopf hat den Fokus.
16. Schritt 12: Preview der Dialog Box, Abschnittsinhalt doppelklicken, Inhalt zuordnen: Component `FPM_FORM_UIBB`, Window Name `FORM_WINDOW`, Configuration ID `ZENH_WDCC_POPUP_ACTION`, Rendering Type "Without Panel", Title.
17. Schritt 13: Component Customizing sichern.
18. Schritt 14: Application Controller customizen: Text nennt `/SCMTMS/WDCC_APPCC`, Tabelle nennt Component Name `/BOFU/WDC_FBI_CONTROLLER`, Configuration ID `/SCMTMS/WDCC_FRE_ORDER` ("The standard SAP TM Application Controller Configuration") -> Widerspruch im EG. Hier wird die BOPF-Action dem Popup zugeordnet.
19. Schritt 15: Bereich Component-Defined -> Configuration Context -> Eintrag Tree List, Kontextmenue "Add actParamConfig": cfgIndex (naechste Nummer), Business Object `/SCMTMS/TOR`, Node ROOT, Action `ZENH_POPUP_PARAM_ACT`, Dialog Box ID `ENH_PARAM_ACTION` (Final-Flag jeweils nicht gesetzt).
20. Schritt 16: sichern. Schritt 17: Knopf in der Haupt-Toolbar wie 5.4.4, Action `ZENH_POPUP_PARAM_ACT` zuordnen.
21. Ergebnis: Klick -> Popup, Werte eingeben, OK fuehrt Action mit den Werten aus, Cancel bricht ab.

EG-Fehler: Widerspruch Application-Controller-Konfiguration (Z. 18); "From UIBB" statt Form UIBB; in Schritt 9 Satz "This new configuration will define a From UIBB..." aus Schritt 2 kopiert; unbenutzte Variable im Code.

## U20 Mandant 510 (11.12.2026)
22. WDY_CONFIG_DATA: `/SCMTMS/WDCC_APPCC` = Komponente `/BOFU/WDC_FBI_CONTROLLER`; `/SCMTMS/WDCC_FRE_ORDER` = `FPM_OVP_COMPONENT`. -> Widerspruch aufgeloest: Application Controller ist `/SCMTMS/WDCC_APPCC`; die EG-Tabelle (Configuration ID `/SCMTMS/WDCC_FRE_ORDER`) ist falsch.
23. SEOCLASS: `/BOFU/CL_FBI_GUIBB_ACTPRM_FDR` existiert.
