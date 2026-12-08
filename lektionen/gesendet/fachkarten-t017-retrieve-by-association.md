---
bereich: SAP TM > Technik
lektion: T017 Retrieve by Association: Standard, XBO und abhängige Objekte
nummer: T017
stufe: 1
quellen: Enhancement Guide TM 9.x Kap. 3.2.4-3.2.6; U20 Mandant 510 (/BOBF/IF_TRA_SERVICE_MANAGER, /BOBF/OBM_ASSOC, /SCMTMS/IF_TOR_C, /SCMTMS/CL_COMMON_HELPER, /SCMTMS/CL_TOR_HELPER_TEXT_COL)
---

# Lernziel

Nach dieser Lektion kannst du mit `retrieve_by_association` von einem Knoten zum nächsten lesen - innerhalb des BOs, in ein anderes BO (XBO) und in ein abhängiges Objekt wie die Text Collection.

# Was macht `retrieve_by_association`?

Man gibt Quellinstanzen an (`iv_node_key`, `it_key`) und eine Assoziation (`iv_association`). Zurück kommen die Instanzen des Zielknotens.

| Parameter | Bedeutung |
|---|---|
| `iv_node_key` | Quellknoten der Assoziation |
| `it_key` | Schlüssel der Quellinstanzen |
| `iv_association` | Schlüssel der Assoziation |
| `iv_fill_data` | Default **`abap_false`** |
| `et_data` | Daten des Zielknotens |
| `et_key_link` | Paare `source_key` -> `target_key` |
| `et_target_key` | Schlüssel der Zielinstanzen |
| `et_failed_key` | Quellschlüssel, die es nicht gibt |

:::pitfall
Ohne `iv_fill_data = abap_true` bekommt man **nur Schlüssel**, `et_data` bleibt leer. Bei `retrieve` ist es umgekehrt (Default `abap_true`).
:::

:::important
Fordert man `et_failed_key` **nicht** an, prüft BOPF laut Doku nicht, ob die Quellinstanzen existieren. Dann können auch Ziele zu nicht existierenden Quellen zurückkommen (meist eine Dateninkonsistenz). Mit `et_failed_key` kommen nur Ziele existierender Quellen.
:::

# Welche Art von Assoziation?

In der Tabelle `/BOBF/OBM_ASSOC` hat jede Assoziation einen Typ (`ASSOC_TYPE`: `C` = Zusammensetzung, `A` = Assoziation) und eine Kategorie (`ASSOC_CAT`). Drei Fälle aus dem EG, geprüft in U20:

| Fall | Beispiel TOR | `ASSOC_TYPE` | `ASSOC_CAT` |
|---|---|---|---|
| Standard (Komposition) | `ROOT` -> `ITEM_TR` | `C` | `N` = Normale Assoziation |
| XBO (anderes BO) | `STOP` -> `BO_LOC_LOG` | `A` | `X` = GO-übergreifende Assoziation |
| Abhängiges Objekt | `ROOT` -> `TEXTCOLLECTION` | `C` | `O` = Assoziation zu delegiertem Objekt |

# 1. Standard: von ROOT zu den Positionen

```abap
DATA lt_item TYPE /scmtms/t_tor_item_tr_k.
lo_srv_mgr->retrieve_by_association(
  EXPORTING iv_node_key    = /scmtms/if_tor_c=>sc_node-root
            it_key         = lt_root_key
            iv_association = /scmtms/if_tor_c=>sc_association-root-item_tr
            iv_fill_data   = abap_true
  IMPORTING et_data        = lt_item
            et_key_link    = lt_link ).
```

`et_key_link` sagt, welche Position zu welchem `ROOT` gehört.

# 2. XBO: in ein anderes Business Object

Eine XBO-Assoziation (Cross BO) führt in ein anderes BO. Der Aufruf ist **derselbe**, nur die Assoziation ist eine andere.

In U20 hat der TOR-Knoten `STOP` die Assoziation `BO_LOC_LOG`. Ihr Zielknoten ist `LOCATION_ROOT`, die Klasse dazu `/BOBF/CL_LIB_C_CROSS_BO`. Im Code: `/scmtms/if_tor_c=>sc_association-stop-bo_loc_log`.

Der EG zeigt das am BO TRQ mit `sc_association-item-srcloc_root` und dem Tabellentyp `/SCMTMS/T_BO_LOC_ROOT_K` (Root des BOs Lokation). Beides gibt es in U20.

# 3. Abhängige Objekte (Dependent Objects)

Manche Teile eines BOs sind eigene Objekte (Dependent Objects, DO), zum Beispiel die **Text Collection** für Texte. Sie hängen am Host-BO über einen Darstellungsknoten, bei TOR `TEXTCOLLECTION`.

Der erste Schritt (Host-Knoten -> DO-Root) geht mit der normalen Assoziation `sc_association-root-textcollection`. Für die Knoten **unter** dem DO-Root braucht man aber die Laufzeit-Schlüssel des Host-BOs. Die liefert die Hilfsmethode `/SCMTMS/CL_COMMON_HELPER=>get_do_keys_4_rba`:

| Parameter | Bedeutung |
|---|---|
| `iv_host_bo_key` | BO, in dem das DO hängt |
| `iv_host_do_node_key` | Darstellungsknoten des DOs im Host-BO |
| `iv_do_node_key` | Knoten aus dem DO-Modell |
| `iv_do_assoc_key` | Assoziation aus dem DO-Modell |
| `ev_node_key`, `ev_assoc_key` | Laufzeit-Schlüssel für den Service Manager |

So macht es SAP in `/SCMTMS/CL_TOR_HELPER_TEXT_COL`, Methode `get_txc_key_mapping` (gekürzt):

```abap
/scmtms/cl_common_helper=>get_do_keys_4_rba(
  EXPORTING iv_host_bo_key      = /scmtms/if_tor_c=>sc_bo_key
            iv_host_do_node_key = iv_node
            iv_do_node_key      = /bobf/if_txc_c=>sc_node-text
            iv_do_assoc_key     = /bobf/if_txc_c=>sc_association-root-text
  IMPORTING ev_node_key         = es_txc_key_mapping-text_key
            ev_assoc_key        = es_txc_key_mapping-text_asc ).
```

Mit diesen Schlüsseln liest dann `read_texts_nodes_from_bo` Schritt für Schritt per `retrieve_by_association`:

```diagram
TOR ROOT
> sc_association-root-textcollection
TEXTCOLLECTION : DO-Root
> Laufzeit-Assoziation aus get_do_keys_4_rba
TEXT
> Laufzeit-Assoziation aus get_do_keys_4_rba
TEXT_CONTENT : Textinhalt
```

:::pitfall
Unter dem DO-Root darf man nicht die Konstanten aus `/BOBF/IF_TXC_C` direkt an den Service Manager geben. Das sind Schlüssel des DO-Modells. Erst `get_do_keys_4_rba` macht daraus die Schlüssel im Host-BO.
:::

# Im System

In U20 (Mandant 510):

- Tabelle `/BOBF/OBM_ASSOC` mit `NAME` = `/SCMTMS/TOR` und `ASSOC_NAME` = `BO_LOC_LOG` bzw. `TEXTCOLLECTION`: Spalten `ASSOC_CAT`, `ASSOC_CLASS`, `SOURCE_NODE_KEY`, `TARGET_NODE_KEY`.
- Festwerte der Domäne `/BOBF/OBM_ASSOC_CAT` (Tabelle `DD07T`).
- `/SCMTMS/CL_TOR_HELPER_TEXT_COL`, Methoden `get_txc_key_mapping` und `read_texts_nodes_from_bo`.

# Quiz

:::quiz
Frage: Was bekommt man von `retrieve_by_association`, wenn man `iv_fill_data` nicht setzt?
- [ ] die Daten des Zielknotens
- [x] nur die Schlüssel (`et_target_key`, `et_key_link`)
- [ ] einen Fehler
:::

:::quiz
Frage: Was bedeutet `ASSOC_CAT` = `X` in `/BOBF/OBM_ASSOC`?
- [ ] Assoziation zu Sperrknoten
- [x] GO-übergreifende Assoziation (XBO)
- [ ] Assoziation zu delegiertem Objekt
:::

:::quiz
Frage: Wozu dient `/SCMTMS/CL_COMMON_HELPER=>get_do_keys_4_rba`?
- [ ] Sie liest die Texte direkt von der Datenbank.
- [x] Sie wandelt Knoten- und Assoziationsschlüssel des DO-Modells in Laufzeit-Schlüssel des Host-BOs um.
- [ ] Sie holt den Service Manager der Text Collection.
:::

:::quiz
Frage: Was passiert, wenn man bei `retrieve_by_association` `et_failed_key` nicht anfordert?
- [x] Es gibt keine Existenzprüfung der Quellinstanzen.
- [ ] Die Methode bricht ab.
- [ ] Es kommen keine Daten zurück.
:::

# Quellen

- SAP, Enhancement Guide TM 9.x (2017), Kapitel 3.2.4, 3.2.5, 3.2.6.
- U20 Mandant 510, gesehen am 03.12.2026: `/BOBF/IF_TRA_SERVICE_MANAGER` (Methode `retrieve_by_association` mit Doku), Struktur `/BOBF/S_FRW_KEY_LINK`, Tabelle `/BOBF/OBM_ASSOC` (Assoziationen `BO_LOC_LOG`, `TEXTCOLLECTION`), Domäne `/BOBF/OBM_ASSOC_CAT` (`DD07T`), `/SCMTMS/IF_TOR_C`, `/SCMTMS/IF_TRQ_C` (`SRCLOC_ROOT`), Tabellentypen `/SCMTMS/T_TOR_ITEM_TR_K` und `/SCMTMS/T_BO_LOC_ROOT_K`, `/SCMTMS/CL_COMMON_HELPER=>get_do_keys_4_rba`, `/SCMTMS/CL_TOR_HELPER_TEXT_COL`.

## Karte
Frage: Was macht `retrieve_by_association`?
Antwort: Es liest von Quellinstanzen (`iv_node_key`, `it_key`) über eine Assoziation (`iv_association`) die Instanzen des Zielknotens.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, Methode `retrieve_by_association`

## Karte
Frage: Welchen Default hat `iv_fill_data` bei `retrieve_by_association`?
Antwort: `abap_false` - ohne `abap_true` bekommt man nur Schlüssel.
Quelle: U20 Mandant 510, `/BOBF/IF_TRA_SERVICE_MANAGER`, Methode `retrieve_by_association`

## Karte
Frage: Was steht in `et_key_link` nach `retrieve_by_association`?
Antwort: Paare aus Quellschlüssel und Zielschlüssel (`source_key`, `target_key`).
Quelle: U20 Mandant 510, Struktur `/BOBF/S_FRW_KEY_LINK`

## Karte
Frage: Was passiert bei `retrieve_by_association`, wenn man `et_failed_key` nicht anfordert?
Antwort: Es findet keine Existenzprüfung der Quellinstanzen statt; es können auch Ziele zu nicht existierenden Quellen zurückkommen.
Quelle: U20 Mandant 510, Doku zu `retrieve_by_association`

## Karte
Frage: Wie liest man die Positionen eines TOR mit Daten?
Antwort:
```abap
lo_srv_mgr->retrieve_by_association(
  EXPORTING iv_node_key    = /scmtms/if_tor_c=>sc_node-root
            it_key         = lt_root_key
            iv_association = /scmtms/if_tor_c=>sc_association-root-item_tr
            iv_fill_data   = abap_true
  IMPORTING et_data        = lt_item ).
```
Erklärung: `lt_item` hat den Typ `/SCMTMS/T_TOR_ITEM_TR_K`.
Quelle: U20 Mandant 510, `/SCMTMS/IF_TOR_C`, `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: Was ist eine **XBO-Assoziation**?
Antwort: Eine Assoziation in ein anderes Business Object (`ASSOC_CAT` = `X`, "GO-übergreifende Assoziation").
Erklärung: Gelesen wird mit demselben `retrieve_by_association`.
Quelle: U20 Mandant 510, Domäne `/BOBF/OBM_ASSOC_CAT`; Enhancement Guide Kap. 3.2.5

## Karte
Frage: Welche XBO-Assoziation führt in U20 vom TOR-Knoten `STOP` zur Lokation?
Antwort: `/scmtms/if_tor_c=>sc_association-stop-bo_loc_log` (Zielknoten `LOCATION_ROOT`).
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_ASSOC`

## Karte
Frage: Welche Kategorie hat die Assoziation `ROOT` -> `TEXTCOLLECTION` in `/SCMTMS/TOR`?
Antwort: `ASSOC_CAT` = `O`: Assoziation zu delegiertem Objekt (abhängiges Objekt).
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_ASSOC`

## Karte
Frage: Welche Hilfsmethode braucht man, um unterhalb des DO-Roots einer Text Collection zu lesen?
Antwort: `/SCMTMS/CL_COMMON_HELPER=>get_do_keys_4_rba`
Erklärung: Sie macht aus Knoten- und Assoziationsschlüsseln des DO-Modells (`/BOBF/IF_TXC_C`) die Laufzeit-Schlüssel im Host-BO (`ev_node_key`, `ev_assoc_key`).
Quelle: U20 Mandant 510, `/SCMTMS/CL_COMMON_HELPER`; Enhancement Guide Kap. 3.2.6

## Karte
Frage: In welcher Reihenfolge liest man den Textinhalt eines TOR über die Text Collection?
Antwort:
1. `ROOT` -> `TEXTCOLLECTION` (`sc_association-root-textcollection`)
2. DO-Root -> `TEXT` (Laufzeit-Assoziation aus `get_do_keys_4_rba`)
3. `TEXT` -> `TEXT_CONTENT` (Laufzeit-Assoziation aus `get_do_keys_4_rba`)
Quelle: U20 Mandant 510, `/SCMTMS/CL_TOR_HELPER_TEXT_COL=>read_texts_nodes_from_bo`

## Karte
Frage: In welcher Tabelle sieht man Quellknoten, Zielknoten und Kategorie einer BOPF-Assoziation?
Antwort: `/BOBF/OBM_ASSOC` (Spalten `SOURCE_NODE_KEY`, `TARGET_NODE_KEY`, `ASSOC_CAT`).
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_ASSOC`
