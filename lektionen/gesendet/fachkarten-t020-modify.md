---
bereich: SAP TM > Technik
lektion: T020 Modify: BOPF-Daten anlegen, ändern und löschen
nummer: T020
stufe: 1
quellen: EG 3.2.11; U20 Mandant 510 (/BOBF/IF_TRA_SERVICE_MANAGER, /BOBF/S_FRW_MODIFICATION, /BOBF/IF_FRW_C, /SCMTMS/IF_TOR_C, /SCMTMS/CL_MOD_HELPER, Report /SCMTMS/REP_FU_INCONST_DOCR_SA)
---

# Lernziel

Nach dieser Lektion kannst du mit der Service-Manager-Methode `modify` Knoteninstanzen anlegen, ändern und löschen und weißt, welche Felder eine Modifikationszeile braucht.

# Eine Methode für alles

Zum Schreiben gibt es im Service Manager (`/BOBF/IF_TRA_SERVICE_MANAGER`) genau eine Methode: **`modify`**. Sie ist massenfähig: Eine Tabelle enthält beliebig viele Änderungen, jede Zeile ist ein Anlegen, Ändern oder Löschen einer Knoteninstanz.

```abap
METHODS modify
  IMPORTING it_modification TYPE /bobf/t_frw_modification
  EXPORTING eo_change       TYPE REF TO /bobf/if_tra_change
            eo_message      TYPE REF TO /bobf/if_frw_message
  RAISING   /bobf/cx_frw_contrct_violation.
```

:::important
`modify` ändert nur den **Puffer** der laufenden Transaktion. In die Datenbank kommt erst etwas mit `save` des Transaction Managers (Lektion T021).
:::

# Die Modifikationszeile

Struktur `/BOBF/S_FRW_MODIFICATION` (U20):

| Feld | Bedeutung |
|---|---|
| `node` | Knoten, z. B. `/scmtms/if_tor_c=>sc_node-root` |
| `change_mode` | Anlegen, Ändern oder Löschen |
| `key` | Schlüssel der Instanz |
| `data` | Referenz auf die Daten (Kombi-Struktur des Knotens, z. B. `/SCMTMS/S_TOR_ROOT_K`) |
| `changed_fields` | Namen der geänderten Attribute (Typ `/BOBF/T_FRW_NAME`) |
| `association`, `source_node`, `source_key` | Beim Anlegen eines Unterknotens: über welche Assoziation, von welchem Elternknoten |
| `root_key` | Schlüssel der Wurzelinstanz |
| `node_cat` | Knotenkategorie |

# Die drei Änderungsarten

Konstanten in `/BOBF/IF_FRW_C` (es gibt dort noch weitere, interne Werte):

| Konstante | Wert | Bedeutung |
|---|---|---|
| `sc_modify_create` | `C` | anlegen |
| `sc_modify_update` | `U` | ändern |
| `sc_modify_delete` | `D` | löschen |

```diagram
Modifikationstabelle : eine Zeile je Instanz
> modify
Puffer : C / U / D angewendet
> save (T021)
Datenbank
```

# Beispiel: Feld am ROOT ändern

```abap
DATA(lr_root) = NEW /scmtms/s_tor_root_k( ).
lr_root->key      = lv_root_key.
lr_root->labeltxt = 'New label'.

DATA(lt_mod) = VALUE /bobf/t_frw_modification(
  ( node           = /scmtms/if_tor_c=>sc_node-root
    change_mode    = /bobf/if_frw_c=>sc_modify_update
    key            = lr_root->key
    data           = lr_root
    changed_fields = VALUE #( ( /scmtms/if_tor_c=>sc_node_attribute-root-labeltxt ) ) ) ).

lo_srv_mgr->modify( EXPORTING it_modification = lt_mod
                    IMPORTING eo_message      = DATA(lo_message) ).
```

Bei `update` nennt `changed_fields` die Attribute, die übernommen werden sollen. Die Namen kommen aus `sc_node_attribute` des Konstanten-Interfaces.

# Anlegen und Löschen

- **Anlegen:** `change_mode` = `sc_modify_create`, neuer Schlüssel aus `/bobf/cl_frw_factory=>get_new_key( )` (oder `get_new_key( )` des Service Managers). Für einen Unterknoten zusätzlich `association`, `source_node` und `source_key` (Schlüssel des Elternknotens).
- **Löschen:** `change_mode` = `sc_modify_delete`, `node` und `key` genügen. Laut Doku in U20 werden alle abhängigen Kindinstanzen automatisch mit gelöscht. Wer den `ROOT` löscht, löscht also die ganze BO-Instanz.

# Beispiel aus dem TM-Standard

Der Report `/SCMTMS/REP_FU_INCONST_DOCR_SA` legt Unterknoten am TOR an. Die Zeilen baut er mit dem Helfer `/SCMTMS/CL_MOD_HELPER=>mod_create_multi`, danach ruft er `modify`:

```abap
/scmtms/cl_mod_helper=>mod_create_multi(
  EXPORTING iv_node        = /scmtms/if_tor_c=>sc_node-error_handling
            it_data        = lt_error_handling
            iv_association = /scmtms/if_tor_c=>sc_association-root-error_handling
            iv_source_node = /scmtms/if_tor_c=>sc_node-root
  CHANGING  ct_mod         = lt_mod ).
lo_srvmgr_tor->modify( EXPORTING it_modification = lt_mod ).
```

`mod_create_single` (wird intern aufgerufen) setzt `change_mode` = `C`, holt einen neuen Schlüssel, falls `KEY` leer ist, nimmt `source_key` aus `PARENT_KEY` und `root_key` aus `ROOT_KEY` der Daten.

:::pitfall
Beim Lernen in U20 oder in der BOBT nie sichern. `modify` allein ändert nur den Puffer; erst `save` macht die Änderung echt. Im Zweifel `cleanup` (T021).
:::

# Im System

In U20 (Mandant 510), nur lesen:

- `SE24`: `/BOBF/IF_TRA_SERVICE_MANAGER`, Methode `modify` mit Doku.
- `SE11`: Struktur `/BOBF/S_FRW_MODIFICATION`.
- `SE24`: `/BOBF/IF_FRW_C`, Konstanten `SC_MODIFY_*`.
- `SE38`: Report `/SCMTMS/REP_FU_INCONST_DOCR_SA` ansehen (nicht ausführen), Aufruf `modify` suchen.

# Quiz

:::quiz
Frage: Was macht `modify` des Service Managers mit den Daten?
- [ ] schreibt sie sofort in die Datenbank
- [x] ändert sie im Puffer der laufenden Transaktion
- [ ] legt einen Änderungsauftrag an
Erklärung: In die Datenbank kommt erst etwas mit `save` des Transaction Managers.
:::

:::quiz
Frage: Welchen Wert hat `/bobf/if_frw_c=>sc_modify_update`?
- [ ] `C`
- [x] `U`
- [ ] `M`
:::

:::quiz
Frage: Welche Felder braucht eine Zeile zusätzlich, wenn man eine **Unterknoten**-Instanz anlegt?
- [ ] `changed_fields`
- [x] `association`, `source_node`, `source_key`
- [ ] `node_cat`
:::

# Quellen

- SAP TM 9.x Enhancement Guide (2017), Kapitel 3.2.11 Modify.
- U20 Mandant 510, gesehen am 03.12.2026: Interface `/BOBF/IF_TRA_SERVICE_MANAGER` (Methode `modify`, Doku), Struktur `/BOBF/S_FRW_MODIFICATION`, Interface `/BOBF/IF_FRW_C`, Struktur `/SCMTMS/S_TOR_ROOT_K`, Konstanten `/SCMTMS/IF_TOR_C`, Klasse `/BOBF/CL_FRW_FACTORY` (`get_new_key`), Klasse `/SCMTMS/CL_MOD_HELPER`, Report `/SCMTMS/REP_FU_INCONST_DOCR_SA`.

## Karte
Frage: Mit welcher Service-Manager-Methode legt man BOPF-Instanzen an, ändert oder löscht sie?
Antwort: `modify`
Erklärung: Eine Methode für alle drei Fälle; massenfähig über die Modifikationstabelle.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, `modify`

## Karte
Frage: Welchen Typ hat der Parameter `it_modification` von `modify`, und welche Ausgaben hat die Methode?
Antwort: `/BOBF/T_FRW_MODIFICATION`; Ausgaben `eo_change` und `eo_message`.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, `modify`

## Karte
Frage: Schreibt `modify` in die Datenbank?
Antwort: Nein. `modify` ändert nur den Puffer; erst `save` des Transaction Managers schreibt.
Quelle: EG 3.2.11; U20 Mandant 510, `/BOBF/IF_TRA_TRANSACTION_MGR`

## Karte
Frage: Welche 3 `change_mode`-Konstanten aus `/BOBF/IF_FRW_C` braucht man für Anlegen, Ändern, Löschen?
Antwort:
- `sc_modify_create` = `C`
- `sc_modify_update` = `U`
- `sc_modify_delete` = `D`
Quelle: U20 Mandant 510, Interface `/BOBF/IF_FRW_C`

## Karte
Frage: Was steht im Feld `data` einer Zeile von `/BOBF/S_FRW_MODIFICATION`?
Antwort: Eine Referenz auf die Knotendaten (Kombi-Struktur des Knotens, z. B. `/SCMTMS/S_TOR_ROOT_K`).
Quelle: U20 Mandant 510, Struktur `/BOBF/S_FRW_MODIFICATION`

## Karte
Frage: Wozu dient `changed_fields` in einer Update-Zeile?
Antwort: Es nennt die Attribute, die geändert werden sollen (Typ `/BOBF/T_FRW_NAME`).
Erklärung: Die Namen kommen aus `sc_node_attribute`, z. B. `/scmtms/if_tor_c=>sc_node_attribute-root-labeltxt`.
Quelle: EG 3.2.11; U20 Mandant 510, `/BOBF/S_FRW_MODIFICATION`, `/SCMTMS/IF_TOR_C`

## Karte
Frage: Was fehlt in dieser Update-Zeile, damit `LABELTXT` übernommen wird?
```abap
( node        = /scmtms/if_tor_c=>sc_node-root
  change_mode = /bobf/if_frw_c=>sc_modify_update
  key         = lr_root->key
  data        = lr_root
  ... )
```
Antwort: `changed_fields = VALUE #( ( /scmtms/if_tor_c=>sc_node_attribute-root-labeltxt ) )`
Quelle: EG 3.2.11; U20 Mandant 510, `/SCMTMS/IF_TOR_C`

## Karte
Frage: Welche Felder braucht eine Modifikationszeile zusätzlich, um eine Unterknoten-Instanz anzulegen?
Antwort: `association`, `source_node` und `source_key` (Schlüssel des Elternknotens).
Quelle: U20 Mandant 510, `/SCMTMS/CL_MOD_HELPER=>mod_create_single`

## Karte
Frage: Woher bekommt man beim Anlegen einen neuen Instanzschlüssel?
Antwort: `/bobf/cl_frw_factory=>get_new_key( )` oder `get_new_key( )` des Service Managers.
Quelle: U20 Mandant 510, `/BOBF/CL_FRW_FACTORY`, `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: Was passiert mit den Kindinstanzen, wenn man per `modify` eine Knoteninstanz löscht?
Antwort: Sie werden automatisch mit gelöscht. Löscht man den `ROOT`, ist die ganze BO-Instanz weg.
Quelle: U20 Mandant 510, Doku zu `modify` in `/BOBF/IF_TRA_SERVICE_MANAGER`; EG 3.2.11

## Karte
Frage: Welche TM-Hilfsklasse baut Modifikationszeilen, z. B. mit `mod_create_multi` oder `mod_update_single`?
Antwort: `/SCMTMS/CL_MOD_HELPER`
Quelle: U20 Mandant 510, Klasse `/SCMTMS/CL_MOD_HELPER`, Report `/SCMTMS/REP_FU_INCONST_DOCR_SA`
