---
bereich: SAP TM > Technik
lektion: T019 Retrieve Property: Eigenschaften zur Laufzeit lesen
nummer: T019
stufe: 1
quellen: EG 3.2.10; U20 Mandant 510 (/BOBF/IF_TRA_SERVICE_MANAGER, /BOBF/IF_FRW_PROPERTY, /BOBF/S_FRW_PROPERTY_K, /BOBF/IF_CONF_C, /SCMTMS/IF_TRQ_C)
---

# Lernziel

Nach dieser Lektion kannst du mit der Service-Manager-Methode `retrieve_property` lesen, welche Eigenschaften (Properties) Knoten, Attribute, Assoziationen, Actions und Queries einer BO-Instanz zur Laufzeit haben, und das Ergebnis auswerten.

# Wozu Properties?

Properties sagen zur Laufzeit, ob etwas an einer Instanz erlaubt ist: ob ein Attribut schreibgeschützt oder Pflicht ist, ob eine Action ausführbar ist, ob angelegt, geändert oder gelöscht werden darf. Der Enhancement Guide zeigt in Kapitel 3.2.10, wie man die Attribut-Properties eines TRQ-ROOT liest. Wie Properties entstehen, behandelt Lektion T024 (EG 3.4.1).

# Die Methode

Signatur in `/BOBF/IF_TRA_SERVICE_MANAGER` (U20):

```abap
METHODS retrieve_property
  IMPORTING iv_node_key                  TYPE /bobf/obm_node_key
            it_key                       TYPE /bobf/t_frw_key
            iv_key_is_default            TYPE boole_d DEFAULT abap_false
            iv_node_property             TYPE boole_d DEFAULT abap_true
            iv_node_attribute_property   TYPE boole_d DEFAULT abap_true
            it_node_attribute            TYPE /bobf/t_frw_name OPTIONAL
            iv_assoc_property            TYPE boole_d DEFAULT abap_true
            it_assoc                     TYPE /bobf/t_frw_key2 OPTIONAL
            iv_assoc_attribute_property  TYPE boole_d DEFAULT abap_true
            iv_action_property           TYPE boole_d DEFAULT abap_true
            it_action                    TYPE /bobf/t_frw_key2 OPTIONAL
            iv_action_attribute_property TYPE boole_d DEFAULT abap_true
            iv_query_property            TYPE boole_d DEFAULT abap_true
            it_query                     TYPE /bobf/t_frw_key2 OPTIONAL
            iv_query_attribute_property  TYPE boole_d DEFAULT abap_true
  EXPORTING eo_property                  TYPE REF TO /bobf/if_frw_property
            eo_message                   TYPE REF TO /bobf/if_frw_message
  RAISING   /bobf/cx_frw_contrct_violation.
```

So liest man das:

- `iv_node_key` und `it_key`: welcher Knoten, welche Instanzen.
- Je Bereich ein Schalter `iv_..._property` (Knoten, Attribute, Assoziationen, Actions, Queries). Alle stehen per Default auf `abap_true`.
- Mit `it_node_attribute`, `it_assoc`, `it_action`, `it_query` grenzt man ein, welche Elemente gelesen werden. `it_node_attribute` enthält Attributnamen (`/BOBF/T_FRW_NAME`), die anderen drei sind Schlüssellisten (`/BOBF/T_FRW_KEY2`, Zeilentyp `/BOBF/CONF_KEY`).
- Ergebnis ist ein **Objekt** `eo_property`, keine Tabelle.

# Beispiel aus dem Enhancement Guide

```abap
lo_srv_trq->retrieve_property(
  EXPORTING iv_node_key                = /scmtms/if_trq_c=>sc_node-root
            it_key                     = lt_trq_root_key
            iv_node_attribute_property = abap_true
            it_node_attribute          = lt_node_attribute
  IMPORTING eo_property                = lo_property
            eo_message                 = lo_message ).
```

`lo_srv_trq` ist der Service Manager des BO `/SCMTMS/TRQ`.

# Das Ergebnis auswerten

`/BOBF/IF_FRW_PROPERTY` hat zwei Methoden: `add` und `get_property`. Zum Lesen:

```abap
lo_property->get_property( IMPORTING et_property = DATA(lt_property) ).
```

`et_property` hat den Typ `/BOBF/T_FRW_PROPERTY_K`, eine Zeile ist `/BOBF/S_FRW_PROPERTY_K`:

| Feld | Bedeutung |
|---|---|
| `key`, `parent_key`, `root_key` | zu welcher Instanz die Property gehört |
| `content_cat` | Art des Elements (Knoten, Action, Assoziation ...) |
| `content_key` | Schlüssel des Elements, z. B. der Action |
| `attribute_name` | Attributname, bei Attribut-Properties |
| `property_name` | welche Eigenschaft |
| `value` | Wert (`BOOLE_D`) |
| `final` | Kennzeichen `BOOLE_D` |
| `source` | woher die Property kommt |

# Die Konstanten dazu

Alle in `/BOBF/IF_CONF_C` (Auswahl):

| Konstante | Wert |
|---|---|
| `sc_content_nod` | `N` (Knoten) |
| `sc_content_act` | `A` (Action) |
| `sc_content_ass` | `C` (Assoziation) |
| `sc_content_qry` | `Q` (Query) |
| `sc_property_name_enabled` | `E` |
| `sc_property_name_readonly` | `R` |
| `sc_property_name_mandatory` | `M` |
| `sc_property_name_create_enable` | `C` |
| `sc_property_name_update_enable` | `U` |
| `sc_property_name_delete_enable` | `D` |

Für `source` gibt es u. a. `sc_property_source_static` = `STA`, `sc_property_source_dynamic` = `DYN`, `sc_property_source_sam` = `SAM`, `sc_property_source_authority` = `AUT`, `sc_property_source_lock` = `LOC`.

```diagram
retrieve_property : Knoten + Instanzen + Schalter
> eo_property
get_property : et_property
> Zeile je Element
content_cat + property_name + value
```

:::pitfall
Vorsicht beim Wert `C`: In `content_cat` heißt er Assoziation (`sc_content_ass`), in `property_name` aber Anlegen erlaubt (`sc_property_name_create_enable`). Immer die Konstanten verwenden, nie die Buchstaben.
:::

# Im System

In U20 (Mandant 510), nur lesen:

- `SE24`: `/BOBF/IF_TRA_SERVICE_MANAGER`, Methode `retrieve_property`.
- `SE24`: `/BOBF/IF_FRW_PROPERTY`.
- `SE11`: Struktur `/BOBF/S_FRW_PROPERTY_K`.
- `SE24`: `/BOBF/IF_CONF_C`, Konstanten `SC_CONTENT_*`, `SC_PROPERTY_NAME_*`, `SC_PROPERTY_SOURCE_*`.

# Quiz

:::quiz
Frage: Was liefert `retrieve_property` zurück?
- [ ] eine Tabelle `et_data` mit den Knotendaten
- [x] ein Objekt `eo_property` (`/BOBF/IF_FRW_PROPERTY`) und `eo_message`
- [ ] nur `et_failed_key`
Erklärung: Die Zeilen holt man danach mit `get_property`.
:::

:::quiz
Frage: Welchen Default haben die Schalter `iv_node_property`, `iv_action_property` usw.?
- [x] `abap_true`
- [ ] `abap_false`
- [ ] keinen, sie sind Pflicht
:::

:::quiz
Frage: Wofür steht `R` im Feld `property_name`?
- [ ] Retrieve
- [x] schreibgeschützt (`sc_property_name_readonly`)
- [ ] Referenz
:::

# Quellen

- SAP TM 9.x Enhancement Guide (2017), Kapitel 3.2.10 Retrieve Property.
- U20 Mandant 510, gesehen am 04.12.2026: Interface `/BOBF/IF_TRA_SERVICE_MANAGER` (Methode `retrieve_property`), Interface `/BOBF/IF_FRW_PROPERTY`, Tabellentypen `/BOBF/T_FRW_PROPERTY_K` und `/BOBF/T_FRW_KEY2`, Struktur `/BOBF/S_FRW_PROPERTY_K`, Interface `/BOBF/IF_CONF_C`, Interface `/SCMTMS/IF_TRQ_C`.

## Karte
Frage: Mit welcher Service-Manager-Methode liest man die Properties von BO-Instanzen zur Laufzeit?
Antwort: `retrieve_property`
Quelle: EG 3.2.10; U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: Welche zwei Parameter von `retrieve_property` legen fest, für welche Instanzen gelesen wird?
Antwort: `iv_node_key` (Knoten) und `it_key` (Instanzschlüssel).
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, `retrieve_property`

## Karte
Frage: Für welche 5 Bereiche hat `retrieve_property` einen eigenen Schalter `iv_..._property`?
Antwort:
- Knoten
- Knotenattribute
- Assoziationen
- Actions
- Queries
Erklärung: Assoziationen, Actions und Queries haben zusätzlich einen Schalter für ihre Attribute. Alle Schalter stehen per Default auf `abap_true`.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, `retrieve_property`

## Karte
Frage: Mit welchem Parameter beschränkt man `retrieve_property` auf bestimmte Attribute, und welchen Typ hat er?
Antwort: `it_node_attribute`, Typ `/BOBF/T_FRW_NAME` (Attributnamen).
Quelle: EG 3.2.10; U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: Welchen Typ haben `it_assoc`, `it_action` und `it_query` bei `retrieve_property`?
Antwort: `/BOBF/T_FRW_KEY2`, eine Liste von Schlüsseln (Zeilentyp `/BOBF/CONF_KEY`).
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, Tabellentyp `/BOBF/T_FRW_KEY2`

## Karte
Frage: Welche Ausgaben hat `retrieve_property`?
Antwort: `eo_property` (REF TO `/BOBF/IF_FRW_PROPERTY`) und `eo_message`.
Quelle: EG 3.2.10; U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: Mit welcher Methode holt man aus `eo_property` die Property-Zeilen, und welchen Typ haben sie?
Antwort: `get_property`, Parameter `et_property` vom Typ `/BOBF/T_FRW_PROPERTY_K`.
Quelle: U20 Mandant 510, `/BOBF/IF_FRW_PROPERTY`

## Karte
Frage: Welche Felder einer Zeile von `/BOBF/S_FRW_PROPERTY_K` sagen, welches Element, welche Eigenschaft und welcher Wert?
Antwort: `content_cat` und `content_key` (bzw. `attribute_name`), `property_name`, `value`.
Quelle: U20 Mandant 510, Struktur `/BOBF/S_FRW_PROPERTY_K`

## Karte
Frage: Welche Werte haben in `/BOBF/IF_CONF_C` die Content-Kategorien für Knoten, Action, Assoziation und Query?
Antwort:
- `sc_content_nod` = `N`
- `sc_content_act` = `A`
- `sc_content_ass` = `C`
- `sc_content_qry` = `Q`
Quelle: U20 Mandant 510, `/BOBF/IF_CONF_C`

## Karte
Frage: Welche 6 Property-Namen definiert `/BOBF/IF_CONF_C` mit `sc_property_name_*`?
Antwort:
- `enabled` = `E`
- `readonly` = `R`
- `mandatory` = `M`
- `create_enable` = `C`
- `update_enable` = `U`
- `delete_enable` = `D`
Quelle: U20 Mandant 510, `/BOBF/IF_CONF_C`

## Karte
Frage: Was bedeuten die Werte `STA` und `DYN` im Feld `source` einer Property-Zeile?
Antwort: `STA` = statisch (`sc_property_source_static`), `DYN` = dynamisch (`sc_property_source_dynamic`).
Erklärung: Weitere Quellen: `SAM`, `AUT` (authority), `LOC` (lock), `SUB` (subtree).
Quelle: U20 Mandant 510, `/BOBF/IF_CONF_C`

## Karte
Frage: Warum soll man beim Auswerten von Properties Konstanten statt Buchstaben verwenden? Nenne das Beispiel `C`.
Antwort: Derselbe Buchstabe hat je Feld eine andere Bedeutung: `C` ist in `content_cat` Assoziation, in `property_name` Anlegen erlaubt.
Quelle: U20 Mandant 510, `/BOBF/IF_CONF_C`
