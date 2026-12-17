# Notiz T053 Eigene Query

EG = Enhancement Guide TM 9.x 3.3.11 (eg.txt Z. 2507-2677). U20 = Mandant 510, 10.12.2026.

1. EG: Queries sind der Einstiegspunkt in BOs; Suche liefert Schluessel oder Daten bestimmter oder aller Instanzen eines Knotens. Jede Query hat eine Datenstruktur fuer Suchkriterien; Consumer uebergibt sie mit Werten; Rueckgabe: Schluessel (bei Bedarf mit Daten) der passenden Instanzen.
2. EG: Enhancement Workbench kennt drei Typen: Node Attribute Query, Custom Query, Custom Query (Generic Result Query).
3. EG Node Attribute Query: Suchparameter = Attribute des zugeordneten Knotens; Wertvergleiche und Bereiche; liefert Instanzen dieses Knotens. Empfohlen fuer alles ohne komplexe Logik; nur modelliert, generisch realisiert, keine Implementierung.
4. EG Custom Query: anwendungsspezifische Logik in Implementierungsklasse; beliebiger Datentyp als Suchkriterium.
5. EG Generic Result Query: zusaetzlich beliebiger Ergebnistyp und Ergebnistabellentyp (optional). Ab NetWeaver 7.31 SP06 (auch 7.02 SP11) koennen Kunden/Partner sie anlegen; z. B. Query an ROOT, die Instanzen/Schluessel von ITEM liefert.
6. EG: Custom Queries, wenn Node Attribute Queries nicht reichen (eigene Parameter, Logik komplexer als Attributvergleich).
7. EG: Neue Queries an erweiterbare Standardknoten und neue Unterknoten.
8. EG Wizard: 1 Knoten, Kontextmenue "Create Query" (ZENH_ROOT_SUBNODE in ZENH_TOR); 2 Name, Beispiele ZENH_DEMO_NA_QUERY, ZENH_DEMO_CUST_QUERY, ZENH_DEMO_GENRES_QUERY; 3 Typ waehlen, Node Attribute Query -> direkt Schritt 6; 4 (nur Custom) Implementierungsklasse ZCL_ENH_Q_DEMO_CUST_QUERY und Datentyp ZENH_S_Q_DEMO_CUST_QUERY.
9. EG: Klasse muss /BOBF/IF_FRW_QUERY implementieren; der Wizard weist das Interface beim Abschluss automatisch zu.
10. EG: Datentyp = Suchkriterien, Beispiel TOR_ID, TOR_CAT, TOR_TYPE; alternativ ganze Knotenstruktur. Node Attribute Query nutzt automatisch die Knotenstruktur (alle Attribute als Kriterien). Ohne Ergebnistyp: Ergebnis = Struktur des zugeordneten Knotens.
11. EG Schritt 5 Generic Result Query: Grundlage z. B. jeder POWL in SAP TM. Ergebnis kann Daten mehrerer Knoten zusammenfuehren. Wichtig: erstes Attribut des Ergebnistyps muss DB_KEY Typ /BOBF/CONF_KEY sein (Schluessel einer Instanz des zugeordneten Knotens); Beispiel QDB_ROOT_TENDERING_BY_ELEMENTS an ROOT von /SCMTMS/TOR. Ergebnistyp ist Zeilentyp des Ergebnistabellentyps.
12. EG Schritt 6 Complete, Schritt 7 Logik (nur Custom Query).
13. EG: TM-Superklasse /SCMTMS/CL_Q_SUPERCLASS empfohlen (Wiederverwendungsmethoden, Erweiterungskonzept fuer Standard-Queries). Enhancement Workbench kann bestehende Standard-Queries nicht erweitern; dazu Kap. 6.1.
14. U20 Tabelle /BOBF/OBM_QUERY (Felder u. a. QUERY_NAME, DATA_TYPE, QUERY_CLASS, QUERY_CAT, RESULT_TYPE, RESULT_TYPE_T). DD07T /BOBF/OBM_QUERY_CAT: M Modeled, I Implemented.
15. U20 QDB_ROOT_TENDERING_BY_ELEMENTS: /SCMTMS/TOR, Knoten ROOT, DATA_TYPE /SCMTMS/S_TEND_Q_ORD_GENERIC, Klasse /SCMTMS/CL_TEND_Q_GENERIC, QUERY_CAT I, RESULT_TYPE /SCMTMS/S_TEND_SUBC_TEND_Q_RES, RESULT_TYPE_T /SCMTMS/T_TEND_SUBC_TEND_Q_RES.
16. U20 SEOMETAREL: /SCMTMS/CL_Q_SUPERCLASS implementiert /BOBF/IF_FRW_QUERY (RELTYPE 1).
17. U20: In ZENH_TOR, YENH_TOR, ZENH_TRQ keine eigenen Queries; Z-Beispiel ZBE_TEST_SO (kein TM): ZBE_TEST_Q_NOTE, Datentyp ZBE_S_TEST_NOTE, QUERY_CAT I, QUERY_CLASS leer.

Nicht aufgenommen: Zuordnung Node Attribute Query = QUERY_CAT M nicht an Beispiel belegt (naheliegend, aber nicht geprueft); ZBE_TEST_Q_NOTE mit I ohne Klasse (Ursache unklar); Kap. 6.1 Standard-Queries erweitern; POWL-Details (Kap. 6); DB_KEY-Pruefung am Beispiel-Ergebnistyp nicht nachgesehen.
