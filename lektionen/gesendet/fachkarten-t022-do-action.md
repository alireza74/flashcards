---
bereich: SAP TM > Technik
lektion: T022 Do Action und Action-Parameter
nummer: T022
stufe: 1
quellen: EG 3.2.7, 3.2.8; U20 Mandant 510 (/BOBF/IF_TRA_SERVICE_MANAGER, /SCMTMS/IF_TRQ_C, /BOBF/ACT_LIST, /SCMTMS/S_TRQ_A_CONFIRM, /BOBF/IF_CONF_C, /BOBF/IF_FRW_ACTION, /SCMTMS/CL_TRQ_A_STATUS_CNF)
---

# Lernziel

Nach dieser Lektion kannst du mit `do_action` eine Action eines BO ausführen, mit und ohne Action-Parameter, und weißt, wo du Parameterstruktur und Implementierungsklasse einer Action findest.

# Actions aufrufen

Eine Action ist Geschäftslogik eines BO an einem Knoten, z. B. `CONFIRM` am ROOT der Transportanforderung (`/SCMTMS/TRQ`). Von außen ruft man sie über den Service Manager mit **`do_action`** auf (U20, `/BOBF/IF_TRA_SERVICE_MANAGER`):

```abap
METHODS do_action
  IMPORTING iv_act_key              TYPE /bobf/act_key
            it_key                  TYPE /bobf/t_frw_key OPTIONAL
            is_parameters           TYPE REF TO data OPTIONAL
  EXPORTING eo_change               TYPE REF TO /bobf/if_tra_change
            eo_message              TYPE REF TO /bobf/if_frw_message
            et_failed_key           TYPE /bobf/t_frw_key
            et_failed_action_key    TYPE /bobf/t_frw_key
            ev_static_action_failed TYPE abap_bool
            et_data                 TYPE INDEX TABLE
            et_data_link            TYPE /bobf/t_frw_act_exp_data_link
  RAISING   /bobf/cx_frw_contrct_violation.
```

| Parameter | Bedeutung laut Doku in U20 |
|---|---|
| `iv_act_key` | Schlüssel der Action |
| `it_key` | Instanzen, auf denen die Action läuft |
| `is_parameters` | Parameter der Action (Datenreferenz) |
| `et_failed_key` | Schlüssel aus `it_key`, auf denen die Action nicht möglich ist, weil die Instanzen nicht existieren |
| `ev_static_action_failed` | nur für statische Actions: `true` heißt, die Ausführung ist nicht möglich |
| `et_data` | Daten, die die Action zurückgibt |

`do_action` hat keinen Parameter für den Knoten, nur den Action-Schlüssel.

# Beispiel ohne Parameter (EG 3.2.7)

```abap
lo_srv_trq->do_action(
  EXPORTING iv_act_key    = /scmtms/if_trq_c=>sc_action-root-confirm
            it_key        = lt_key
*           is_parameters = ...   " Action-Parameter, falls vorhanden und nötig
  IMPORTING eo_change     = lo_change
            eo_message    = lo_message
            et_failed_key = lt_failed_key ).
```

Der Action-Schlüssel kommt aus dem Konstanten-Interface: `sc_action-<knoten>-<action>`.

# Beispiel mit Parametern (EG 3.2.8)

Hat eine Action eine Parameterstruktur, legt man eine Datenreferenz an, füllt sie und übergibt sie in `is_parameters`:

```abap
DATA lr_action_param TYPE REF TO /scmtms/s_trq_a_confirm.

CREATE DATA lr_action_param.
lr_action_param->no_check  = abap_true.
lr_action_param->automatic = abap_false.

lo_srv_trq->do_action(
  EXPORTING iv_act_key    = /scmtms/if_trq_c=>sc_action-root-confirm
            it_key        = lt_key
            is_parameters = lr_action_param
  IMPORTING eo_change     = lo_change
            eo_message    = lo_message
            et_failed_key = lt_failed_key ).
```

Die Typangabe `/SCMTMS/S_TRQ_A_CONFIRM` steht nicht im EG-Ausschnitt; sie ist in U20 die Parameterstruktur von `CONFIRM` (siehe unten).

# Woher kenne ich die Parameterstruktur?

Die Action-Konfiguration steht in der Tabelle `/BOBF/ACT_LIST`. Für den Schlüssel von `CONFIRM` (U20):

| Feld | Wert |
|---|---|
| `ACT_NAME` | `CONFIRM` |
| `ACT_CLASS` | `/SCMTMS/CL_TRQ_A_STATUS_CNF` |
| `PARAM_DATA_TYPE` | `/SCMTMS/S_TRQ_A_CONFIRM` |
| `ACT_CARDINALITY` | `2` |

Kardinalität laut `/BOBF/IF_CONF_C`: `sc_act_card_static` = `0`, `sc_act_card_one` = `1`, `sc_act_card_many` = `2`.

Die Struktur `/SCMTMS/S_TRQ_A_CONFIRM` hat (neben einem Include) die Felder `NO_CHECK`, `OVERWRITE_CONF`, `KEEP_EXIST_CONF`, `AUTOMATIC` und `FUB_CONSIDER_PENDING_TRQ_KEYS`. Die Namen gibt es auch als Konstanten: `/scmtms/if_trq_c=>sc_action_attribute-root-confirm-no_check` usw.

```diagram
Konstante sc_action-root-confirm
> /BOBF/ACT_LIST
Parameterstruktur /SCMTMS/S_TRQ_A_CONFIRM
Klasse /SCMTMS/CL_TRQ_A_STATUS_CNF
```

# Die andere Seite: die Action-Klasse

Eine Action-Klasse implementiert `/BOBF/IF_FRW_ACTION` mit den Methoden `execute`, `prepare` (Menge der Instanzen erweitern) und `retrieve_default_param` (Default-Parameter, z. B. für die Oberfläche). `execute` bekommt dieselbe Datenreferenz als `is_parameters` (`TYPE REF TO data`). In `/SCMTMS/CL_TRQ_A_STATUS_CNF` steht:

```abap
ASSIGN is_parameters->* TO <ls_confirm_param>.
...
IF <ls_confirm_param>-automatic = abap_true.
  ...
ELSE.
  CREATE DATA lr_param_chaco.
  lr_param_chaco->fub_consider_pending_trq_keys = <ls_confirm_param>-fub_consider_pending_trq_keys.
  io_modify->do_action( EXPORTING iv_act_key    = /scmtms/if_trq_c=>sc_action-root-call_change_controller
                                  it_key        = lt_key
                                  is_parameters = lr_param_chaco ... ).
ENDIF.
```

Innerhalb des BO ruft man Actions also über `io_modify->do_action` auf. Den Service Manager nimmt laut Doku der Konsument oder eine BO-Implementierung, die eine Action eines **fremden** BO ausführt.

:::tip
Vorher prüfen, ohne auszuführen: `check_action` des Service Managers (gleiche Eingaben `iv_act_key`, `it_key`, `is_parameters`). Laut Doku kann eine Action z. B. durch Einschränkungen im S&AM-Modell, durch Action-Properties oder eine fehlgeschlagene Action-Validierung gesperrt sein.
:::

:::pitfall
`eo_change` enthält laut Doku die Änderungen, die die Action durchgeführt hat. Beim Lernen in U20 nie `save` aufrufen (T021).
:::

# Im System

In U20 (Mandant 510), nur lesen:

- `SE24`: `/BOBF/IF_TRA_SERVICE_MANAGER`, Methoden `do_action` und `check_action` mit Doku.
- `SE24`: `/SCMTMS/IF_TRQ_C`, `SC_ACTION-ROOT-CONFIRM` und `SC_ACTION_ATTRIBUTE-ROOT-CONFIRM`.
- `SE16`: Tabelle `/BOBF/ACT_LIST`, Feld `ACT_NAME` = `CONFIRM`.
- `SE11`: Struktur `/SCMTMS/S_TRQ_A_CONFIRM`.
- `SE24`: `/SCMTMS/CL_TRQ_A_STATUS_CNF`, Methode `/BOBF/IF_FRW_ACTION~EXECUTE`.

# Quiz

:::quiz
Frage: Wie übergibt man Action-Parameter an `do_action`?
- [ ] als Tabelle `it_parameters`
- [x] als Datenreferenz in `is_parameters` (`TYPE REF TO data`)
- [ ] über `changed_fields`
Erklärung: `CREATE DATA`, Felder füllen, Referenz übergeben.
:::

:::quiz
Frage: Wo steht, welche Parameterstruktur und Klasse eine Action hat?
- [ ] in `/BOBF/IF_FRW_ACTION`
- [x] in Tabelle `/BOBF/ACT_LIST` (`PARAM_DATA_TYPE`, `ACT_CLASS`)
- [ ] in `/BOBF/IF_CONF_C`
:::

:::quiz
Frage: Wie ruft eine Action-Implementierung eine andere Action desselben BO auf?
- [ ] über den Service Manager
- [x] über `io_modify->do_action`
- [ ] über `io_read->retrieve`
:::

# Quellen

- SAP TM 9.x Enhancement Guide (2017), Kapitel 3.2.7 Do Action (Standard) und 3.2.8 Do Action (Action Parameters).
- U20 Mandant 510, gesehen am 04.12.2026: Interface `/BOBF/IF_TRA_SERVICE_MANAGER` (`do_action`, `check_action`, Doku), Interface `/SCMTMS/IF_TRQ_C`, Tabelle `/BOBF/ACT_LIST`, Struktur `/SCMTMS/S_TRQ_A_CONFIRM`, Interface `/BOBF/IF_CONF_C`, Interface `/BOBF/IF_FRW_ACTION`, Klasse `/SCMTMS/CL_TRQ_A_STATUS_CNF`.

## Karte
Frage: Mit welcher Service-Manager-Methode führt man eine BOPF-Action aus?
Antwort: `do_action`
Quelle: EG 3.2.7; U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: Welche 3 Eingabeparameter hat `do_action`?
Antwort:
- `iv_act_key` (Action-Schlüssel)
- `it_key` (Instanzen)
- `is_parameters` (Action-Parameter, optional)
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, `do_action`

## Karte
Frage: Woher nimmt man im TRQ-Beispiel des EG den Action-Schlüssel für `CONFIRM`?
Antwort: `/scmtms/if_trq_c=>sc_action-root-confirm`
Quelle: EG 3.2.7; U20 Mandant 510, `/SCMTMS/IF_TRQ_C`

## Karte
Frage: Welchen Typ hat `is_parameters` bei `do_action`, und wie füllt man ihn?
Antwort: `REF TO data`. `CREATE DATA` auf die Parameterstruktur, Felder setzen, Referenz übergeben.
Quelle: EG 3.2.8; U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: Was enthält `et_failed_key` nach `do_action` laut Doku?
Antwort: Die Schlüssel aus `it_key`, auf denen die Action nicht möglich ist, weil die Instanzen nicht existieren.
Quelle: U20 Mandant 510, Doku zu `do_action` in `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: Wofür ist `ev_static_action_failed` bei `do_action`?
Antwort: Nur für statische Actions: `true` heißt, die Ausführung ist nicht möglich.
Quelle: U20 Mandant 510, Doku zu `do_action` in `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: In welcher Tabelle stehen zu einer Action Name, Implementierungsklasse und Parameterstruktur, und in welchen Feldern?
Antwort: `/BOBF/ACT_LIST`: `ACT_NAME`, `ACT_CLASS`, `PARAM_DATA_TYPE`.
Quelle: U20 Mandant 510, Tabelle `/BOBF/ACT_LIST`

## Karte
Frage: Welche Parameterstruktur und welche Klasse hat die TRQ-Action `CONFIRM`?
Antwort: Struktur `/SCMTMS/S_TRQ_A_CONFIRM`, Klasse `/SCMTMS/CL_TRQ_A_STATUS_CNF`.
Quelle: U20 Mandant 510, `/BOBF/ACT_LIST`

## Karte
Frage: Welche zwei Parameter setzt das EG-Beispiel 3.2.8 für `CONFIRM`, und mit welchen Werten?
Antwort: `no_check` = `abap_true`, `automatic` = `abap_false`.
Quelle: EG 3.2.8; U20 Mandant 510, `/SCMTMS/S_TRQ_A_CONFIRM`

## Karte
Frage: Welche Werte hat `ACT_CARDINALITY` laut `/BOBF/IF_CONF_C`?
Antwort:
- `0` = statisch (`sc_act_card_static`)
- `1` = `sc_act_card_one`
- `2` = `sc_act_card_many`
Quelle: U20 Mandant 510, `/BOBF/IF_CONF_C`, `/BOBF/ACT_LIST`

## Karte
Frage: Welche 3 Methoden hat das Interface `/BOBF/IF_FRW_ACTION`?
Antwort:
- `execute` (Logik)
- `prepare` (Menge der Instanzen erweitern)
- `retrieve_default_param` (Default-Parameter)
Quelle: U20 Mandant 510, `/BOBF/IF_FRW_ACTION`

## Karte
Frage: Wie kommt eine Action-Klasse in `execute` an die Parameterwerte?
Antwort: Über `is_parameters` (`REF TO data`), z. B. `ASSIGN is_parameters->* TO <ls_confirm_param>.`
Quelle: U20 Mandant 510, `/SCMTMS/CL_TRQ_A_STATUS_CNF`, `/BOBF/IF_FRW_ACTION~EXECUTE`

## Karte
Frage: Wie ruft eine Action-Implementierung eine weitere Action desselben BO auf?
Antwort: Über `io_modify->do_action`, z. B. `CONFIRM` ruft `sc_action-root-call_change_controller`.
Quelle: U20 Mandant 510, `/SCMTMS/CL_TRQ_A_STATUS_CNF`

## Karte
Frage: Mit welcher Service-Manager-Methode prüft man, ob eine Action ausführbar ist, ohne sie auszuführen?
Antwort: `check_action`
Erklärung: Gleiche Eingaben wie `do_action`. Gründe für ein Verbot laut Doku z. B. S&AM-Einschränkungen, Action-Properties, fehlgeschlagene Action-Validierung.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, `check_action`
