# Notiz T079 Neues Feld im Transportation Cockpit, vom Datenmodell bis zur Anzeige

Quellen: `eg.txt` 3.3.4 (Z. 1861-1918), 5.4.1 (Z. 7210-7458); SAP Community Blog "How to add custom fields to the Transportation Cockpit" (30.12.2019, https://community.sap.com/t5/supply-chain-management-blog-posts-by-members/how-to-add-custom-fields-to-the-transportation-cockpit/ba-p/13432117). U20 am 11.12.2026 nicht erreichbar (Verbindung fehlgeschlagen) - nichts in U20 geprueft.

## EG 3.3.4 Datenmodell
1. Zusatzfelder an BOs sind die Basis, um sie zu speichern, auf der UI einzugeben/anzuzeigen oder per Services mit externen Systemen (z. B. ERP) auszutauschen. Anlage mit der BOPF Enhancement Workbench (`/BOBF/CUST_UI`).
2. Ablauf: Enhancement Object waehlen -> Knoten doppelklicken -> Extension Include (persistent = DB, transient = nur Laufzeit) doppelklicken -> im DDIC-Editor "Append Structure..." -> Felder (Component, Typing Method, Component Type) eintragen, sichern, aktivieren.
3. Danach stehen die Felder in Knotenstrukturen, Tabellentypen und (nur persistent) in der DB-Tabelle; bereit fuer Logik, UI und Services.

## EG 5.4.1 Anzeige (Beispiel Freight Order, Reiter General Data)
4. Konfigurationsmodus per URL-Parameter `sap-config-mode = X`, Knopf "Show Customizable Areas", Schraubenschluessel oeffnet den Component Configurator. Alternative: technische Hilfe (NWBC), Link "Component Customizing". Editor muss im Bearbeitungsmodus sein.
5. In der UIBB-Konfiguration: General Settings -> "Feeder Class Parameters" zeigt FBI View und ggf. Business Object & Node. Ist das UIBB direkt einem BO-Knoten zugeordnet, Felder direkt dort anlegen und weiter mit Schritt 5.
6. Sonst FBI View anzeigen (SE84: Repository Information System -> Web Dynpro -> Component Configurations, oder FBI-Anzeigeanwendung). Kopf der FBI View zeigt BO, Knoten und Node-UI-Struktur. Beispiel: FBI View `/SCMTMS/FRE_ORDER_GEN` -> `/SCMTMS/TOR` ROOT, UI-Struktur `/SCMTMS/S_UI_FRE_ORDER_GEN`.
7. Zusatzfelder am BO-Knoten anlegen (Append am Extension Include, Beispiel `/SCMTMS/INCL_EEW_TOR_ROOT`, Append `ZENH_DEMO_TOR_ROOT`).
8. Im einfachsten Fall stehen die Felder dann schon im Feldkatalog des UIBB - nur wenn die UI-Struktur der FBI View die Extension Includes des Knotens automatisch einbindet.
9. Sonst UI-Struktur (SE11) pruefen; zwei Optionen: (a) Extension Include des Knotens in die UI-Struktur aufnehmen - einfach, kann aber UI-Performance kosten, weil spaeter alle weiteren Zusatzfelder des Knotens mitlaufen; (b) eigenes Append in der UI-Struktur nur mit den benoetigten Feldern.
10. Felder in die Konfiguration aufnehmen (Form: "Add Group", "Element" -> "Add Element at Next Level"; Popup zeigt verfuegbare Felder inkl. Zusatzfelder). Reihenfolge mit Up/Down; Eigenschaften (z. B. Display Type Check Box, Tooltip) im Bereich darunter.
11. Label-Texte: ab NW 7.31 kein direkter Label-Text in der Konfiguration; Text kommt aus dem Datenelement (DDIC). Eigene, uebersetzbare Texte: OTR-Texte mit `SOTR_EDIT` anlegen und dem Feld in der FBI View zuordnen.
12. Sichern (Transportauftrag), Test ohne Konfigurationsmodus (`sap-config-mode` leer): Gruppe sichtbar, Daten eingeben, sichern, neu oeffnen -> Inhalt gespeichert (persistent).

## Blog Cockpit (Community, nicht offiziell; in U20 nicht geprueft)
13. 6 Schritte fuer Zusatzfelder in der FU-Stufen-Sicht des Cockpits: UI-Struktur finden; UI erweitern (Append); Web-Dynpro-Komponente(nkonfiguration) finden; neue Spalten in den Bildbereich; View Exit finden; View Exit erweitern (Felder per Code fuellen).
14. Suche in SE84 (Web Dynpro -> Component Configuration) mit `/SCMTMS/PLN` fuer das Cockpit; alternativ mit Parameter `FPM_CONFIG_EXPERT` = X ueber "Show Configurable Areas" und Hammer-Symbol.
15. Blog-Namen: UI-Struktur `/SCMTMS/UI_PLN_FU_SHP` (FU-Stufen), `/SCMTMS/S_UI_TBI_H_FU` (FU-Positionen in Hierarchie), FBI View `/SCMTMS/PLN_FU_SHP`, View-Exit-Klasse `/SCMTMS/CL_UI_VIEWEXIT_PLN_NEW`. -> nicht verifiziert, nicht in Karten.
16. Spalten: Konfiguration -> "Create Customizing" (Component Customizing) -> "Add Column"; Zusatzfelder stehen am Ende der Feldliste; Bezeichnung, Laenge, Reihenfolge in den Properties; "Delete Customizing" entfernt alles wieder.
17. Test: Transportation Cockpit starten, Profilkombination waehlen -> neue Spalten sichtbar.

## U20 Mandant 510 (11.12.2026)
18. WDY_CONFIG_DATA: `/SCMTMS/FRE_ORDER_GEN` und `/SCMTMS/PLN_FU_SHP` sind Konfigurationen der Komponente `/BOFU/FBI_VIEW` (= FBI Views). `/SCMTMS/WDCC_FRE_ORDER_GEN_GNINF` gibt es nicht; `/SCMTMS/WDCC_FRE_ORDER_GEN` ist ein `FPM_COMPOSITE_UIBB`; GNINF-Formulare heissen z. B. `/SCMTMS/WDCC_FOR_GEN_GNINF` (`FPM_FORM_UIBB_GL2`).
19. DD03L: `/SCMTMS/S_UI_FRE_ORDER_GEN` bindet `/SCMTMS/INCL_EEW_TOR_ROOT` ein (.INCLUDE Pos. 0093) -> Zusatzfelder der TOR-Root kommen hier automatisch in die UI-Struktur.
20. DD02L: Cockpit-UI-Struktur heisst `/SCMTMS/S_UI_PLN_FU_SHP` (Blog schrieb `/SCMTMS/UI_PLN_FU_SHP`, existiert nicht); `/SCMTMS/S_UI_TBI_H_FU` existiert.
21. DD03L: `/SCMTMS/S_UI_PLN_FU_SHP` hat Includes u. a. `_ROOT`, `_ITEM`, `_STAGE`, `_STOP` (Gruppennamen -_TR, -_I, -_ST ...) und ein Kunden-Append `YTM_S_UI_PLN_FU_SHP` (Pos. 0192) - Blog-Weg in U20 benutzt.
22. SEOCLASS: `/SCMTMS/CL_UI_VIEWEXIT_PLN_NEW` existiert (Zuordnung zur FBI View nicht geprueft).
