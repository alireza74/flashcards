---
bereich: SAP TM > Technik
lektion: T025 Praxis: Leseprogramm Freight Order mit Stopps
nummer: T025
stufe: 1
quellen: U20 Mandant 510 (/SCMTMS/IF_TOR_C, /SCMTMS/IF_TOR_CONST, /BOBF/OBM_ASSOC, /SCMTMS/CL_TOR_HELPER_STOP, /SCMTMS/S_PLN_STOP_SEQ_D, /SCMTMS/S_PLN_STOP_SEQ, /SCMTMS/D_TORROT, /SCMTMS/D_TORSTP, Syntaxprüfung); T011, T014-T018
---

# Lernziel

Nach dieser Lektion kannst du ein kleines Leseprogramm schreiben: Frachtauftragsnummer eingeben, `ROOT` lesen, alle Stopps lesen und die Stopps in Fahrtreihenfolge ausgeben. Du verbindest dabei, was du in T014 bis T018 einzeln gelernt hast.

# Der Weg in fünf Schritten

```diagram
get_service_manager( sc_bo_key ) : T014
> convert_altern_key : TOR_ID -> ROOT-Schlüssel (T018)
retrieve : ROOT-Daten (T016)
> retrieve_by_association : ROOT -> STOP (T017)
get_stop_sequence : Stopps in Fahrtreihenfolge
```

| Schritt | Aufruf | Ergebnis-Typ |
|---|---|---|
| 1 | `get_service_manager( /scmtms/if_tor_c=>sc_bo_key )` | Service Manager |
| 2 | `convert_altern_key` mit `sc_alternative_key-root-tor_id` | `/BOBF/T_FRW_KEY` |
| 3 | `retrieve` auf `sc_node-root` | `/SCMTMS/T_TOR_ROOT_K` |
| 4 | `retrieve_by_association` mit `sc_association-root-stop` | `/SCMTMS/T_TOR_STOP_K` |
| 5 | `/scmtms/cl_tor_helper_stop=>get_stop_sequence` | `/SCMTMS/T_PLN_STOP_SEQ_D` |

# Das Programm

Geprüft mit der Syntaxprüfung in U20 (Mandant 510), ohne Fehler. Nicht im System angelegt.

```abap
REPORT z_fo_stops.

PARAMETERS p_torid TYPE /scmtms/tor_id OBLIGATORY.

START-OF-SELECTION.
  DATA lv_torid    TYPE /scmtms/tor_id.
  DATA lt_torid    TYPE /scmtms/t_tor_id.
  DATA lt_root_key TYPE /bobf/t_frw_key.
  DATA lt_root     TYPE /scmtms/t_tor_root_k.
  DATA lt_stop     TYPE /scmtms/t_tor_stop_k.
  DATA lt_seq      TYPE /scmtms/t_pln_stop_seq_d.

  " 1. Service manager of BO /SCMTMS/TOR
  DATA(lo_srv_mgr) = /bobf/cl_tra_serv_mgr_factory=>get_service_manager(
                       /scmtms/if_tor_c=>sc_bo_key ).

  " 2. Document number -> technical ROOT key
  CALL FUNCTION 'CONVERSION_EXIT_ALPHA_INPUT'
    EXPORTING
      input  = p_torid
    IMPORTING
      output = lv_torid.
  INSERT lv_torid INTO TABLE lt_torid.

  lo_srv_mgr->convert_altern_key(
    EXPORTING iv_node_key   = /scmtms/if_tor_c=>sc_node-root
              iv_altkey_key = /scmtms/if_tor_c=>sc_alternative_key-root-tor_id
              it_key        = lt_torid
    IMPORTING et_key        = lt_root_key ).

  " 3. Read ROOT and check category
  lo_srv_mgr->retrieve(
    EXPORTING iv_node_key = /scmtms/if_tor_c=>sc_node-root
              it_key      = lt_root_key
    IMPORTING et_data     = lt_root ).

  READ TABLE lt_root INTO DATA(ls_root) INDEX 1.
  IF sy-subrc <> 0 OR ls_root-tor_cat <> /scmtms/if_tor_const=>sc_tor_category-active.
    WRITE / 'No freight order found'.
    RETURN.
  ENDIF.
  WRITE: / ls_root-tor_id, ls_root-tor_type.

  " 4. Stops via composition ROOT -> STOP (database order)
  lo_srv_mgr->retrieve_by_association(
    EXPORTING iv_node_key    = /scmtms/if_tor_c=>sc_node-root
              it_key         = lt_root_key
              iv_association = /scmtms/if_tor_c=>sc_association-root-stop
              iv_fill_data   = abap_true
    IMPORTING et_data        = lt_stop ).
  WRITE: / 'Stops:', lines( lt_stop ).

  " 5. Stops in route order
  /scmtms/cl_tor_helper_stop=>get_stop_sequence(
    EXPORTING it_root_key   = lt_root_key
    IMPORTING et_stop_seq_d = lt_seq ).

  LOOP AT lt_seq INTO DATA(ls_seq).
    LOOP AT ls_seq-stop_seq INTO DATA(ls_stop_seq).
      WRITE: / sy-tabix, ls_stop_seq-stop_id, ls_stop_seq-stop_cat, ls_stop_seq-log_locid.
    ENDLOOP.
  ENDLOOP.
```

# Die Schritte im Einzelnen

**Schritt 2:** `TOR_ID` ist am `ROOT` eindeutig, darum reicht `et_key`. `CONVERSION_EXIT_ALPHA_INPUT` füllt die führenden Nullen auf, wie SAP es in `get_key_from_torid` macht (T018).

**Schritt 3:** `TOR_CAT` prüfen. In `/SCMTMS/IF_TOR_CONST` ist `sc_tor_category-active` = `TO` (Kommentar: Freight Orders), `sc_tor_category-booking` = `BO`. Ohne die Prüfung würde das Programm auch Frachteinheiten oder Buchungen anzeigen.

**Schritt 4:** `STOP` ist am `ROOT` eine Komposition (`/BOBF/OBM_ASSOC`: `ASSOC_TYPE` = `C`). Ohne `iv_fill_data = abap_true` kommen nur Schlüssel (T017).

SAP macht Schritt 4 genauso, in `/SCMTMS/CL_TOR_HELPER_STOP`, Methode `get_stops_for_root`. Danach teilt die Methode die Stopps nach `stop_cat` auf:

```abap
IF lr_stop->stop_cat = /scmtms/if_tor_const=>sc_tor_stop_cat-outbound.
  INSERT lr_stop->* INTO TABLE et_outbound_stop.
ELSEIF lr_stop->stop_cat = /scmtms/if_tor_const=>sc_tor_stop_cat-inbound.
  INSERT lr_stop->* INTO TABLE et_inbound_stop.
ENDIF.
```

Werte in `/SCMTMS/IF_TOR_CONST`: `sc_tor_stop_cat-outbound` = `O`, `-inbound` = `I`, `-same_resource` = `S`.

**Schritt 5:** `retrieve_by_association` liefert die Stopps **nicht** in Fahrtreihenfolge. Die Reihenfolge ergibt sich aus den Abschnitten (`STOP_SUCCESSOR`, T011). Statt die Kette selbst nachzubauen, nimmt man die statische Methode `get_stop_sequence`:

| Parameter | Typ / Bedeutung |
|---|---|
| `it_root_key` | ROOT-Schlüssel (optional, ebenso `it_root`, `it_stop`, `it_stop_succ`) |
| `et_stop_seq_d` | `/SCMTMS/T_PLN_STOP_SEQ_D`, eine Zeile je `ROOT` |

Eine Zeile `/SCMTMS/S_PLN_STOP_SEQ_D` hat `ROOT_KEY`, `SEQ_ID`, `STOP_SEQ` und `STOP_MAP`. In `STOP_SEQ` (`/SCMTMS/T_PLN_STOP_SEQ`) stehen die Stopps mit u. a. `STOP_ID`, `STOP_CAT`, `LOG_LOCID`.

Dass `STOP_SEQ` geordnet ist, zeigt SAP selbst: `get_first_last_stop_of_tor` ruft `get_stop_sequence` nur mit `it_root_key` und nimmt Zeile 1 von `stop_seq` als ersten, die letzte Zeile als letzten Stopp.

:::pitfall
Die Datenbank liefert die Stopps ungeordnet. Beim Frachtauftrag `6100002746` kommt `/SCMTMS/D_TORSTP` in U20 mit `STOP_ID` 30, 130, 100, 80 ... zurück. Nie die Reihenfolge von `et_data` oder einer `SELECT`-Ergebnismenge als Fahrtreihenfolge nehmen.
:::

# Beispiel in U20

Frachtauftrag `6100002746` (`TOR_CAT` = `TO`, `TOR_TYPE` = `ZFOM`) hat 14 Stopps:

| `STOP_ID` | `STOP_CAT` | `STOP_SEQ_POS` | `LOG_LOCID` |
|---|---|---|---|
| 10 | `O` | `F` | `SP_HBAB` |
| 20 / 30 | `I` / `O` | `I` | `740` |
| 40 / 50 | `O` / `I` | `I` | `860` |
| 60 / 70 | `O` / `I` | `I` | `680` |
| 80 / 90 | `O` / `I` | `I` | `527` |
| 100 / 110 | `O` / `I` | `I` | `907` |
| 120 / 130 | `I` / `O` | `I` | `800` |
| 140 | `I` | `L` | `SP_HBAB` |

Jede Zwischen-Lokation erscheint zweimal: einmal als Eingangs-Stopp (`I`), einmal als Ausgangs-Stopp (`O`). Die Fahrt beginnt und endet bei `SP_HBAB`.

# Im System

In U20 (Mandant 510), nur lesen:

- `SE24`: `/SCMTMS/CL_TOR_HELPER_STOP`, Methoden `get_stops_for_root`, `get_stop_sequence`, `get_first_last_stop_of_tor`.
- `SE24`: `/SCMTMS/IF_TOR_CONST`, Konstanten `SC_TOR_CATEGORY`, `SC_TOR_STOP_CAT`.
- `SE11`: `/SCMTMS/S_PLN_STOP_SEQ_D`, `/SCMTMS/S_PLN_STOP_SEQ`.
- `SE16`: `/SCMTMS/D_TORROT` mit `TOR_ID` = `00000000006100002746` - `DB_KEY` = `005056AB7BFC1FD0B08E9D222BC79A15`; `/SCMTMS/D_TORSTP` mit `PARENT_KEY` = diesem Wert: 14 Stopps.

# Quiz

:::quiz
Frage: Welche Assoziationskonstante liefert alle Stopps eines Frachtauftrags?
- [x] `/scmtms/if_tor_c=>sc_association-root-stop`
- [ ] `/scmtms/if_tor_c=>sc_association-root-stop_first`
- [ ] `/scmtms/if_tor_c=>sc_node-stop`
Erklärung: `STOP_FIRST` liefert nur den ersten Stopp; `sc_node-stop` ist ein Knoten, keine Assoziation.
:::

:::quiz
Frage: Woher bekommt man die Stopps in Fahrtreihenfolge?
- [ ] aus `et_data` von `retrieve_by_association`
- [ ] durch Sortieren nach `STOP_ID`
- [x] aus `STOP_SEQ` in `et_stop_seq_d` von `/scmtms/cl_tor_helper_stop=>get_stop_sequence`
:::

:::quiz
Frage: Welchen Wert hat `/scmtms/if_tor_const=>sc_tor_category-active`?
- [x] `TO`
- [ ] `FO`
- [ ] `BO`
:::

# Quellen

- U20 Mandant 510, gesehen am 04.12.2026: Interface `/SCMTMS/IF_TOR_C` (`sc_association-root-stop`, `sc_node-root`, `sc_node-stop`, `sc_alternative_key-root-tor_id`), Interface `/SCMTMS/IF_TOR_CONST` (`sc_tor_category`, `sc_tor_stop_cat`), Tabelle `/BOBF/OBM_ASSOC`, Klasse `/SCMTMS/CL_TOR_HELPER_STOP` (`get_stops_for_root`, `get_stop_sequence`, `get_first_last_stop_of_tor`), Strukturen `/SCMTMS/S_PLN_STOP_SEQ_D` und `/SCMTMS/S_PLN_STOP_SEQ` (DD03L), Tabellen `/SCMTMS/D_TORROT` und `/SCMTMS/D_TORSTP` (Frachtauftrag `6100002746`), Syntaxprüfung des Programms.
- Lektionen T011, T014-T018.

## Karte
Frage: Welche 5 Aufrufe braucht ein Leseprogramm "Frachtauftrag mit Stopps in Fahrtreihenfolge"?
Antwort:
- `get_service_manager( sc_bo_key )`
- `convert_altern_key` (`TOR_ID` -> ROOT-Schlüssel)
- `retrieve` auf `ROOT`
- `retrieve_by_association` mit `sc_association-root-stop`
- `/scmtms/cl_tor_helper_stop=>get_stop_sequence`
Quelle: U20 Mandant 510, Syntaxprüfung des Programms; T014-T018

## Karte
Frage: Mit welcher Konstante prüft man, ob ein TOR ein Frachtauftrag ist, und welchen Wert hat sie?
Antwort: `/scmtms/if_tor_const=>sc_tor_category-active` = `TO`.
Quelle: U20 Mandant 510, `/SCMTMS/IF_TOR_CONST`

## Karte
Frage: Welche Art Assoziation ist `STOP` am TOR-`ROOT`?
Antwort: Eine Komposition (`ASSOC_TYPE` = `C`) vom `ROOT` zum Knoten `STOP`.
Quelle: U20 Mandant 510, `/BOBF/OBM_ASSOC`

## Karte
Frage: Welchen Tabellentyp übergibt man als `et_data`, wenn man über `sc_association-root-stop` liest?
Antwort: `/SCMTMS/T_TOR_STOP_K`
Quelle: U20 Mandant 510, `/SCMTMS/CL_TOR_HELPER_STOP=>get_stops_for_root`

## Karte
Frage: Welche SAP-Methode liest alle Stopps zu ROOT-Schlüsseln und teilt sie in Eingangs- und Ausgangsstopps?
Antwort: `/SCMTMS/CL_TOR_HELPER_STOP=>get_stops_for_root` (`et_stop`, `et_outbound_stop`, `et_inbound_stop`).
Quelle: U20 Mandant 510, `/SCMTMS/CL_TOR_HELPER_STOP`

## Karte
Frage: Welche Werte hat `/scmtms/if_tor_const=>sc_tor_stop_cat`?
Antwort:
- `inbound` = `I`
- `outbound` = `O`
- `same_resource` = `S`
Quelle: U20 Mandant 510, `/SCMTMS/IF_TOR_CONST`

## Karte
Frage: In welcher Reihenfolge liefern `retrieve_by_association` bzw. `/SCMTMS/D_TORSTP` die Stopps?
Antwort: Nicht in Fahrtreihenfolge. Beim Frachtauftrag `6100002746` kommt die Tabelle mit `STOP_ID` 30, 130, 100 ... zurück.
Quelle: U20 Mandant 510, `/SCMTMS/D_TORSTP`; T011

## Karte
Frage: Welche Methode liefert die Stopps eines TOR in Fahrtreihenfolge, und welchen Typ hat das Ergebnis?
Antwort: `/scmtms/cl_tor_helper_stop=>get_stop_sequence`, Parameter `et_stop_seq_d` vom Typ `/SCMTMS/T_PLN_STOP_SEQ_D`.
Quelle: U20 Mandant 510, `/SCMTMS/CL_TOR_HELPER_STOP`

## Karte
Frage: Welche Felder hat eine Zeile `/SCMTMS/S_PLN_STOP_SEQ_D`, und wo stehen die Stopps?
Antwort: `ROOT_KEY`, `SEQ_ID`, `STOP_SEQ`, `STOP_MAP`. Die Stopps stehen in `STOP_SEQ` (`/SCMTMS/T_PLN_STOP_SEQ`).
Quelle: U20 Mandant 510, DD03L zu `/SCMTMS/S_PLN_STOP_SEQ_D`

## Karte
Frage: Wie ermittelt `get_first_last_stop_of_tor` den ersten und letzten Stopp?
Antwort: Ruft `get_stop_sequence` mit `it_root_key` auf; erster Stopp = Zeile 1 von `stop_seq`, letzter Stopp = letzte Zeile.
Quelle: U20 Mandant 510, `/SCMTMS/CL_TOR_HELPER_STOP=>get_first_last_stop_of_tor`

## Karte
Frage: Warum ruft das Leseprogramm vor `convert_altern_key` `CONVERSION_EXIT_ALPHA_INPUT` auf?
Antwort: `TOR_ID` steht mit führenden Nullen in der Datenbank (`6100002746` -> `00000000006100002746`).
Quelle: U20 Mandant 510, `/SCMTMS/D_TORROT`; T018

## Karte
Frage: Wie sehen beim Frachtauftrag `6100002746` die Stopps einer Zwischen-Lokation aus?
Antwort: Jede Zwischen-Lokation hat zwei Stopps: einen Eingangs-Stopp (`STOP_CAT` = `I`) und einen Ausgangs-Stopp (`O`). Erster und letzter Stopp liegen bei `SP_HBAB`.
Quelle: U20 Mandant 510, `/SCMTMS/D_TORSTP`
