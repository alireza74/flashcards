---
bereich: SAP TM > Technik
lektion: T021 Transaction Manager: save und cleanup
nummer: T021
stufe: 1
quellen: EG 3.2.11; U20 Mandant 510 (/BOBF/IF_TRA_TRANSACTION_MGR, /BOBF/CL_TRA_TRANS_MGR_FACTORY, /BOBF/IF_TRA_C, Reports /SCMTMS/DETERMINE_EXEC_STATUS und /SCMTMS/REP_FU_INCONST_DOCR_SA)
---

# Lernziel

Nach dieser Lektion kannst du BOPF-Änderungen mit dem Transaction Manager sichern oder verwerfen und die Rückgaben von `save` auswerten.

# Wer sichert?

Der Service Manager liest und ändert, aber er sichert nicht. Dafür gibt es den **Transaction Manager** (Interface `/BOBF/IF_TRA_TRANSACTION_MGR`). Er steuert die Transaktion: alles sichern (`save`) oder alles verwerfen (`cleanup`).

```abap
DATA(lo_tra_mgr) = /bobf/cl_tra_trans_mgr_factory=>get_transaction_manager( ).
```

Die Fabrikmethode hat keinen Parameter. Den Service Manager holt man dagegen je BO mit dem BO-Key.

:::important
Ein `save` sichert laut Doku **alle** Änderungen der laufenden Transaktion. Welche BOs das Sichern abgelehnt haben, steht in `et_rejecting_bo_key`.
:::

# save

```abap
METHODS save
  IMPORTING iv_transaction_pattern TYPE /bobf/tra_transaction_pattern
                                   DEFAULT /bobf/if_tra_c=>gc_tp_save_and_continue
  EXPORTING ev_rejected            TYPE boole_d
            eo_change              TYPE REF TO /bobf/if_tra_change
            eo_message             TYPE REF TO /bobf/if_frw_message
            et_rejecting_bo_key    TYPE /bobf/t_frw_key2.
```

| Ausgabe | Bedeutung |
|---|---|
| `ev_rejected` | Sichern wurde abgelehnt |
| `et_rejecting_bo_key` | Schlüssel der BOs, die abgelehnt haben |
| `eo_message` | Meldungen; laut Doku **kann es ungebunden sein** |
| `eo_change` | Änderungen beim Sichern; kann ungebunden sein |

Transaktionsmuster in `/BOBF/IF_TRA_C`:

| Konstante | Wert | Laut Doku |
|---|---|---|
| `gc_tp_save_and_exit` | 0 | asynchron sichern und beenden, keine AfterCommit-Ermittlungen |
| `gc_tp_save_and_continue` | 1 | Standard: synchron, wartet auf die Verbuchung |
| `gc_tp_async_save_and_continue` | 2 | asynchron weiterarbeiten; BOs müssen ihren Puffer behalten |

:::important
Der EG schreibt im Beispiel ausdrücklich: sichern über `save`, **kein eigenes `COMMIT WORK`**.
:::

# cleanup

`cleanup` verwirft alle Änderungen, die in der laufenden Transaktion bisher gemacht wurden. Rückgabe ist `eo_message` (RETURNING). Optional gibt es `iv_cleanup_mode`.

```diagram
modify / do_action : Änderungen im Puffer
> Testlauf?
cleanup : alles verwerfen | save : alles sichern
```

# Beispiel aus dem TM-Standard

Der Report `/SCMTMS/DETERMINE_EXEC_STATUS` hat einen Parameter `p_test` (Vorschlag: Testmodus an). Am Ende:

```abap
IF p_test EQ abap_false.
  lo_trx->save( IMPORTING ev_rejected = ev_error ).
ELSE.
  lo_trx->cleanup( ).
ENDIF.
```

Genauso der Report `/SCMTMS/REP_FU_INCONST_DOCR_SA`: Im Testmodus ruft er `cleanup`, mit dem Kommentar, dass damit Änderungen verworfen und Sperren freigegeben werden.

# Eigenes Muster

```abap
lo_tra_mgr->save( IMPORTING ev_rejected = DATA(lv_rejected)
                            eo_message  = DATA(lo_message) ).
IF lv_rejected = abap_true.
  lo_tra_mgr->cleanup( ).
ENDIF.
IF lo_message IS BOUND.
  " evaluate messages (T023)
ENDIF.
```

:::pitfall
Beim Lernen in U20 und in der BOBT **nie sichern**. Probiere `modify` und `do_action` aus und beende mit `cleanup` (oder ohne `save`). Ein `save` schreibt echte Belege.
:::

:::pitfall
`eo_message` von `save` kann ungebunden sein. Vor dem Zugriff `IS BOUND` prüfen.
:::

# RAP

Laut Interface-Doku in U20 verwaltet der BOPF Transaction Manager **keine BOPF-basierten RAP-BOs**. Die sichert man mit `COMMIT ENTITIES`.

# Im System

In U20 (Mandant 510), nur lesen:

- `SE24`: `/BOBF/IF_TRA_TRANSACTION_MGR` - Methoden `save`, `cleanup` mit Doku.
- `SE24`: `/BOBF/CL_TRA_TRANS_MGR_FACTORY`, Methode `get_transaction_manager`.
- `SE24`: `/BOBF/IF_TRA_C`, Konstanten `GC_TP_*`.
- `SE38`: Report `/SCMTMS/DETERMINE_EXEC_STATUS` ansehen (nicht ausführen), Ende des Programms.

# Quiz

:::quiz
Frage: Welche Methode verwirft alle Änderungen der laufenden Transaktion?
- [ ] `save` mit `ev_rejected`
- [x] `cleanup`
- [ ] `get_transactional_changes`
:::

:::quiz
Frage: Welches Transaktionsmuster nimmt `save`, wenn man keins angibt?
- [ ] `gc_tp_save_and_exit`
- [x] `gc_tp_save_and_continue`
- [ ] `gc_tp_async_save_and_continue`
:::

:::quiz
Frage: Woran erkennt man, dass `save` abgelehnt wurde?
- [x] `ev_rejected` = `abap_true`
- [ ] `eo_message` ist ungebunden
- [ ] `sy-subrc` = 4
:::

# Quellen

- SAP TM 9.x Enhancement Guide (2017), Kapitel 3.2.11 (Teil "Save transaction").
- U20 Mandant 510, gesehen am 03.12.2026: Interface `/BOBF/IF_TRA_TRANSACTION_MGR` (Methoden und Doku), Klasse `/BOBF/CL_TRA_TRANS_MGR_FACTORY`, Interface `/BOBF/IF_TRA_C`, Reports `/SCMTMS/DETERMINE_EXEC_STATUS` und `/SCMTMS/REP_FU_INCONST_DOCR_SA` (Quelltext gelesen, nicht ausgeführt).

## Karte
Frage: Womit holt man den BOPF Transaction Manager?
Antwort: `/bobf/cl_tra_trans_mgr_factory=>get_transaction_manager( )`
Erklärung: Ohne Parameter; Rückgabe vom Typ `REF TO /BOBF/IF_TRA_TRANSACTION_MGR`.
Quelle: U20 Mandant 510, Klasse `/BOBF/CL_TRA_TRANS_MGR_FACTORY`

## Karte
Frage: Welche 2 Hauptmethoden hat der Transaction Manager, und was tun sie?
Antwort:
- `save`: alle Änderungen der Transaktion sichern
- `cleanup`: alle Änderungen der Transaktion verwerfen
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_TRANSACTION_MGR`

## Karte
Frage: Welche 4 Ausgaben hat `save` im Transaction Manager?
Antwort:
- `ev_rejected`
- `et_rejecting_bo_key`
- `eo_message`
- `eo_change`
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_TRANSACTION_MGR`, `save`

## Karte
Frage: Was bedeutet `ev_rejected` = `abap_true` nach `save`?
Antwort: Das Sichern wurde abgelehnt; welche BOs abgelehnt haben, steht in `et_rejecting_bo_key`.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_TRANSACTION_MGR`, `save`

## Karte
Frage: Warum muss man `eo_message` nach `save` auf `IS BOUND` prüfen?
Antwort: Laut Doku kann `eo_message` ungebunden sein.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_TRANSACTION_MGR`, Doku zu `save`

## Karte
Frage: Welches Transaktionsmuster ist der Default von `save`?
Antwort: `/bobf/if_tra_c=>gc_tp_save_and_continue` (Wert 1, synchron: wartet auf die Verbuchung).
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_TRANSACTION_MGR`, `/BOBF/IF_TRA_C`

## Karte
Frage: Braucht man nach `save` des Transaction Managers noch ein eigenes `COMMIT WORK`?
Antwort: Nein. Der EG sagt im Beispiel ausdrücklich: kein `COMMIT WORK`.
Quelle: EG 3.2.11

## Karte
Frage: Wie beenden TM-Standardreports wie `/SCMTMS/DETERMINE_EXEC_STATUS` einen Testlauf?
Antwort: Mit `cleanup` statt `save`.
Quelle: U20 Mandant 510, Report `/SCMTMS/DETERMINE_EXEC_STATUS`

## Karte
Frage: Was fehlt, damit dieser Testlauf nichts sichert?
```abap
IF p_test = abap_false.
  lo_trx->save( IMPORTING ev_rejected = lv_error ).
ELSE.
  ...
ENDIF.
```
Antwort: `lo_trx->cleanup( ).`
Quelle: U20 Mandant 510, Report `/SCMTMS/DETERMINE_EXEC_STATUS`

## Karte
Frage: Sichert der BOPF Transaction Manager auch BOPF-basierte RAP-BOs?
Antwort: Nein. Die sichert man mit `COMMIT ENTITIES`.
Quelle: U20 Mandant 510, Doku von `/BOBF/IF_TRA_TRANSACTION_MGR`

## Karte
Frage: Was sollte man beim Lernen in U20 oder in der BOBT nach `modify` nie tun?
Antwort: `save` aufrufen. Ausprobieren und mit `cleanup` verwerfen.
Quelle: Lernregel; U20 Mandant 510, `/BOBF/IF_TRA_TRANSACTION_MGR`
