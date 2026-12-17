# Notiz T089 POWL anlegen

Quelle: `eg.txt` 6.2-6.2.5 (Z. 10558-11852). U20 am 11.12.2026 nicht erreichbar (Verbindungs-Timeout).

## EG 6.2 Einleitung
1. Generic Result Queries sind die Datenquelle jeder POWL (6.1).
2. Fuer bestehende Standard-POWLs gibt es kein explizites Erweiterungskonzept; man nutzt implizite Erweiterungen (4.5). Neue POWL als erstes Beispiel zeigt, wo Standard-POWLs anzupassen sind.

## EG 6.2.1
3. Beispiel nutzt Generic Result Query `FO_DATA_BY_ATTR` (in 6.1.5 um `ZENH_ENTRY_DATE`, `ZENH_CHNG_DATE` erweitert). Allgemein nutzen alle POWLs eine Generic Result Query als Datenquelle.

## EG 6.2.2 Feeder-Klasse
4. Zentraler Zugang einer POWL ist die POWL Feeder Class: enthaelt Selektionskriterien, Feldkatalog (Ergebnisstruktur) und Aktionen der POWL-Toolbar fuer ausgewaehlte Instanzen.
5. In TM beruht eine POWL Feeder Class meist auf einer BO-Query. Beziehung BO-Query (Generic Result Query) zu POWL Feeder Class ist immer 1:1. Gibt es keine Feeder Class fuer eine Query, braucht man eine neue.
6. Verschiedene Nutzungen mit vielen technischen Gemeinsamkeiten: eine technische BO-Query, eine Feeder Class, Trennung ueber POWL-Typen. Beispiel `/SCMTMS/CL_UI_POW_FD_TOR` mit je einem POWL-Typ pro BO-Kategorie (z. B. TO Freight Order, FU Freight Unit).
7. Namenskonvention TM: `/SCMTMS/CL_UI_POW_FD_[Objekt]`. Beispiel `ZCL_ENH_UI_POW_FD_TOR`, angelegt z. B. mit SE24. Oberklasse muss `/SCMTMS/CL_UI_POW_FD_BASE` sein.
8. Im Konstruktor der Feeder Class legen Konstanten Namen und Schluessel aller allgemeinen POWL-Attribute fest; Standard: Konstanten-Interface `/SCMTMS/IF_UI_POW_CONST`. Beispiel: eigenes Interface `ZIF_ENH_UI_POW_CONST`, damit keine implizite Erweiterung des Standard-Interfaces noetig ist. Konstanten: `CO_OUTPUT_STRUCTURE_NAME`, `CO_SELCRIT_STRUCTURE_NAME`, `CO_ACTION_CLASS_NAME`, `CO_POWL_TYPE` (Wert `ZENH_TOR_POWL`).
9. Strukturen per SE11 kopieren: Selektionskriterien `/SCMTMS/S_UI_POW_S_TOR` -> `ZENH_S_UI_POW_S_TOR` (Search Structure); Ergebnis `/SCMTMS/S_UI_POW_R_TOR` -> Ergebnisstruktur (Result Structure). Alle Standard-POWL-Ergebnisstrukturen beginnen mit `/SCMTMS/S_UI_POW_R*`, Selektionsstrukturen mit `/SCMTMS/S_UI_POW_S*`.
10. Action Class `ZCL_ENH_UI_ACTION_TOR`, Oberklasse `/SCMTMS/CL_UI_ACTION_BASE`; Alternative: Standard `/SCMTMS/CL_UI_ACTION_TOR` kopieren.
11. Konstruktor (public instance) fuellt `ms_pow_profile`: `BO_NAME`, `BO_QUERY_KEY`, `BO_ALTID_ATTRIBUTE_NAME` (erste Spalte, fest, als Link), `POW_OUTPUT_STRUCTURE_NAME`, `POW_SELCRIT_STRUCTURE_NAME`, `ACTION_CLASS_NAME` (optional), `BO_CATEGORY_ATTRIBUTE_NAME` (optional, z. B. TRQ, TOR), `BO_KEY_ATTRIBUTE_NAME`, `CONVERSION_CLASS_NAME` (optional); `MV_REQUESTED_ATTRIBUTES = abap_true` (nur Attribute des Feldkatalogs lesen, Performance). Am Ende wichtig: `init( )` rufen.
12. Konvertierungsklasse Beispiel: Standard `/SCMTMS/CL_UI_POW_TOR`. Selektion: Zeitstempel `CHANGED_ON` -> Felder `CHANGED_ON_D`, `_T`, `_TZ` in Include mit Gruppenname `DATS`. Ausgabe: zusaetzlich Codelisten-Konvertierung, z. B. `LIFECYCLE` -> `LIFECYCLE_TXT` in Include mit Gruppenname `CODL` (Klartext statt 00, 01). Gruppenname bestimmt Art der Konvertierung.
13. Hilfsmethoden `GET_SEL_CRITERIA_FO`, `GET_FIELDCATALOG_FO` (protected; `C_FIELDCAT` Typ `POWL_FIELDCAT_TTY`).
14. Redefinierte Methoden aus Oberklasse: `IF_POWL_FEEDER~GET_SEL_CRITERIA` (Selektionskriterien fuer POWL-Queries; generisch: alle Felder der Selektionsstruktur), `IF_POWL_FEEDER~GET_FIELD_CATALOG` (Spalten der Ergebnisliste; generisch: alle Felder der Ergebnisstruktur), `IF_POWL_FEEDER~GET_ACTIONS` (Aktionen der Toolbar; ruft zuerst `GET_ACTIONS` der Oberklasse fuer Standardaktionen).
15. Begriff "POWL query" = am UI definierte Abfrage, nicht die Generic Result Query.

## EG 6.2.3 Action Class
16. Action Class behandelt die Ausfuehrung der Toolbar-Aktionen; Name im Konstruktor der Feeder Class festgelegt.
17. In der Regel nur Methode `HANDLE_ACTION` zu implementieren; zur Laufzeit Action-ID und Daten der markierten Objekte verfuegbar.
18. Standardaktionen New, Copy, Edit, Display usw. behandelt Methode `START_POWL_ACTION` der Oberklasse; andere Aktionen `HANDLE_ACTION`.
19. Beispielcode: `do_action( ... )` mit BOPF-Aktion, danach `mo_tramgr->save( )`, `cleanup( )`, `add_message( )`.

## EG 6.2.4 Customizing
20. `POWL_TYPE`: registriert Feeder Class, Beschreibung (erscheint im Dialog zum Anlegen von POWL-Queries). Felder Type, Description, Feeder Class, Sync. Call, No Msg. Wrapping.
21. `POWL_TYPER`: ordnet POWL-Typ einer PFCG-Rolle und Anwendung zu; Beispiel Application `SCMTMS_POWL_FO`, Rolle `SAP_QAP_TRANSPORTATION_MANAGER`.
22. Sichtbar nur, wenn Benutzer die Rolle hat (SU01). `POWL_TYPEU`: Zuordnung zu einzelnem Benutzer.

## EG 6.2.5 POWL-Queries
23. NWBC, Freight Order Management > Road > Overview Road Freight Orders, Link "Define New Query". Schritte: 1. Select Object Type (Beschreibung des POWL-Typs) 2. Maintain Criteria (Vorbelegungen; Kriterien aus `GET_SEL_CRITERIA`) 3. Query Description and Category (Flag Activate Query, ggf. Create New Category) 4. Finish.
24. Settings-Dialog (letzter Knopf der POWL-Toolbar): Einstellungen als Views speichern. Registerkarten: Column Selection, Sort, Calculation, Filter, Display, Print Version.

## EG-Unstimmigkeiten
- Kopie der Ergebnisstruktur heisst in Schritt 3 `ZENH_R_UI_POW_R_TOR`, im Konstanten-Interface `ZENH_S_UI_POW_R_TOR`.
- 6.2.5 nennt POWL-Typ `ZENH_TOR_TYPE`, in 6.2.4 angelegt ist `ZENH_TOR_POWL`.
- 6.2.3 verweist auf "step 2 & 4 in 6.2.1", gemeint ist 6.2.2.
