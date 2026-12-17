# Notiz T088 Queries erweitern

Quelle: `eg.txt` 6.1 (Z. 9840-10557). U20 am 11.12.2026 nicht erreichbar, nichts geprueft.

## EG 6.1.1 Konzept
1. Die BOBF Enhancement Workbench kann bestehende Standard-Queries nicht erweitern, nur neue anlegen. Standard-Node-Attribute-Queries erweitert man nur ueber zusaetzliche Query-Knotenattribute (Erweiterungsfelder am Query-Knoten). Fuer Custom Queries und Generic Result Queries gibt es das folgende Konzept.
2. Die meisten TM-Queries mit Implementierung (Custom Query, Generic Result Query) erben von `/SCMTMS/CL_Q_SUPERCLASS`. Sie vereinheitlicht die Queries und bietet einen Erweiterungsmechanismus.
3. Die Superklasse baut ein optimiertes SELECT und liefert die Ergebnistabelle; sie implementiert `/BOBF/IF_FRW_QUERY`.
4. Node Query liefert Schluessel der Knoteninstanzen; Generic Result Query liefert Daten in einer vordefinierten Ergebnisstruktur.
5. Mechanismus: Query Enhancement Table (QET) `/SCMTMS/C_QENH`. Zur Laufzeit baut die Superklasse das SELECT aus Query-Struktur und QET.
6. QET-Felder u. a.: QUERY_CAT (space = Standard Node Query, G = Generic Result Query), BO_NAME, NODE_NAME, QUERY_NAME, QUERY_ATTRIBUTE (Pflicht; die ersten fuenf Komponenten identifizieren die Query/das Attribut), ATTR_NODE_NAME, NODE_ATTRIBUTE, optional EXT_BO_NAME / EXT_NODE_NAME (fremder BO-Knoten, Cross BO Association), EXT_DB_NAME (Tabelle oder View statt BO-Knoten), Join-Attribute EXT_JOIN_ATTR, NODE_JOIN_ATTR u. a.

## EG 6.1.2 Pflege
7. Report `/SCMTMS/MAINT_QUERY_ENH` oder Transaktion `/SCMTMS/QUERY_ENH` (startet denselben Report). Auswahl Type of Query Enhancement (Query Structure / Result Structure) und Query Enhancement Category, F8 -> Pflegeview.
8. Views: `/SCMTMS/V_QENH1` Query, zusaetzliche Attribute (gleicher BO); `V_QENH2` Query, XBO; `V_QENH3` Query, aus Tabelle; `V_QENH4` Generic Result Query, zusaetzliche Attribute; `V_QENH5` GRQ XBO; `V_QENH6` GRQ aus Tabelle.
9. Node Attribute Query: Datentyp = Knotenstruktur (kein implementierende Klasse, BOPF macht alles) oder separate Teilstruktur. Kein QET-Eintrag noetig. Gleiche Struktur: Erweiterungsfeld am Knoten genuegt (3.3.4). Teilstruktur: Feld zusaetzlich in die Teilstruktur. Beispiel ROOT_ELEMENTS am TOR-Root.
10. Custom Query: an einen Knoten gebunden, Datentyp + implementierende Klasse; Suchkriterien koennen von anderem Knoten, anderem BO oder anderer Tabelle kommen. Ohne eigenen Ergebnistyp liefert sie Knotenschluessel. Im Report nur Query Structure waehlen. Fuer Erweiterungsfelder am selben Knoten ist kein Eintrag noetig. Beispiel PLANNING_ATTRIBUTES (TOR Root). Query Attribute wird zur Laufzeit auf Node Attribute abgebildet.
11. Generic Result Query (z. B. fuer POWL): Ergebnistabelle mit eigener Struktur. Schritte: Query Structure in QET + Append an Filterstruktur; Result Structure in QET + Append an Ergebnisstruktur.
12. Regeln Ergebnisstruktur: Attribute ohne Herkunft gehoeren zum Query-Knoten; `DB_KEY` muss erstes Attribut sein; alle berechtigungsrelevanten Attribute sollten enthalten sein (Performance; Query selektiert, dann Berechtigungspruefung, stoppt bei max. Zeilen berechtigter Daten); nur `DB_KEY` -> `GET_RESULT_DATA` gilt als redefiniert, dort weitere Attribute lesen.
13. PROTECTED-Methoden der Superklasse duerfen redefiniert werden; erweiterbar bleiben durch Definition zusaetzlicher Attribute in Query- und Result-Erweiterungstabellen, am besten in `GET_QUERY_ENHANCE_TABLE`.
14. Weitere Methoden: `EXTEND_SELECT_CLAUSES` (direkt vor dem SELECT, alle Teile aenderbar); `EXTEND_RESULT_DATA` (nach der Ausfuehrung, Ergebnis ergaenzen/aendern); `SPLIT_SELECTION_PARAMETERS` (vor der Ausfuehrung, Teile der Selektionsparameter in eine Extratabelle, die die Standard-Query ignoriert); `POST_KEY_FILTERING` (nach der DB-Selektion, Schluessel filtern; bekommt verarbeitete und Extra-Selektionsparameter).

## EG 6.1.3 BAdI
15. Statt Report: BAdI `/SCMTMS/FRW_QUERY` liefert QET-Eintraege per Code (z. B. aus eigenen Tabellen). Default-Implementierung liest `/SCMTMS/C_QENH`.

## EG 6.1.4 Beispiel Custom Query
16. PLANNING_ATTRIBUTES am TOR-Root um ZENH_CHNG_DATE vom Erweiterungsknoten ZENH_ROOT_SUBNODE erweitern. Report: Query Structure, Kategorie "Attribute of the same BO" -> `/SCMTMS/V_QENH1`. Eintrag: BO `/SCMTMS/TOR`, Query Node ROOT, Query PLANNING_ATTRIBUTES, Attribute Node ZENH_ROOT_SUBNODE, Node Attribute ZENH_CHNG_DATE, Query Attribute ZENH_CHNG_DATE (darf anders heissen).
17. Test nicht mit `/BOBF/TEST_UI`: QET-Konzept ist nicht Teil von BOBF, Erweiterungen erscheinen dort nicht. Test per Report mit Service Manager `query( )`.
18. ZENH_ENTRY_DATE liegt am Root (Query-Knoten) -> kein QET-Eintrag; ZENH_CHNG_DATE am Unterknoten -> Eintrag noetig. Alle Selektionsoptionen (z. B. Bereiche) moeglich.

## EG 6.1.5 Beispiel Generic Result Query
19. FO_DATA_BY_ATTR (TOR Root), implementierende Klasse `/SCMTMS/CL_TOR_Q_FO` (erbt von der Superklasse).
20. QET-Eintrag Query Structure (`V_QENH1`) und Result Structure (`V_QENH4`) fuer ZENH_CHNG_DATE; QET erweitert NICHT automatisch die DDIC-Strukturen.
21. Append `ZENH_TOR_Q_SEARCH` an Filterstruktur `/SCMTMS/S_TOR_Q_FO` und Append `ZENH_TOR_Q_RESULT` an Ergebnisstruktur `/SCMTMS/S_TOR_Q_FO_R`, jeweils beide Felder (Typ `/SCMTMS/DATETIME`); Weg ueber `/BOBF/CONF_UI` -> BO -> Query -> Filter Structure / Result Type.
22. FO_DATA_BY_ATTR braucht in `IT_REQUESTED_ATTRIBUTES` alle Attribute, die zurueckkommen sollen (Performance). Sie ist Datenlieferant der Freight-Order-POWL und liefert dort nur sichtbar konfigurierte Felder.

## EG-Fehler / Auffaelligkeiten
- Tippfehler ZENH_CHNG_DATA / ZENH_ENTRY_DATA / ZEHN_ENTRY_DATE statt ..._DATE.
- Kommentar "service manager for TRQ", Code holt TOR.
- QET-Feldtabelle durch PDF-Satz verschoben; Zuordnung einzelner Beschreibungen zu Join-Feldern unsicher -> nur grob aufgenommen.
- Aufruf `query( )` im Beispiel 2 durch PDF-Satz verschoben.

## U20 Mandant 510 (11.12.2026)
23. Existieren: `/SCMTMS/CL_Q_SUPERCLASS` (implementiert `/BOBF/IF_FRW_QUERY`), Tabelle `/SCMTMS/C_QENH` (Felder MANDT, QUERY_CAT, BO_NAME, NODE_NAME, QUERY_NAME, QUERY_ATTRIBUTE, ATTR_NODE_NAME, NODE_ATTRIBUTE, EXT_BO_NAME, EXT_NODE_NAME, EXT_DB_NAME, EXT_JOIN_ATTR, NODE_JOIN_ATTR, NODE_JOIN_ATTR2, ND_JN_ATTR2_VAL, ND_JN_ATTR2_C), Views `/SCMTMS/V_QENH1-6`, Report `/SCMTMS/MAINT_QUERY_ENH`, Transaktion `/SCMTMS/QUERY_ENH` (TSTC -> dieser Report), BAdI-Erweiterungsspot `/SCMTMS/FRW_QUERY`, `/SCMTMS/S_TOR_Q_FO`, `/SCMTMS/S_TOR_Q_FO_R`.
24. `/SCMTMS/CL_TOR_Q_FO` erbt von `/SCMTMS/CL_TOR_Q_SUPERCLASS`, diese von `/SCMTMS/CL_Q_SUPERCLASS`.
25. Superklasse hat `GET_QUERY_ENHANCE_TABLE`, `EXTEND_SELECT_CLAUSES`, `GET_RESULT_DATA`, aber KEINE `SPLIT_SELECTION_PARAMETERS`, `POST_KEY_FILTERING`, `EXTEND_RESULT_DATA` (SEOCOMPO: in keiner `/SCMTMS/`-Klasse). Stattdessen `ADAPT_SELECTION_PARAMETERS` (Kommentar "Adapt and separate selection parameters", exportiert `ET_SELECTION_PARAMETERS_EXT`) und `ADAPT_QUERY_RESULT` (Kommentar "post query adaptations (sub class specifically or BAdI)"). Reihenfolge in `DO_QUERY`: GET_QUERY_ENHANCE_TABLE -> ADAPT_SELECTION_PARAMETERS -> EXTEND_SELECT_CLAUSES; ADAPT_QUERY_RESULT in PROCESS_SELECT_PACK.
