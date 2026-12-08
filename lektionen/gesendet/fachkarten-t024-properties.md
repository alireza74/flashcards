---
bereich: SAP TM > Technik
lektion: T024 Properties: statisch, dynamisch, Property-Determination
nummer: T024
stufe: 1
quellen: EG 3.4.1; U20 Mandant 510 (/SCMTMS/IF_TOR_C, /BOBF/IF_CONF_C, /BOBF/CL_LIB_H_SET_PROPERTY, /BOBF/IF_LIB_H_SET_PROPERTY, TSTCT); T019
---

# Lernziel

Nach dieser Lektion weißt du, welche Properties BOPF kennt, wie statische und dynamische Properties zusammenspielen und wie du mit einer Property-Determination und der Hilfsklasse `/BOBF/CL_LIB_H_SET_PROPERTY` ein Feld zur Laufzeit zur Pflicht machst.

# Wozu Properties?

Properties steuern das Verhalten von BO-Entitäten, zum Beispiel eines Attributs an der Oberfläche. Ist ein Attribut **Read-Only**, ist es nicht eingabebereit. Ist es **Mandatory**, muss es einen Wert bekommen. Die Anwendung liest die aktuellen Werte (in T019 mit `retrieve_property`) und reagiert darauf.

Jeder BO-Knoten hat dafür einen **Property-Knoten** für den Knoten selbst, seine Attribute, Actions, Action-Parameter, Assoziationen und Assoziationsparameter. Er heißt meist wie der Knoten mit dem Zusatz `_PROPERTY`. In der Freight Order (`/SCMTMS/IF_TOR_C`) gibt es zum Beispiel `ROOT` und `ROOT_PROPERTY`.

# Die sechs Properties

| Property | Bedeutung | Wert in `/BOBF/IF_CONF_C` |
|---|---|---|
| Enabled | Entität nutzbar; sonst gar nicht | E |
| Read-Only | nur anzeigen, nicht ändern | R |
| Mandatory | muss einen Wert haben | M |
| Create-Enabled | neue Instanzen anlegbar (auch über eine Assoziation) | C |
| Update-Enabled | vorhandene Instanzen änderbar | U |
| Delete-Enabled | vorhandene Instanzen löschbar | D |

# Statisch und dynamisch

**Statische Properties** werden zur Designzeit beim Modellieren festgelegt. Dynamische Properties können sie zur Laufzeit überstimmen; statische sind also eine Art Vorgabewert. Ausnahme: **finale** statische Properties lassen sich zur Laufzeit nicht ändern.

Statische Properties hängen an der **Knotenkategorie** (Node Category). Jeder Knoten hat eine Standard-Knotenkategorie mit gleichem Namen. In TM werden mehrere Kategorien selten genutzt; stattdessen steuern Attribute die Bedeutung einer Instanz, zum Beispiel `TRQ_TYPE` und `TRQ_CAT` am Root der TRQ. Gepflegt wird in der Transaktion `/BOBF/CONF_UI` (in U20 wie `BOBF`: "BOPF: Business Object Configuration").

**Dynamische Properties** gelten zur Laufzeit und werden **nicht gespeichert**. Die Property-Knoten sind transient. Zwei Arten nennt der Enhancement Guide:

- **sperrabhängig:** Hat der Benutzer keine Sperre auf die Entität, ist sie implizit Read-Only.
- **anwendungsspezifisch:** von Property-Determinationen gesetzt.

Die Herkunft siehst du beim Lesen im Feld `source` (T019): u. a. `STA` statisch, `DYN` dynamisch, `LOC` Sperre, `SUB` Teilbaum.

# Was dynamisch geht

- **Enabled:** Nur aktivierte Entitäten sind für Anfragen nutzbar.
- **Attribute:** Read-Only oder Mandatory. Ein Pflichtattribut muss **vor dem Sichern** einen Wert haben, nicht schon beim Anlegen des Knotens.
- **Assoziation Create-Enabled:** Kind-Instanzen (z. B. Item) legt man über die Kompositions-Assoziation vom Root an. Steht deren Create-Enabled auf false, kann man keine Items anlegen.
- **Knoten:** Update-Enabled und Delete-Enabled.

:::important
Mit dem Flag **Subtree Properties Used** in der Knotenkonfiguration gelten Create-, Update- und Delete-Enabled für den ganzen Teilbaum. Solche Teilbaum-Properties können andere dynamische Properties nicht überschreiben. Laut U20 nur für klassische BOPF-BOs, nicht für CDS-basierte.
:::

# Property-Determination

Dynamische Properties setzt eine **Property-Determination**:

- je Knoten, der dynamische Properties nutzt
- Request Node ist der **Property-Knoten**
- keine Triggerbedingung
- Zeitpunkt **Before Retrieve** (`/BOBF/IF_CONF_C=>sc_time_before_retrieve`, Wert `B`)

Zum Setzen gibt es die Hilfsklasse `/BOBF/CL_LIB_H_SET_PROPERTY` ("Helper class for use in Property Determinations"). Der Konstruktor nimmt `is_context` und `io_modify`, also genau das, was die Methode `execute` der Determination bekommt. Methoden (Auswahl):

| Methode | Schlüsselparameter |
|---|---|
| `set_attribute_mandatory`, `set_attribute_read_only`, `set_attribute_enabled` | `iv_attribute_name`, `iv_key` |
| `set_action_enabled` | `iv_action_key`, `iv_key` |
| `set_association_enabled`, `set_association_create_enabled` | `iv_association_key`, `iv_key` |
| `set_node_update_enabled`, `set_node_delete_enabled` | `iv_key` |
| `set_nodesubtree_create/update/delete/change_enabled` | `iv_key` |

Alle haben `iv_value` (Vorgabe `abap_true`).

Beispiel aus dem Enhancement Guide: In `execute` einer Property-Determination am TOR-Root wird `LABELTXT` zur Pflicht.

```abap
DATA: lo_set_property  TYPE REF TO /bobf/cl_lib_h_set_property,
      ls_node_inst_key TYPE /bobf/conf_key,
      lt_node_inst_key TYPE /bobf/t_frw_key2.

CREATE OBJECT lo_set_property
  EXPORTING
    is_context = is_ctx
    io_modify  = io_modify.

LOOP AT lt_node_inst_key INTO ls_node_inst_key.
  lo_set_property->set_attribute_mandatory(
    iv_attribute_name = /scmtms/if_tor_c=>sc_node_attribute-root-labeltxt
    iv_key            = ls_node_inst_key
    iv_value          = abap_true ).
ENDLOOP.
```

Typischer Einsatz: ein eigenes Erweiterungsfeld abhängig vom Wert eines anderen Attributs (etwa dem Status) zur Pflicht machen.

:::pitfall
Dynamische Properties sind transient. Wer ein Feld per Property-Determination auf Read-Only setzt, speichert damit nichts. Der Wert entsteht zur Laufzeit in der Determination (Zeitpunkt Before Retrieve).
:::

# Im System

- `/BOBF/CONF_UI` oder `BOBF`: Freight-Order-BO (TOR), Knoten `ROOT` und `ROOT_PROPERTY`, Knotenkategorien.
- `SE24`: `/BOBF/CL_LIB_H_SET_PROPERTY` (Methoden), `/BOBF/IF_CONF_C` (Konstanten `SC_PROPERTY_NAME_*`, `SC_TIME_BEFORE_RETRIEVE`).

# Quiz

:::quiz
Frage: Zu welchem Zeitpunkt läuft eine Property-Determination?
- [ ] After Modify
- [x] Before Retrieve
- [ ] Before Save
:::

:::quiz
Frage: Ein Pflichtattribut (Mandatory) muss wann einen Wert haben?
- [ ] schon beim Anlegen des Knotens
- [x] spätestens vor dem Sichern
- [ ] erst nach dem Sichern
:::

:::quiz
Frage: Warum ist eine Entität ohne eigene Logik plötzlich Read-Only?
- [x] Der Benutzer hat keine Sperre darauf (sperrabhängige dynamische Property).
- [ ] Die statische Property ist final.
- [ ] Der Property-Knoten wurde gespeichert.
:::

# Quellen

- Enhancement Guide SAP TM 9.x (2017), Abschnitt 3.4.1 "Properties".
- U20 Mandant 510, gesehen am 04.12.2026: `/SCMTMS/IF_TOR_C` (Knoten `ROOT_PROPERTY`, Attribut `LABELTXT`), `/BOBF/IF_CONF_C` (`SC_TIME_BEFORE_RETRIEVE`), Klasse `/BOBF/CL_LIB_H_SET_PROPERTY`, Interface `/BOBF/IF_LIB_H_SET_PROPERTY`, TSTCT (`/BOBF/CONF_UI`, `BOBF`).
- T019 Retrieve Property (Konstanten aus `/BOBF/IF_CONF_C`).

## Karte
Frage: Wie heißt der Knoten, der die Properties eines BO-Knotens trägt, z. B. für den TOR-Root?
Antwort: Property-Knoten, Name meist Knotenname plus `_PROPERTY`, z. B. `ROOT_PROPERTY`.
Quelle: EG 3.4.1; U20 Mandant 510, `/SCMTMS/IF_TOR_C`

## Karte
Frage: Für welche Entitäten trägt der Property-Knoten Informationen?
Antwort: Knoten, Knotenattribute, Actions, Action-Parameter, Assoziationen, Assoziationsparameter.
Quelle: EG 3.4.1

## Karte
Frage: Welche sechs Properties kennt BOPF?
Antwort: Enabled, Read-Only, Mandatory, Create-Enabled, Update-Enabled, Delete-Enabled.
Quelle: EG 3.4.1; U20 Mandant 510, `/BOBF/IF_CONF_C`

## Karte
Frage: Wie verhalten sich statische und dynamische Properties zueinander?
Antwort: Statische (Designzeit) sind Vorgabewerte und können zur Laufzeit von dynamischen überstimmt werden, außer finale statische.
Quelle: EG 3.4.1

## Karte
Frage: Woran hängen statische Properties eines Knotens, und wo pflegt man sie?
Antwort: An der Knotenkategorie (Standard: gleicher Name wie der Knoten); Pflege in `/BOBF/CONF_UI`.
Quelle: EG 3.4.1; U20 Mandant 510, TSTCT

## Karte
Frage: Werden dynamische Properties gespeichert?
Antwort: Nein. Sie gelten nur zur Laufzeit; die Property-Knoten sind transient.
Quelle: EG 3.4.1

## Karte
Frage: Wann ist eine Entität durch eine sperrabhängige dynamische Property Read-Only?
Antwort: Wenn der Benutzer keine Sperre auf die Entität hat.
Quelle: EG 3.4.1

## Karte
Frage: Was passiert, wenn die Property Create-Enabled der Kompositions-Assoziation Root -> Item auf false steht?
Antwort: Man kann keine Item-Instanzen anlegen.
Quelle: EG 3.4.1

## Karte
Frage: Was bewirkt das Flag Subtree Properties Used?
Antwort: Create-, Update- und Delete-Enabled gelten für den Teilbaum des Knotens und können nicht von anderen dynamischen Properties überschrieben werden.
Quelle: EG 3.4.1; U20 Mandant 510, `/BOBF/IF_LIB_H_SET_PROPERTY`

## Karte
Frage: Welche drei Merkmale hat eine Property-Determination laut Enhancement Guide?
Antwort: Request Node ist der Property-Knoten, keine Triggerbedingung, Zeitpunkt Before Retrieve.
Quelle: EG 3.4.1

## Karte
Frage: Welcher Wert steht in `/BOBF/IF_CONF_C=>sc_time_before_retrieve`?
Antwort: `B`
Quelle: U20 Mandant 510, `/BOBF/IF_CONF_C`

## Karte
Frage: Welche Hilfsklasse setzt dynamische Properties, und was braucht ihr Konstruktor?
Antwort: `/BOBF/CL_LIB_H_SET_PROPERTY`; `is_context` und `io_modify` aus `execute` der Determination.
Quelle: EG 3.4.1; U20 Mandant 510, `/BOBF/CL_LIB_H_SET_PROPERTY`

## Karte
Frage: Mit welchem Aufruf macht man das Attribut `LABELTXT` einer TOR-Root-Instanz zur Pflicht?
Antwort: `lo_set_property->set_attribute_mandatory( iv_attribute_name = /scmtms/if_tor_c=>sc_node_attribute-root-labeltxt iv_key = ls_node_inst_key iv_value = abap_true )`
Quelle: EG 3.4.1; U20 Mandant 510, `/BOBF/IF_LIB_H_SET_PROPERTY`
