# Notiz T092 Neues Druckformular

Quelle: `eg.txt` 7.3 (Z. 12366-13106). U20 bei Bau nicht erreichbar (Timeout).

## EG 7.3
1. Beispiel: einfaches Formular auf BO `/SCMTMS/TRQ` (Forwarding Order) mit Kopf- und Positionsdaten; Anzeige in der Vorschau des Output-Management-Abschnitts der Forwarding Order (Konfiguration 7.4).

## 7.3.1 Print Structure und Tabellentyp
2. Vor dem Formular: Print Structure, Tabellentyp, Form Interface. Print Structure = technische DDIC-Darstellung des Formularinhalts. Tabellentyp = Liste von Dokumenten zur Print Structure. Form Interface = enthaelt und kombiniert alle technischen Strukturen und Parameter des Formulars.
3. Daten aus Root und Item -> tiefe Struktur (mehrere Items).
4. SE11 Data type `ZENH_S_PRINT_TRQ`. Zwei Wege: eigene Felder/Tabellen (spaeter Mapping-Code noetig) oder Knotenstrukturen und Tabellentypen des BO wiederverwenden (Mapping einfach per move-corresponding). Beispiel nimmt Weg 2.
5. Aufbau: `.INCLUDE` `/SCMTMS/S_TRQ_ROOT_K` + Komponente `ITEM` Typ `/SCMTMS/T_TRQ_ITEM_K`. Komponententypen im Knotenmodell per `/BOBF/CONF_UI`. Erweiterungsfelder ueber die Extension-Includes der kombinierten Struktur automatisch verfuegbar.
6. Tabellentyp `ZENH_T_PRINT_TRQ`, Zeilentyp `ZENH_S_PRINT_TRQ`.

## 7.3.2 Form Interface
7. Wichtigste Info im Interface: Zuordnung der Print Structure.
8. `SFP`, Radiobutton Interface, Create (F5): `ZENH_FP_IF_TRQ`, Interface Type "ABAP Dictionary-Based Interface"; Paket (z. B. `$TMP`).
9. Registerkarte Interface > Form Interface > Import > Append Row: Parameter `IS_PRINTOUT` TYPE `ZENH_S_PRINT_TRQ`. Sichern, aktivieren.

## 7.3.3 Adobe-Formular
10. `SFP`, Radiobutton Form, Create: `ZENH_FP_TRQ` mit Interface `ZENH_FP_IF_TRQ`.
11. Properties: Layout Type = Standard Layout.
12. Context: links `IS_PRINTOUT` = Menge moeglicher Felder; rechts Kontext = tatsaechlich im Layout verfuegbare Felder. Drag & Drop (erstes Feld direkt auf Root `ZENH_FP_TRQ`). Beispielkontext u. a. `TRQ_ID`, `SRC_LOC_ID`, `DES_LOC_ID`, Parteien, Gewichte, Volumen, `CREATED_BY`/`ON`, `CHANGED_BY`/`ON`, `ITEM`.
13. Layout (Adobe LiveCycle Designer), Registerkarte Hierarchy: Master Page mit zwei Content Areas (Root, Items); je ein Sub Form fuer Root und Item, den Content Areas zugeordnet.
14. Data View: Felder per Drag & Drop in Design View; Feldeigenschaften (z. B. Datum/Zeit-Format); Logos, Trennlinien. Item-Layout fuer genau eine Position definiert; Item-Sub-Form wird je Position wiederholt.

## 7.3.4 Backend-Code
15. Noetig: Printing Class und BO Service Class (Kommunikation mit PPF und Output Management).
16. Printing Class `ZCL_ENH_PRINTOUT_FWO`, Oberklasse `/SCMTMS/CL_PRINTOUT`; Attribute u. a. `MO_SRVMGR` (`/BOBF/IF_TRA_SERVICE_MANAGER`), `MT_TRQ_ROOT`, `MT_TRQ_ITEM`. Redefinition `FILL_PRINTSTRUCTURE`: liest BO-Instanz, mappt auf Print Structure (Root-Felder, dann Items mit `parent_key = root_key`).
17. BO Service Class `ZCL_ENH_TRQ_PPF_SERVICE`, Oberklasse `/BOFU/CL_PPF_SERV_FOR_BO` (PPF Services for BO); referenziert die Printing Class.
18. Konstanten Typ `PPFDTT` mit Aktionsdefinitionen `ZENH_TRQ_FWO_PRINT` und `ZENH_TRQ_FWO_PRINT_MAN`; Konstruktor setzt sie in Attribute.
19. Redefinitionen: `PERSONALIZE_DOC_BY_ABAP` (CASE auf `is_ppf_act-ppf_action`; bei den eigenen Aktionen `CREATE OBJECT lo_printout TYPE zcl_enh_printout_fwo`); `DETERMINE_PRINTER_BY_ABAP` (`get_printer_for_logon_user`); `/BOFU/IF_PPF_SERV_FOR_BO~GET_PROFILES` (richtiges PPF-Aktionsprofil ermitteln; u. a. ueber TRQ-Typ, `ppf_profile_add`; sonst automatische Ermittlung per Output-Management-Adapter-Konfiguration ueber `super->...get_profiles`).

## EG-Unstimmigkeiten
- 7.3.3 Schritt 5: "drag it to the context on the left side", gemeint rechte Seite.
- Attributtabelle 7.3.4 im Text verrutscht (Level/Typing nicht sicher zuordenbar) -> nicht aufgenommen.
