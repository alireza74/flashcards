# Notiz T054 Eigenes Business Object

EG = Enhancement Guide TM 9.x 3.3.12 (eg.txt Z. 2678-2777). U20 = Mandant 510, 10.12.2026.

1. EG: Ab NW 7.31 SP06 (auch 7.02 SP11) koennen Kunden/Partner mit der Enhancement Workbench eigene BOs anlegen und vollstaendig selbst implementieren.
2. EG: Knotenhierarchie, Struktur und Knotenelemente (Queries, Actions, Determinations, Validations) mit denselben Funktionen wie bei Erweiterungen von Standard-BOs.
3. EG Wizard Schritt 1: in der Enhancement Workbench Button "Custom Business Object" (F2).
4. EG Schritt 2: Namensraum Z, Praefix CUST, Name DEMO_BO, Beschreibung; danach Name des Konstanten-Interfaces, Button "Propose Name" schlaegt einen Namen nach BOPF-Konventionen vor; Beispiel ZIF_CUST_DEMO_BO_C.
5. EG Schritt 3: erster Knoten ist immer die Root; Name ROOT empfohlen; persistente Struktur (und transiente, falls noetig) angeben, Beispiel ZSCUST_ROOT_D, ZSCUST_ROOT_DT. Kombinierte Struktur mit KEY, PARENT_KEY, ROOT_KEY wird beim Abschluss automatisch erzeugt.
6. EG Schritt 4: Doppelklick auf ZSCUST_ROOT_D -> SE11; Beispielfelder TOR_ID, TOR_CAT, TOR_TYPE, .INCLUDE /BOFU/S_ADMIN_DATA. Erweiterungskategorie immer "Can be enhanced (character-type or numeric)".
7. EG Schritt 5: transiente Struktur analog, Beispiel RUNTIME_STATUS (FLAG), LAST_CHANGED (/SCMTMS/DATETIME), gleiche Erweiterungskategorie.
8. EG Schritt 6: Namen fuer kombinierte Struktur ZSCUST_ROOT_K, kombinierten Tabellentyp ZTCUST_ROOT_K, Datenbanktabelle ZDCUST_ROOT; werden vom Wizard erzeugt.
9. EG Schritt 7: Complete erzeugt alle weiteren Objekte (kombinierte Strukturen, DB-Tabelle fuer ROOT, Konstanten-Interface).
10. EG: Zugriff wie auf jedes BOPF-BO ueber Service Manager und Transaction Manager. Auch in Transaktion /BOBF/CONF_UI auffindbar und bearbeitbar; dort z. B. BO-uebergreifende Assoziationen zu Standard-BOs und weitere Elemente, die der Business Object Builder der Enhancement Workbench (noch) nicht unterstuetzt.
11. U20 TADIR: Transaktionen /BOBF/CUST_UI "BOPF Enhancement Workbench", /BOBF/CONF_UI "BOPF: Geschaeftsobjektkonfiguration", /BOBF/TEST_UI "BOPF: Test-Business-Objekt".
12. U20 /BOBF/OBM_OBJ: BOs mit Konstanten-Interface (CONST_INTERFACE), EXTENSION X = Enhancement Object. Z-Beispiel eigenes BO ohne EXTENSION und nicht aus CDS generiert: ZWAREHOUSE_ORDER, Konstanten-Interface ZIF_TC_BO_WAREHOUSE_INTERFACE.
13. U20 /BOBF/OBM_NODE ZWAREHOUSE_ORDER, persistente Knoten: ROOT (kombiniert ZWH_ORDER_S_ROOT_K, persistent ZWH_ORDER_S_ROOT_D, Tabellentyp ZWH_ORDER_T_ROOT_K, DB-Tabelle ZWH_ORDER_D_ROOT); ARTICLE (ZWH_ORDER_S_ROOT_ARTICLE_K/_D, ZWH_ORDER_T_ROOT_ARTICLE_K, ZWH_ORDER_D_ARTC). Zusaetzlich transiente Framework-Knoten ROOT_PROPERTY, ARTICLE_PROPERTY, ROOT_LOCK.
14. U20 /BOBF/OBM_OBJ: weitere Z-BOs ZAKS_* mit OBJECT_MODEL_GENERATED X (aus CDS generiert, OBJECT_MODEL_GEN_TOOL /BOBF/CL_CONF_CDS_LINK-V1.0).

Nicht aufgenommen: Bedeutung und Herkunft der Framework-Knoten *_PROPERTY/*_LOCK (nicht im EG); CDS-generierte BOs (anderes Thema); Service Manager/Transaction Manager im Detail; ob ZWAREHOUSE_ORDER mit der Enhancement Workbench oder /BOBF/CONF_UI angelegt wurde (nicht feststellbar); Bedeutung OBJCAT.
