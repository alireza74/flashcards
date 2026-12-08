---
bereich: SAP TM > Technik
lektion: T018 Alternative Schlüssel und convert_altern_key
nummer: T018
stufe: 1
quellen: Enhancement Guide TM 9.x Kap. 3.2.9; U20 Mandant 510 (/BOBF/IF_TRA_SERVICE_MANAGER, /BOBF/OBM_ALTKEY, /SCMTMS/IF_TOR_C, /SCMTMS/CL_TOR_HELPER_ROOT, /SCMTMS/D_TORROT)
---

# Lernziel

Nach dieser Lektion kannst du aus einer Belegnummer (z. B. `TOR_ID`) den technischen BOPF-Schlüssel machen und weißt, worauf du bei `et_key` und `et_result` achten musst.

# Technischer und alternativer Schlüssel

Jede Knoteninstanz hat einen **technischen Schlüssel** (eine GUID, beim TOR-`ROOT` das Feld `DB_KEY`). Menschen kennen aber die Belegnummer. Ein **alternativer Schlüssel** (Alternative Key) ist ein weiteres Feld, über das man Instanzen findet, z. B. `TOR_ID`.

`convert_altern_key` wandelt Werte eines alternativen Schlüssels in die Werte eines anderen um - meistens in den technischen Schlüssel.

# Die Signatur in U20

| Parameter | Default | Bedeutung |
|---|---|---|
| `iv_node_key` | - | Knoten |
| `iv_altkey_key` | technischer Schlüssel | Quell-Schlüssel, z. B. `sc_alternative_key-root-tor_id` |
| `iv_target_altkey_key` | technischer Schlüssel | Ziel-Schlüssel |
| `it_key` | - | Quellwerte, `INDEX TABLE` |
| `iv_check_existence` | `abap_false` | Existenz prüfen? |
| `et_key` | - | Zielwerte, an derselben Position wie in `it_key` |
| `et_result` | - | Index in `it_key` -> Schlüssel (`/BOBF/T_FRW_KEYINDEX`) |

Der Default für beide Schlüssel ist `/bobf/if_frw_c=>sc_alternative_key_key`, also der technische Schlüssel. Darum reicht `iv_altkey_key`, wenn man zum technischen Schlüssel will.

# Welcher Tabellentyp für `it_key`?

`it_key` hat den Tabellentyp, der beim alternativen Schlüssel gepflegt ist. Das steht in der Tabelle `/BOBF/OBM_ALTKEY`:

| Alt. Schlüssel (TOR `ROOT`) | `DATA_TABLE_TYPE` | `NOT_UNIQUE` |
|---|---|---|
| `TOR_ID` | `/SCMTMS/T_TOR_ID` | `I` = eindeutig, wenn nicht initial |
| `LABELTXT` | `/SCMTMS/T_TOR_LABEL` | `N` = nicht eindeutig |

Am TOR-`ROOT` gibt es in U20 noch weitere, z. B. `BASE_DOCUMENT`, `CM_ID` und mehrere `..._ADDRESS_ID`.

:::pitfall
Ist der Quell- oder Ziel-Schlüssel **nicht eindeutig**, darf man `et_key` laut Doku **nicht** verwenden. Dann `et_result` nehmen: Es ordnet jedem Index in `it_key` die passenden Schlüssel zu. Beispiel: `LABELTXT` ist in U20 nicht eindeutig.
:::

# Führende Nullen

In `/SCMTMS/D_TORROT` steht die `TOR_ID` mit führenden Nullen: Der Frachtauftrag `6100001693` hat dort `TOR_ID` = `00000000006100001693`. SAP wandelt die Nummer deshalb vorher um.

# Beispiel aus dem TM-Standard

`/SCMTMS/CL_TOR_HELPER_ROOT`, Methode `get_key_from_torid` (gekürzt):

```abap
CALL FUNCTION 'CONVERSION_EXIT_ALPHA_INPUT'
  EXPORTING input  = lv_torid
  IMPORTING output = lv_torid.
INSERT lv_torid INTO TABLE lt_torid_uc.        " TYPE /scmtms/t_tor_id
lo_srvmgr->convert_altern_key(
  EXPORTING iv_node_key   = /scmtms/if_tor_c=>sc_node-root
            iv_altkey_key = /scmtms/if_tor_c=>sc_alternative_key-root-tor_id
            it_key        = lt_torid_uc
  IMPORTING et_key        = lt_key
            et_result     = lt_result ).
```

Danach geht SAP über `lt_result` und holt mit `ls_result-index` die passende `TOR_ID` aus der Eingabe.

```diagram
6100001693 : Eingabe
> CONVERSION_EXIT_ALPHA_INPUT
00000000006100001693 : Format in der Datenbank
> convert_altern_key( sc_alternative_key-root-tor_id )
DB_KEY des ROOT : 005056AB7BFC1EDCBDC59093243439DF
```

# Im System

In U20 (Mandant 510):

- `SE16`: `/SCMTMS/D_TORROT` mit `TOR_ID` = `00000000006100001693`: `DB_KEY` = `005056AB7BFC1EDCBDC59093243439DF`.
- Tabelle `/BOBF/OBM_ALTKEY` mit `NAME` = `/SCMTMS/TOR`: Spalten `ALTKEY_NAME`, `DATA_TABLE_TYPE`, `NOT_UNIQUE`.
- `/SCMTMS/IF_TOR_C`, Abschnitt `SC_ALTERNATIVE_KEY`.
- `/SCMTMS/CL_TOR_HELPER_ROOT`, Methode `get_key_from_torid`.

# Quiz

:::quiz
Frage: Welchen Tabellentyp hat `it_key`, wenn man `TOR_ID` umwandelt?
- [ ] `/BOBF/T_FRW_KEY`
- [x] `/SCMTMS/T_TOR_ID`
- [ ] `/SCMTMS/T_TOR_ROOT_K`
:::

:::quiz
Frage: Wann darf man `et_key` laut Doku **nicht** verwenden?
- [ ] wenn `iv_check_existence` leer ist
- [x] wenn Quell- oder Ziel-Schlüssel nicht eindeutig ist
- [ ] wenn mehr als eine Zeile in `it_key` steht
:::

:::quiz
Frage: Warum ruft `get_key_from_torid` vorher `CONVERSION_EXIT_ALPHA_INPUT` auf?
- [x] Weil die `TOR_ID` in der Datenbank mit führenden Nullen steht.
- [ ] Weil `convert_altern_key` nur Kleinbuchstaben annimmt.
- [ ] Um die Nummer zu prüfen.
:::

# Quellen

- SAP, Enhancement Guide TM 9.x (2017), Kapitel 3.2.9.
- U20 Mandant 510, gesehen am 03.12.2026: `/BOBF/IF_TRA_SERVICE_MANAGER` (Methode `convert_altern_key` mit Doku), Tabelle `/BOBF/OBM_ALTKEY` (`TOR_ID`, `LABELTXT`), Domäne `/BOBF/OBM_ALTKEY_NOT_UNIQUE` (`DD07T`), Struktur `/BOBF/S_FRW_KEYINDEX`, `/SCMTMS/IF_TOR_C` (`SC_ALTERNATIVE_KEY`), `/SCMTMS/CL_TOR_HELPER_ROOT=>get_key_from_torid`, Tabelle `/SCMTMS/D_TORROT` (Frachtauftrag `6100001693`).

## Karte
Frage: Mit welcher Service-Manager-Methode macht man aus einer `TOR_ID` den technischen Schlüssel?
Antwort: `convert_altern_key`
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: Wie wandelt man eine Tabelle von TOR-Nummern in ROOT-Schlüssel um?
Antwort:
```abap
lo_srv_mgr->convert_altern_key(
  EXPORTING iv_node_key   = /scmtms/if_tor_c=>sc_node-root
            iv_altkey_key = /scmtms/if_tor_c=>sc_alternative_key-root-tor_id
            it_key        = lt_tor_id
  IMPORTING et_key        = lt_root_key ).
```
Erklärung: `lt_tor_id` hat den Typ `/SCMTMS/T_TOR_ID`.
Quelle: U20 Mandant 510, `/SCMTMS/CL_TOR_HELPER_ROOT=>get_key_from_torid`

## Karte
Frage: Welchen Default haben `iv_altkey_key` und `iv_target_altkey_key`?
Antwort: Beide `/bobf/if_frw_c=>sc_alternative_key_key`, also den technischen Schlüssel.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, Methode `convert_altern_key`

## Karte
Frage: Welchen Tabellentyp hat `it_key` bei `convert_altern_key`?
Antwort: Den Tabellentyp, der am Quell-Schlüssel gepflegt ist (Tabelle `/BOBF/OBM_ALTKEY`, Spalte `DATA_TABLE_TYPE`); für `TOR_ID` `/SCMTMS/T_TOR_ID`.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, `/BOBF/OBM_ALTKEY`

## Karte
Frage: Was liefern `et_key` und `et_result` bei `convert_altern_key`?
Antwort:
- `et_key`: Zielwerte an derselben Position wie die Quellwerte in `it_key`
- `et_result`: Index in `it_key` -> Schlüssel (`/BOBF/T_FRW_KEYINDEX`)
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, Methode `convert_altern_key`

## Karte
Frage: Wann darf man `et_key` von `convert_altern_key` nicht verwenden?
Antwort: Wenn der Quell- oder der Ziel-Schlüssel nicht eindeutig ist. Dann `et_result` nehmen.
Quelle: U20 Mandant 510, Doku in `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: Wie eindeutig sind die alternativen Schlüssel `TOR_ID` und `LABELTXT` am TOR-`ROOT`?
Antwort:
- `TOR_ID`: eindeutig, wenn nicht initial (`I`)
- `LABELTXT`: nicht eindeutig (`N`)
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_ALTKEY`, Feld `NOT_UNIQUE`

## Karte
Frage: Wie steht die Nummer des Frachtauftrags `6100001693` in `/SCMTMS/D_TORROT`?
Antwort: `00000000006100001693` - mit führenden Nullen.
Erklärung: Darum ruft `get_key_from_torid` vor `convert_altern_key` den Baustein `CONVERSION_EXIT_ALPHA_INPUT` auf.
Quelle: U20 Mandant 510, Tabelle `/SCMTMS/D_TORROT`; `/SCMTMS/CL_TOR_HELPER_ROOT`

## Karte
Frage: In welcher Tabelle sind die alternativen Schlüssel eines BOPF-Knotens beschrieben?
Antwort: `/BOBF/OBM_ALTKEY` (u. a. `ALTKEY_NAME`, `DATA_TYPE`, `DATA_TABLE_TYPE`, `NOT_UNIQUE`).
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_ALTKEY`

## Karte
Frage: Was bewirkt `iv_check_existence = abap_false` (Default) bei `convert_altern_key`?
Antwort: Sind Quell- und Ziel-Schlüssel gleich, darf BOPF eine schnelle Abkürzung nehmen; das Ergebnis kann dann Schlüssel nicht existierender Instanzen enthalten.
Quelle: U20 Mandant 510, Doku in `/BOBF/IF_TRA_SERVICE_MANAGER`
