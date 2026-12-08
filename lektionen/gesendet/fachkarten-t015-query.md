---
bereich: SAP TM > Technik
lektion: T015 Query: Instanzen über den Service Manager suchen
nummer: T015
stufe: 1
quellen: Enhancement Guide TM 9.x Kap. 3.2.2; U20 Mandant 510 (/BOBF/IF_TRA_SERVICE_MANAGER, /SCMTMS/IF_TOR_C, /BOBF/OBM_QUERY, /SCMTMS/CL_TOR_HELPER_ROOT)
---

# Lernziel

Nach dieser Lektion kannst du eine BOPF-Query mit dem Service Manager aufrufen: Query-Schlüssel wählen, Selektionsparameter füllen und das Ergebnis lesen.

# Was macht `query`?

Mit `query` sucht man Knoteninstanzen nach Kriterien. Jede Query gehört zu einem Knoten. Ergebnis sind die **Schlüssel** der gefundenen Instanzen (`et_key`). Mit diesen Schlüsseln liest man danach die Daten (`retrieve`, Lektion T016).

# Die Signatur in U20

| Parameter | Typ | Bedeutung |
|---|---|---|
| `iv_query_key` | `/BOBF/OBM_QUERY_KEY` | welche Query (Pflicht) |
| `it_selection_parameters` | `/BOBF/T_FRW_QUERY_SELPARAM` | Suchkriterien |
| `is_query_options` | `/BOBF/S_FRW_QUERY_OPTIONS` | z. B. `maximum_rows` |
| `it_filter_key` | `/BOBF/T_FRW_KEY` | optional |
| `iv_fill_data` | Default `abap_false` | auch Daten in `et_data`? |
| `et_key` | `/BOBF/T_FRW_KEY` | gefundene Schlüssel |
| `et_data` | Index-Tabelle | Daten, wenn `iv_fill_data = abap_true` |
| `es_query_info` | `/BOBF/S_FRW_QUERY_INFO` | Felder `count` und `query_handle` |
| `eo_message` | `REF TO /BOBF/IF_FRW_MESSAGE` | Meldungen |

# Selektionsparameter

Eine Zeile von `/BOBF/S_FRW_QUERY_SELPARAM` sieht aus wie eine Range-Zeile, nur mit dem Attributnamen davor:

| Feld | Inhalt |
|---|---|
| `attribute_name` | Name des Query-Attributs |
| `sign` | `I` oder `E` |
| `option` | z. B. `EQ`, `BT`, `CP` |
| `low`, `high` | Werte (als `string`) |

Konstanten dafür stehen in `/BOBF/IF_CONF_C`: `sc_sign_option_including` (`I`), `sc_sign_option_excluding` (`E`), `sc_sign_equal` (`EQ`), `sc_sign_between` (`BT`), `sc_sign_contains_pattern` (`CP`).

# Woher kommen Query-Schlüssel und Attributnamen?

Aus dem Konstanteninterface des BOs:

- Query-Schlüssel: `/scmtms/if_tor_c=>sc_query-<knoten>-<query>`
- Attributname: `/scmtms/if_tor_c=>sc_query_attribute-<knoten>-<query>-<attribut>`

Einige Queries am `ROOT` von `/SCMTMS/TOR` in U20: `ROOT_ELEMENTS`, `QDB_TORID`, `PLANNING_ATTRIBUTES`, `FO_DATA_BY_ATTR`, `FU_DATA_BY_ATTR`.

:::pitfall
Der EG nutzt im Beispiel `sc_query-root-query_by_attributes` des BOs **TRQ**. Am `ROOT` von **TOR** gibt es in U20 keine Query `QUERY_BY_ATTRIBUTES`. Immer im Konstanteninterface des eigenen BOs nachsehen.
:::

In der Tabelle `/BOBF/OBM_QUERY` steht zu jeder Query die Klasse, die sie umsetzt. Beispiele in U20:

| Query (TOR) | Klasse |
|---|---|
| `ROOT_ELEMENTS` | `/SCMTMS/CL_Q_SUPERCLASS` |
| `QDB_TORID` | `/SCMTMS/CL_TOR_Q_QDB_TORID` |
| `ITEM_TR` - `QDB_QUERY_BY_ATTRIBUTES` | `/SCMTMS/CL_TOR_Q_ITEM_ATTR` |

# Beispiel aus dem TM-Standard

In `/SCMTMS/CL_TOR_HELPER_ROOT`, Methode `get_comn_fu_root_from_base_doc`, sucht SAP Positionen zu einem Basisbeleg und liest sie danach (gekürzt):

```abap
ls_sel_opt-sign   = /bobf/if_conf_c=>sc_sign_option_including.
ls_sel_opt-option = /bobf/if_conf_c=>sc_sign_equal.
ls_sel_opt-attribute_name = /scmtms/if_tor_c=>sc_query_attribute-item_tr-qdb_query_by_attributes-orig_btd_id.
ls_sel_opt-low = <fs_base_doc>-base_btd_id.
INSERT ls_sel_opt INTO TABLE lt_sel_opt.
lo_srv_mgr_tor->query(
  EXPORTING iv_query_key            = /scmtms/if_tor_c=>sc_query-item_tr-qdb_query_by_attributes
            it_selection_parameters = lt_sel_opt
  IMPORTING et_key                  = DATA(lt_k_fu_item_dlv) ).
```

Gleich danach ruft der Code `retrieve` für `sc_node-item_tr` mit diesen Schlüsseln auf.

```diagram
Selektionsparameter : attribute_name, sign, option, low
> query( iv_query_key, it_selection_parameters )
et_key : Schlüssel der Treffer
> retrieve( iv_node_key, it_key )
et_data : Daten
```

# Im System

In U20 (Mandant 510):

- `/SCMTMS/IF_TOR_C`, Abschnitt `SC_QUERY`: Queries je Knoten; Abschnitt `SC_QUERY_ATTRIBUTE`: ihre Attribute.
- Tabelle `/BOBF/OBM_QUERY` mit `NAME` = `/SCMTMS/TOR`: Spalten `QUERY_NAME`, `QUERY_CLASS`, `DATA_TYPE`.
- `/SCMTMS/CL_TOR_HELPER_ROOT`, Methode `get_comn_fu_root_from_base_doc`.

# Quiz

:::quiz
Frage: Was liefert `query` standardmäßig zurück?
- [ ] die vollständigen Knotendaten
- [x] die Schlüssel der Treffer in `et_key`
- [ ] nur die Anzahl der Treffer
Erklärung: `iv_fill_data` ist per Default `abap_false`.
:::

:::quiz
Frage: Welches Feld hat `/BOBF/S_FRW_QUERY_SELPARAM` zusätzlich zu einer normalen Range-Zeile?
- [x] `attribute_name`
- [ ] `query_key`
- [ ] `node_key`
:::

:::quiz
Frage: Woher nimmt man den Wert für `iv_query_key`?
- [ ] aus der Tabelle `/SCMTMS/D_TORROT`
- [x] aus `sc_query` im Konstanteninterface, z. B. `/scmtms/if_tor_c=>sc_query-root-root_elements`
- [ ] aus `sc_alternative_key`
:::

# Quellen

- SAP, Enhancement Guide TM 9.x (2017), Kapitel 3.2.2.
- U20 Mandant 510, gesehen am 03.12.2026: `/BOBF/IF_TRA_SERVICE_MANAGER` (Methode `query`), Strukturen `/BOBF/S_FRW_QUERY_SELPARAM`, `/BOBF/S_FRW_QUERY_OPTIONS`, `/BOBF/S_FRW_QUERY_INFO`, `/BOBF/IF_CONF_C` (Sign-/Option-Konstanten), `/SCMTMS/IF_TOR_C` (`SC_QUERY`), `/SCMTMS/IF_TRQ_C` (`SC_QUERY`), Tabelle `/BOBF/OBM_QUERY`, `/SCMTMS/CL_TOR_HELPER_ROOT=>get_comn_fu_root_from_base_doc`.

## Karte
Frage: Was liefert die Service-Manager-Methode `query`?
Antwort: Die Schlüssel der gefundenen Knoteninstanzen in `et_key`; Daten in `et_data` nur mit `iv_fill_data = abap_true`.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, Methode `query`

## Karte
Frage: Welchen Default hat `iv_fill_data` bei `query`?
Antwort: `abap_false`
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, Methode `query`

## Karte
Frage: Welche 5 Felder hat `/BOBF/S_FRW_QUERY_SELPARAM`?
Antwort:
- `attribute_name`
- `sign`
- `option`
- `low`
- `high`
Quelle: U20 Mandant 510, Struktur `/BOBF/S_FRW_QUERY_SELPARAM`

## Karte
Frage: Wie spricht man im Code den Schlüssel einer TOR-Query an?
Antwort: `/scmtms/if_tor_c=>sc_query-<knoten>-<query>`, z. B. `/scmtms/if_tor_c=>sc_query-root-root_elements`
Quelle: U20 Mandant 510, Interface `/SCMTMS/IF_TOR_C`

## Karte
Frage: Wo stehen die Attributnamen für die Selektionsparameter einer TOR-Query?
Antwort: In `/scmtms/if_tor_c=>sc_query_attribute-<knoten>-<query>-<attribut>`.
Quelle: U20 Mandant 510, Interface `/SCMTMS/IF_TOR_C`

## Karte
Frage: Gibt es am `ROOT` von `/SCMTMS/TOR` eine Query `QUERY_BY_ATTRIBUTES` wie im EG-Beispiel?
Antwort: Nein. Das EG-Beispiel nutzt das BO TRQ. Am TOR-`ROOT` gibt es u. a. `ROOT_ELEMENTS`, `QDB_TORID`, `PLANNING_ATTRIBUTES`.
Quelle: U20 Mandant 510, `/SCMTMS/IF_TOR_C` und `/SCMTMS/IF_TRQ_C`, Abschnitt `SC_QUERY`

## Karte
Frage: Welche Konstanten aus `/BOBF/IF_CONF_C` nimmt man für `sign` = `I` und `option` = `EQ`?
Antwort:
- `sc_sign_option_including` (`I`)
- `sc_sign_equal` (`EQ`)
Quelle: U20 Mandant 510, Interface `/BOBF/IF_CONF_C`

## Karte
Frage: Welche 2 Felder hat `es_query_info` (Typ `/BOBF/S_FRW_QUERY_INFO`)?
Antwort:
- `count`
- `query_handle`
Quelle: U20 Mandant 510, Struktur `/BOBF/S_FRW_QUERY_INFO`

## Karte
Frage: Mit welchem Parameter begrenzt man die Trefferzahl einer Query?
Antwort: `is_query_options-maximum_rows` (Struktur `/BOBF/S_FRW_QUERY_OPTIONS`).
Erklärung: Die Struktur hat außerdem `sorting_options` und `paging_options`.
Quelle: U20 Mandant 510, Struktur `/BOBF/S_FRW_QUERY_OPTIONS`

## Karte
Frage: In welcher Tabelle sieht man, welche Klasse eine BOPF-Query umsetzt?
Antwort: `/BOBF/OBM_QUERY`, Spalte `QUERY_CLASS`.
Erklärung: Beispiel: TOR-Query `QDB_TORID` -> `/SCMTMS/CL_TOR_Q_QDB_TORID`.
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_QUERY`

## Karte
Frage: Was fehlt nach dieser Query, um die Daten der gefundenen Positionen zu bekommen?
```abap
lo_srv_mgr->query(
  EXPORTING iv_query_key            = /scmtms/if_tor_c=>sc_query-item_tr-qdb_query_by_attributes
            it_selection_parameters = lt_sel_opt
  IMPORTING et_key                  = lt_key ).
...
```
Antwort: Ein `retrieve` mit `iv_node_key = /scmtms/if_tor_c=>sc_node-item_tr` und `it_key = lt_key`.
Quelle: U20 Mandant 510, `/SCMTMS/CL_TOR_HELPER_ROOT=>get_comn_fu_root_from_base_doc`
