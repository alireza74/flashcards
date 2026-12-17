# Notiz T082 Action in der Haupt-Toolbar

Quelle: `eg.txt` 5.4.4 (Z. 7868-8034). U20: siehe Stand-Datei.

1. Action in der Haupt-Toolbar (main tool bar) einer FPM-Anwendung geht etwas anders als in einer Komponenten-Toolbar (5.4.2).
2. Beispiel 1: Enhancement-Action `ZENH_MAINTOOLBAR_ACTION` am ROOT der Freight Order (TOR) liegt schon vor; EXECUTE gibt Infonachricht `i008(/scmtms/ui_messages)` ueber `msg_helper_add_symsg` in `eo_message` aus.
3. Schritt 1: FO-Anzeige-UI im Customizing-Modus (URL, 5.3), Beispiel-FO anzeigen.
4. Schritt 2: Komponentenkonfiguration `/SCMTMS/WDCC_FRE_ORDER` wird customized; ggf. zuerst Component Customizing anlegen.
5. Schritt 3: Main Page -> rechts Toolbar Schema -> Eintrag **Global Toolbar** (enthaelt Knoepfe der Haupt-Toolbar der FO-UI) markieren.
6. Schritt 4: "Toolbar Element" -> im Popup anwendungsspezifischen **Function Button** waehlen -> OK. Dort auch Standardfunktionen Save, Cancel, Edit sowie Button Choices, Toggle Buttons, Dropdown List Boxes, Links.
7. Schritt 5: Attribute: Text "Enhancement Main Toolbar Button", Tool Tip "An Enhancement Action on the main toolbar", FPM Event ID `ZENH_MAINTOOLBAR_ACTION`, Action Type Standard. Event-Parameter `FBI_RAISED_BY_TOOLBAR` = X.
8. Schritt 6: sichern -> Knopf in der Haupt-Toolbar nutzbar.
9. FPM Event ID = Action-Name -> Ausfuehrung generisch, ohne weiteren Code.
10. Weg 2 (beliebiger Code, kein BO-Action-Bezug): Zu jeder Anwendungskonfiguration (z. B. `/SCMTMS/FRE_ORDER`) gibt es eine FBI View nach Namensregel `[Anwendungskonfiguration]_HTLB`, hier `/SCMTMS/FRE_ORDER_HTLB`. Sie behandelt die Toolbar der Anwendung; ihre Exit-Klasse wird automatisch gerufen.
11. Beliebige FPM Event ID (z. B. MyEventID) -> in der Exit-Klasse der HTLB-View, Methode `ADAPT_EVENT`, behandeln.
12. Exit-Klasse finden: technische Hilfe -> Anwendungskonfiguration; SE84 -> Repository Information System -> Web Dynpro -> Component Configuration, `/SCMTMS/FRE_ORDER_HTLB`, F8, Doppelklick, "Display Configuration"; Reiter Header, Feld **Exit Interface Class**: `/SCMTMS/CL_UI_VIEWEXIT_TOR`.
13. Laufzeit: FPM Event ID steht in `ADAPT_EVENT` im Parameter `IV_EVENTID`. Muster: `CASE iv_eventid. ... WHEN MyEventId. CALL METHOD MyEventIdHandler(). ...` (Pseudocode); EG-Rat: Code in eine eigene Methode, bei Kundenerweiterungen z. B. einer lokalen Klasse.
14. Weitere Parameter von ADAPT_EVENT im Beispiel: `ir_event_data`, `it_selected_rows`, `cv_failed`.

EG-Fehler/Unklarheiten: Verweis "FPM Event ID (see step 4 above)" - die Event ID steht in Schritt 5; Leerzeichen in "/SCMTMS/ FRE_ORDER"; Beispielcode ist Pseudocode (MyEventId ohne Anfuehrungszeichen); EG sagt nicht, mit welcher Erweiterungstechnik man Code in die SAP-Klasse `/SCMTMS/CL_UI_VIEWEXIT_TOR` bringt.

## U20 Mandant 510 (11.12.2026)
15. WDY_CONFIG_DATA: `/SCMTMS/FRE_ORDER_HTLB` = `/BOFU/FBI_VIEW`. Klasse `/SCMTMS/CL_UI_VIEWEXIT_TOR` existiert, implementiert `/BOFU/IF_FBI_VIEW_EXITINTF_RUN` (und `/SCMTMS/IF_UI_VIEWEXIT`).
16. `ADAPT_EVENT` ist `/BOFU/IF_FBI_VIEW_EXITINTF_RUN~ADAPT_EVENT`; darin Kommentar "Check for HTLB events", `CASE iv_eventid` mit `/scmtms/if_ui_tor_c=>sc_action_htlb-book_root_crt_trq` -> `htlb_adapt_event_crt_trq`; danach `CASE iv_node_key` verteilt auf `root_adapt_event`, `item_adapt_event`, `stop_adapt_event` usw.
17. Exit-Klasse in der HTLB-View selbst (Header) nicht gelesen.
