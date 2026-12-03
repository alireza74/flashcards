---
bereich: SAP TM > Technik > BOPF
lektion: T02 BOPF ändern und sichern
datum: 2026-12-03
---

## Karte
Frage: Mit welcher Service-Manager-Methode ändert man BOPF-Daten, und welchen Typ hat der Haupt-Parameter?
Antwort: `modify` mit `it_modification TYPE /bobf/t_frw_modification`.
Erklärung: Ausgaben sind `eo_change` und `eo_message`.
Quelle: U20 Mandant 510, /BOBF/IF_TRA_SERVICE_MANAGER, modify

## Karte
Frage: Welche Werte hat `change_mode` in einer BOPF-Modifikation?
Antwort:
- `/bobf/if_frw_c=>sc_modify_create` = `'C'`
- `/bobf/if_frw_c=>sc_modify_update` = `'U'`
- `/bobf/if_frw_c=>sc_modify_delete` = `'D'`
Quelle: U20 Mandant 510, Interface /BOBF/IF_FRW_C

## Karte
Frage: Welche Felder hat eine Zeile von `/BOBF/T_FRW_MODIFICATION` (Struktur `/BOBF/S_FRW_MODIFICATION`)?
Antwort:
- `node`, `change_mode`, `node_cat`, `key`
- `data` (Referenz auf die Daten)
- `changed_fields` (Typ `/bobf/t_frw_name`)
- `association`, `source_node`, `source_key`, `root_key`
Quelle: U20 Mandant 510, Struktur /BOBF/S_FRW_MODIFICATION

## Karte
Frage: Wie ändert man ein Feld am ROOT einer Freight Order per `modify`?
Antwort:
```abap
DATA(lr_root) = NEW /scmtms/s_tor_root_k( ).
lr_root->key      = lv_root_key.
lr_root->labeltxt = 'Neuer Text'.

DATA(lt_mod) = VALUE /bobf/t_frw_modification(
  ( node           = /scmtms/if_tor_c=>sc_node-root
    change_mode    = /bobf/if_frw_c=>sc_modify_update
    key            = lr_root->key
    data           = lr_root
    changed_fields = VALUE #( ( /scmtms/if_tor_c=>sc_node_attribute-root-labeltxt ) ) ) ).

lo_srv_mgr->modify( EXPORTING it_modification = lt_mod
                    IMPORTING eo_message      = DATA(lo_msg) ).
```
Erklärung: `changed_fields` nennt die geänderten Attribute; Namen kommen aus `sc_node_attribute`.
Quelle: U20 Mandant 510, /BOBF/S_FRW_MODIFICATION, /SCMTMS/IF_TOR_C

## Karte
Frage: Was passiert mit Unterknoten, wenn man per `modify` eine Knoteninstanz löscht?
Antwort: Die Kindinstanzen werden automatisch mit gelöscht.
Quelle: U20 Mandant 510, /BOBF/IF_TRA_SERVICE_MANAGER, Doku zu modify

## Karte
Frage: Womit holt man den BOPF **Transaction Manager**?
Antwort:
```abap
DATA(lo_tra_mgr) = /bobf/cl_tra_trans_mgr_factory=>get_transaction_manager( ).
```
Erklärung: Rückgabe ist eine Referenz auf `/BOBF/IF_TRA_TRANSACTION_MGR`. Ohne Parameter, im Unterschied zum Service Manager (der braucht den BO-Key).
Quelle: U20 Mandant 510, Klasse /BOBF/CL_TRA_TRANS_MGR_FACTORY

## Karte
Frage: Welche Ausgaben hat `save` im Transaction Manager?
Antwort:
- `ev_rejected`: Sichern wurde abgelehnt
- `et_rejecting_bo_key`: welche BOs abgelehnt haben
- `eo_change`, `eo_message` (kann ungebunden sein)
Erklärung: Der Default von `iv_transaction_pattern` ist `gc_tp_save_and_continue`.
Quelle: U20 Mandant 510, /BOBF/IF_TRA_TRANSACTION_MGR, save

## Karte
Frage: Was macht `cleanup` im Transaction Manager?
Antwort: Verwirft alle Änderungen, die bisher in der aktuellen Transaktion gemacht wurden.
Erklärung: Rückgabe ist `eo_message`.
Quelle: U20 Mandant 510, /BOBF/IF_TRA_TRANSACTION_MGR, cleanup

## Karte
Frage: Wie sichert man BOPF-Änderungen und reagiert auf Ablehnung?
Antwort:
```abap
lo_tra_mgr->save( IMPORTING ev_rejected = DATA(lv_rejected)
                            eo_message  = DATA(lo_msg) ).
IF lv_rejected = abap_true.
  lo_tra_mgr->cleanup( ).
ENDIF.
```
Erklärung: `eo_message` vor Gebrauch auf `IS BOUND` prüfen; laut Doku kann es ungebunden sein.
Quelle: U20 Mandant 510, /BOBF/IF_TRA_TRANSACTION_MGR

## Karte
Frage: Gilt der BOPF Transaction Manager auch für BOPF-basierte **RAP**-BOs?
Antwort: Nein. Für sie nimmt man `COMMIT ENTITIES`.
Quelle: U20 Mandant 510, /BOBF/IF_TRA_TRANSACTION_MGR, Interface-Doku

## Karte
Frage: Mit welcher Methode führt man eine BOPF-**Aktion** aus, z. B. eine Freight Order fixieren?
Antwort:
```abap
lo_srv_mgr->do_action(
  EXPORTING iv_act_key = /scmtms/if_tor_c=>sc_action-root-fix_tor
            it_key     = lt_root_key
  IMPORTING eo_message    = DATA(lo_msg)
            et_failed_key = DATA(lt_failed) ).
```
Erklärung: Gegenstück ist `sc_action-root-unfix_tor`. `et_failed_key` enthält Schlüssel, deren Instanzen nicht existieren.
Quelle: U20 Mandant 510, /SCMTMS/IF_TOR_C, /BOBF/IF_TRA_SERVICE_MANAGER, do_action
