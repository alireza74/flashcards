---
bereich: SAP TM > Technik
lektion: T016 Retrieve: Knotendaten zu Schlüsseln lesen
nummer: T016
stufe: 1
quellen: Enhancement Guide TM 9.x Kap. 3.2.3; U20 Mandant 510 (/BOBF/IF_TRA_SERVICE_MANAGER, /BOBF/IF_CONF_C, /SCMTMS/CL_TOR_HELPER_ROOT)
---

# Lernziel

Nach dieser Lektion kannst du mit `retrieve` die Daten von Knoteninstanzen lesen, deren Schlüssel du schon hast, und weißt, was `et_failed_key`, `iv_fill_data` und `iv_edit_mode` bewirken.

# Was macht `retrieve`?

`retrieve` liest zu einer Liste von Schlüsseln (`it_key`) die Daten **eines** Knotens (`iv_node_key`). Die Schlüssel kommen meist aus einer Query (T015), aus `convert_altern_key` (T018) oder aus einer Assoziation (T017).

# Die Signatur in U20

| Parameter | Default | Bedeutung |
|---|---|---|
| `iv_node_key` | - | Knoten, z. B. `/scmtms/if_tor_c=>sc_node-root` |
| `it_key` | - | Schlüssel (`/BOBF/T_FRW_KEY`) |
| `iv_edit_mode` | `sc_edit_read_only` | ob zusätzlich gesperrt wird |
| `iv_fill_data` | `abap_true` | Daten lesen oder nur Existenz prüfen |
| `it_requested_attributes` | leer | nur bestimmte Felder anfordern |
| `iv_before_image` | `abap_false` | Datenstand (Bild), auf dem gelesen wird |
| `iv_invalidate_cache` | `abap_false` | Puffer ignorieren, neu von der DB lesen |
| `et_data` | - | Daten, Tabellentyp des Knotens |
| `et_failed_key` | - | Schlüssel aus `it_key` ohne Instanz |
| `eo_message`, `eo_change` | - | Meldungen, Änderungen |

`et_data` ist als `INDEX TABLE` deklariert. Man übergibt den Tabellentyp des Knotens, für den TOR-`ROOT` also `/SCMTMS/T_TOR_ROOT_K`.

# Codebeispiel

```abap
DATA lt_root TYPE /scmtms/t_tor_root_k.
lo_srv_mgr->retrieve(
  EXPORTING iv_node_key   = /scmtms/if_tor_c=>sc_node-root
            it_key        = lt_root_key
  IMPORTING et_data       = lt_root
            et_failed_key = lt_failed_key ).
```

# Die drei Sperrmodi

Laut Doku im Interface kann man mit `iv_edit_mode` drei Modi wählen. Die Konstanten stehen in `/BOBF/IF_CONF_C`:

| Konstante | Wert | Bedeutung |
|---|---|---|
| `sc_edit_read_only` | `0` | Default, keine Sperre |
| `sc_edit_optimistic` | `1` | optimistische Sperre versuchen |
| `sc_edit_exclusive` | `2` | exklusiv sperren |

:::pitfall
Klappt die gewünschte Sperre nicht, liefert `retrieve` die Daten **trotzdem**. Die Schlüssel stehen dann **nicht** in `et_failed_key`. Stattdessen kommen Meldungen mit dem Symptom `FOREIGN_LOCK` in `eo_message`. Wer sperren will, muss also die Meldungen prüfen.
:::

# Nur Existenz prüfen

Mit `iv_fill_data = abap_false` liest `retrieve` keine Daten, sondern prüft nur, ob die Instanzen existieren. Nicht vorhandene Schlüssel stehen in `et_failed_key`.

# Beispiel aus dem TM-Standard

In `/SCMTMS/CL_TOR_HELPER_ROOT`, Methode `get_comn_fu_root_from_base_doc`, folgt das `retrieve` direkt auf eine Query:

```abap
lo_srv_mgr_tor->retrieve(
  EXPORTING iv_node_key = /scmtms/if_tor_c=>sc_node-item_tr
            it_key      = lt_k_fu_item_dlv
  IMPORTING et_data     = lt_d_fu_item_dlv ).
```

Der EG zeigt dasselbe für den `ROOT` des BOs TRQ, dort mit `iv_edit_mode = /bobf/if_conf_c=>sc_edit_read_only`.

```diagram
it_key : Schlüssel
> retrieve( iv_node_key = sc_node-root )
et_data : vorhandene Instanzen | et_failed_key : Schlüssel ohne Instanz
```

# Im System

In U20 (Mandant 510):

- `/BOBF/IF_TRA_SERVICE_MANAGER`, Methode `retrieve`: Doku zu jedem Parameter.
- `/BOBF/IF_CONF_C`: Konstanten `SC_EDIT_*`.
- `SE16`: `/SCMTMS/D_TORROT` mit `TOR_ID` = `00000000006100001693` - das Feld `DB_KEY` ist der Schlüssel, den man in `it_key` übergibt.

# Quiz

:::quiz
Frage: Was steht in `et_failed_key` nach `retrieve`?
- [ ] Schlüssel, die nicht gesperrt werden konnten
- [x] Schlüssel aus `it_key`, zu denen keine Instanz existiert
- [ ] Schlüssel mit Fehlermeldungen aus Validierungen
:::

:::quiz
Frage: Was passiert, wenn `retrieve` mit `sc_edit_exclusive` die Sperre nicht bekommt?
- [ ] Es kommen keine Daten zurück.
- [ ] Der Schlüssel landet in `et_failed_key`.
- [x] Die Daten kommen trotzdem; in `eo_message` steht eine Meldung mit Symptom `FOREIGN_LOCK`.
:::

:::quiz
Frage: Welchen Default hat `iv_fill_data` bei `retrieve`?
- [x] `abap_true`
- [ ] `abap_false`
:::

# Quellen

- SAP, Enhancement Guide TM 9.x (2017), Kapitel 3.2.3.
- U20 Mandant 510, gesehen am 03.12.2026: `/BOBF/IF_TRA_SERVICE_MANAGER` (Methode `retrieve` mit Doku), `/BOBF/IF_CONF_C` (`SC_EDIT_*`), Tabellentyp `/SCMTMS/T_TOR_ROOT_K`, `/SCMTMS/CL_TOR_HELPER_ROOT=>get_comn_fu_root_from_base_doc`.

## Karte
Frage: Was macht die Service-Manager-Methode `retrieve`?
Antwort: Sie liest zu gegebenen Schlüsseln (`it_key`) die Daten eines Knotens (`iv_node_key`) und gibt sie in `et_data` zurück.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, Methode `retrieve`

## Karte
Frage: Was enthält `et_failed_key` bei `retrieve`?
Antwort: Die Schlüssel aus `it_key`, zu denen keine Instanz existiert.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, Methode `retrieve`

## Karte
Frage: Welchen Typ gibt man für `et_data` beim `retrieve` des TOR-`ROOT` an?
Antwort: `/SCMTMS/T_TOR_ROOT_K`
Erklärung: `et_data` ist als `INDEX TABLE` deklariert; man übergibt den Tabellentyp des gelesenen Knotens.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER` und Tabellentyp `/SCMTMS/T_TOR_ROOT_K`

## Karte
Frage: Was bewirkt `iv_fill_data = abap_false` bei `retrieve`?
Antwort: Es werden keine Daten gelesen, nur die Existenz geprüft.
Erklärung: Default ist `abap_true`.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, Methode `retrieve`

## Karte
Frage: Welche 3 Werte für `iv_edit_mode` nennt die Doku von `retrieve`?
Antwort:
- `/bobf/if_conf_c=>sc_edit_read_only` (`0`, Default)
- `/bobf/if_conf_c=>sc_edit_optimistic` (`1`)
- `/bobf/if_conf_c=>sc_edit_exclusive` (`2`)
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER` und `/BOBF/IF_CONF_C`

## Karte
Frage: Woran erkennt man nach `retrieve`, dass eine angeforderte Sperre nicht geklappt hat?
Antwort: An Meldungen mit dem Symptom `FOREIGN_LOCK` in `eo_message`.
Erklärung: Die Daten kommen trotzdem zurück, und der Schlüssel steht nicht in `et_failed_key`.
Quelle: U20 Mandant 510, Doku zu `retrieve` in `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: Mit welchem Parameter liest `retrieve` an Puffer vorbei frisch von der Datenbank?
Antwort: `iv_invalidate_cache = abap_true`
Erklärung: Gilt laut Doku nur für persistente Knoten.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, Methode `retrieve`

## Karte
Frage: Mit welchem Parameter fordert man bei `retrieve` nur bestimmte Felder an?
Antwort: `it_requested_attributes`
Erklärung: Diese Felder sind sicher gefüllt; andere können zusätzlich gefüllt sein.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, Methode `retrieve`

## Karte
Frage: Wie liest man die Daten des TOR-`ROOT` zu den Schlüsseln in `lt_root_key`?
Antwort:
```abap
lo_srv_mgr->retrieve(
  EXPORTING iv_node_key = /scmtms/if_tor_c=>sc_node-root
            it_key      = lt_root_key
  IMPORTING et_data     = lt_root ).
```
Erklärung: `lt_root` hat den Typ `/SCMTMS/T_TOR_ROOT_K`.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, `/SCMTMS/IF_TOR_C`
