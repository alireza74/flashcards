# Notiz T080 Eigene Action in einer Toolbar

Quelle: `eg.txt` 5.4.2 (Z. 7459-7626). U20: siehe Stand-Datei.

1. Beispiel: neue Action auf der Toolbar des Reiters Items der Forwarding-Order-UI (Tree UIBB). Konfigurationsmodus `sap-config-mode = X`, "Show Customizable Areas", Schraubenschluessel; alternativ technische Hilfe, "Component Customizing". Editor im Bearbeitungsmodus.
2. Standardkonfiguration: `/SCMTMS/WDCC_FWD_ORDER_ITM`. Ggf. Component Customizing anlegen (5.3). Im Bereich Preview sieht man die Toolbar - sie liegt direkt in dieser Konfiguration.
3. Feeder Class Parameters: FBI View `/SCMTMS/TRQ_ITM`. Beispiel fuer Related Views (5.2.1): Reiter Related Views zeigt `/SCMTMS/TRQ_ITM_SEAL`, BO-Knoten ITEMSEAL (Plombeninfos zu FWO-Positionen), liefert Zusatzdaten zur Haupt-View.
4. FBI View `/SCMTMS/TRQ_ITM` -> BO `/SCMTMS/TRQ` (Forwarding Order), Knoten ITEM. Dieser Knoten liefert die Daten und stellt seine Actions in den zugehoerigen UIBB-Konfigurationen bereit.
5. Enhancement-Action in der BOPF Enhancement Workbench anlegen (3.3.6): Beispiel `ZENH_TRQ_ITEM_DEMO_ACTION`, Klasse `ZCL_ENH_A_TRQ_ITEM_DEMO_ACTION`. Action Cardinality = Multi Node Instances, Flag "Action can be enhanced" gesetzt.
6. Beispiel-EXECUTE: Infonachricht `s008(/scmtms/ui_messages)` per `MESSAGE ... INTO lv_temp`, dann `/scmtms/cl_common_helper=>msg_helper_add_symsg` in `eo_message`. Nachricht erscheint auf der UI. Geht mit jeder Nachrichtenklasse.
7. Danach ist die Action im Action-Katalog der Toolbar. Konfiguration: Bereich Toolbar Schema -> Knopf "Toolbar Element" -> Action im Popup markieren -> OK.
8. Separatoren ebenso ueber "Toolbar Element". Auch andere Elemente moeglich: Input Fields, Toggle Buttons, Button Choices usw.; Art ueber Spalte Display Type im Toolbar Schema; passende Eigenschaften im Bereich darunter.
9. Reihenfolge mit Up/Down (Beispiel: Separator vor die neue Action).
10. Attribut FPM Event ID = Name der Action -> FPM/FBI findet und fuehrt die BO-Knoten-Action automatisch aus. Eigene ID (z. B. MY_ACTION_ID) -> Verhalten selbst in der Exit-Klasse der FBI View, Methode `ADAPT_EVENT` (5.2.5) implementieren.
11. Sichern. Test ohne Konfigurationsmodus: FWO mit Positionen anzeigen, Positionen markieren, Knopf druecken, Nachricht im Nachrichtenprotokoll.

EG-Fehler/Unklarheiten:
- Schrittnummern springen (3 -> 5, 8 -> 10): Schritte 4 und 9 fehlen.
- Schritt 2 sagt "first Form UIBB", obwohl der Reiter Items ein Tree UIBB ist.
- Beispielcode nutzt `/scmtms/if_tor_c=>sc_bo_key` und `sc_node-root` (Freight Order), obwohl die Action am TRQ-Knoten ITEM haengt. -> Code nicht als Karte.
- 5.4.2 verweist fuer FBI View auf "section 3.3"; FBI ist 5.2.

## U20 Mandant 510 (11.12.2026)
12. WDY_CONFIG_DATA: `/SCMTMS/WDCC_FWD_ORDER_ITM` = Komponente `FPM_TREE_UIBB` (bestaetigt: Tree UIBB, EG-Text "Form UIBB" falsch); `/SCMTMS/TRQ_ITM` = `/BOFU/FBI_VIEW`.
