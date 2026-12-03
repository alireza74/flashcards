---
bereich: SAP TM > Technik > BOPF
lektion: T01 BOPF lesen
datum: 2026-12-03
---

## Karte
Frage: Womit holt man den BOPF **Service Manager** für ein Business Object?
Antwort:
```abap
DATA(lo_srv_mgr) = /bobf/cl_tra_serv_mgr_factory=>get_service_manager(
                     /scmtms/if_tor_c=>sc_bo_key ).
```
Erklärung: Rückgabe ist eine Referenz auf `/BOBF/IF_TRA_SERVICE_MANAGER`. Der Parameter heißt `iv_bo_key`.
Quelle: U20 Mandant 510, Klasse /BOBF/CL_TRA_SERV_MGR_FACTORY

## Karte
Frage: Was ist `/SCMTMS/IF_TOR_C`?
Antwort: Das generierte Konstanten-Interface des Business Objects `/SCMTMS/TOR`.
Erklärung: Es enthält u. a. `sc_bo_key`, `sc_bo_name`, `sc_node`, `sc_association`, `sc_alternative_key`, `sc_action` und `sc_node_attribute`. Man schreibt damit keine Schlüssel-GUIDs von Hand.
Quelle: U20 Mandant 510, Interface /SCMTMS/IF_TOR_C (Paket /SCMTMS/TOR)

## Karte
Frage: Welchen Wert hat `/scmtms/if_tor_c=>sc_bo_name`?
Antwort: `'/SCMTMS/TOR'`
Quelle: U20 Mandant 510, Interface /SCMTMS/IF_TOR_C

## Karte
Frage: Welche 2 alternativen Schlüssel hat der ROOT-Knoten von `/SCMTMS/TOR` (laut Konstanten-Interface)?
Antwort:
- `TOR_ID`
- `LABELTXT`
Erklärung: Zugriff über `/scmtms/if_tor_c=>sc_alternative_key-root-tor_id`.
Quelle: U20 Mandant 510, Interface /SCMTMS/IF_TOR_C, sc_alternative_key

## Karte
Frage: Mit welcher Methode macht man aus einer **TOR_ID** den technischen Schlüssel?
Antwort: `convert_altern_key` des Service Managers.
```abap
lo_srv_mgr->convert_altern_key(
  EXPORTING iv_node_key   = /scmtms/if_tor_c=>sc_node-root
            iv_altkey_key = /scmtms/if_tor_c=>sc_alternative_key-root-tor_id
            it_key        = lt_tor_id
  IMPORTING et_key        = lt_root_key ).
```
Erklärung: `iv_target_altkey_key` hat als Default den technischen Schlüssel (`/bobf/if_frw_c=>sc_alternative_key_key`). `it_key` hat den Tabellentyp des Quellschlüssels, für TOR_ID `/SCMTMS/T_TOR_ID`.
Quelle: U20 Mandant 510, /BOBF/IF_TRA_SERVICE_MANAGER und /SCMTMS/T_TOR_ID

## Karte
Frage: Was liefern `et_key` und `et_result` bei `convert_altern_key`?
Antwort:
- `et_key`: die Zielschlüssel, an derselben Position wie die Quellwerte in `it_key`
- `et_result`: Zuordnung Index in `it_key` -> Schlüssel
Erklärung: Ist Quell- oder Zielschlüssel nicht eindeutig, darf `et_key` laut Doku nicht verwendet werden.
Quelle: U20 Mandant 510, /BOBF/IF_TRA_SERVICE_MANAGER, convert_altern_key

## Karte
Frage: Was macht `retrieve` im BOPF Service Manager?
Antwort: Liest die Daten von Knoteninstanzen zu gegebenen Schlüsseln (`iv_node_key`, `it_key`) und gibt sie in `et_data` zurück.
Erklärung: `et_failed_key` enthält die Schlüssel aus `it_key`, zu denen keine Instanz existiert.
Quelle: U20 Mandant 510, /BOBF/IF_TRA_SERVICE_MANAGER, retrieve

## Karte
Frage: Was macht `retrieve_by_association`?
Antwort: Liest von Quellinstanzen (`iv_node_key`, `it_key`) über eine Assoziation (`iv_association`) die Instanzen des Zielknotens.
Erklärung: Ausgaben: `et_data` (Zieldaten), `et_key_link` (Quelle -> Ziel), `et_target_key` (Zielschlüssel), `et_failed_key` (nicht existierende Quellschlüssel).
Quelle: U20 Mandant 510, /BOBF/IF_TRA_SERVICE_MANAGER, retrieve_by_association

## Karte
Frage: Welchen Default hat `iv_fill_data` bei `retrieve` und bei `retrieve_by_association`?
Antwort:
- `retrieve`: `abap_true`
- `retrieve_by_association`: `abap_false`
Erklärung: Bei `retrieve_by_association` ohne `iv_fill_data = abap_true` bekommt man nur die Schlüssel, keine Daten.
Quelle: U20 Mandant 510, /BOBF/IF_TRA_SERVICE_MANAGER

## Karte
Frage: Was passiert bei `retrieve_by_association`, wenn man `et_failed_key` **nicht** abfragt?
Antwort: Dann findet keine Existenzprüfung der Quellinstanzen statt.
Erklärung: Folge laut Doku: Es kommen auch Ziele zu nicht existierenden Quellinstanzen zurück (meist eine Dateninkonsistenz). Mit `et_failed_key` nur Ziele existierender Quellen.
Quelle: U20 Mandant 510, /BOBF/IF_TRA_SERVICE_MANAGER, retrieve_by_association

## Karte
Frage: Wie liest man die Items einer Freight Order über BOPF?
Antwort:
```abap
DATA lt_item TYPE /scmtms/t_tor_item_tr_k.
lo_srv_mgr->retrieve_by_association(
  EXPORTING iv_node_key    = /scmtms/if_tor_c=>sc_node-root
            it_key         = lt_root_key
            iv_association = /scmtms/if_tor_c=>sc_association-root-item_tr
            iv_fill_data   = abap_true
  IMPORTING et_data        = lt_item ).
```
Erklärung: Für Stopps analog `sc_association-root-stop` und `/scmtms/t_tor_stop_k`.
Quelle: U20 Mandant 510, /SCMTMS/IF_TOR_C, /SCMTMS/T_TOR_ITEM_TR_K, /BOBF/IF_TRA_SERVICE_MANAGER

## Karte
Frage: Welche Tabellentypen gehören zu den TOR-Knoten ROOT, ITEM_TR und STOP?
Antwort:
- ROOT: `/SCMTMS/T_TOR_ROOT_K`
- ITEM_TR: `/SCMTMS/T_TOR_ITEM_TR_K`
- STOP: `/SCMTMS/T_TOR_STOP_K`
Quelle: U20 Mandant 510, DDIC-Tabellentypen

## Karte
Frage: Welche Datenbanktabellen gibt es für TOR-Root, -Items und -Stopps?
Antwort:
- `/SCMTMS/D_TORROT` (Root)
- `/SCMTMS/D_TORITE` (Items)
- `/SCMTMS/D_TORSTP` (Stopps)
Quelle: U20 Mandant 510, DDIC-Tabellen

## Karte
Frage: Mit welchen Transaktionen sieht man die Konfiguration eines BOPF Business Objects?
Antwort:
- `BOBX` (BOPF: Business-Objekt-Konfiguration)
- `/BOBF/CONF_UI` (BOPF: Geschäftsobjektkonfiguration)
Quelle: U20 Mandant 510, Transaktionen
