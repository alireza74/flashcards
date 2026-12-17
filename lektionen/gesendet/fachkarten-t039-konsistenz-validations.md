---
bereich: SAP TM > Technik
lektion: T039 Konsistenz-Validations
nummer: T039
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.9; U20 Mandant 510 (/BOBF/IF_FRW_VALIDATION, /BOBF/IF_CONF_C, /BOBF/VAL_LIST, /BOBF/OBM_GROUP, /BOBF/OBM_GROUPC, Domänen /BOBF/CONF_VALIDATION_IMPACT, /BOBF/OBM_GROUP_CAT); T036, T038
---

# Lernziel

Nach dieser Lektion weißt du, was eine Konsistenz-Validation prüft, wodurch sie ausgelöst wird, welche drei Wirkungen (Impact) sie haben kann und in welcher Reihenfolge sie zu Determinations läuft. Du findest die Konsistenz-Validations der Freight Order und ihre Konsistenzgruppe in U20.

# Was eine Konsistenz-Validation ist

Eine Konsistenz-Validation prüft die Konsistenz eines Business Objects: Ist eine Menge von Instanzen eines Knotens konsistent? Die Implementierung gibt die Schlüssel aller übergebenen Instanzen zurück, die inkonsistent sind (`et_failed_key`).

Im Unterschied zur Action-Validation (T038) hängt sie nicht an einer Action, sondern an einem Knoten und wird durch Änderungen ausgelöst.

Die Klasse implementiert dasselbe Interface `/BOBF/IF_FRW_VALIDATION` wie die Action-Validation, also wieder **ohne `io_modify`**: prüfen, nicht ändern.

# Auslöser: Request Nodes

Eine Konsistenz-Validation läuft automatisch, sobald eine Auslösebedingung eines ihrer **Request Nodes** erfüllt ist. Im Wizard stehen alle Knoten zur Auswahl, die per Assoziation mit dem zugeordneten Knoten verbunden sind. Je Knoten: Häkchen "Request Node" und die Bedingung **Create**, **Update** oder **Delete**.

Beispiel des Guide:

| Request Node | Knoten | Create | Update | Delete |
|---|---|---|---|---|
| ja | `ZENH_ROOT_SUBNODE` | ja | ja | nein |
| nein | `ROOT` | nein | nein | nein |

Die Validation läuft, wenn Instanzen von `ZENH_ROOT_SUBNODE` angelegt oder geändert werden. Wäre `ROOT` mit Update Request Node, liefe sie auch beim Ändern des Root.

# Impact: drei Wirkungen

| Wert | Impact | Wirkung |
|---|---|---|
| `0` | Return messages | Standard: Meldungen für inkonsistente Instanzen an den Consumer |
| `1` | Return messages and prevent saving | Inkonsistenz muss vor dem Sichern behoben werden |
| `2` | Return messages and set consistency status | Hat das Basisobjekt einen Konsistenzstatus, wird die gewählte Statusvariable bei Fehlschlag automatisch auf "inconsistent" gesetzt |

Die Werte stehen in der Domäne `/BOBF/CONF_VALIDATION_IMPACT` und als Konstanten `/BOBF/IF_CONF_C=>sc_val_impact_messages`, `sc_val_impact_prevent_save`, `sc_val_impact_set_status`.

# Reihenfolge: erst Determinations, dann Validations

Validations laufen immer **nach** Determinations (T036). Erst berechnen oder leiten die Determinations Daten ab, danach prüfen die Validations den dann aktuellen Stand.

:::pitfall
Eine Validation, die einen Wert prüft, den eine Determination setzt, prüft den Stand nach der Determination.
:::

# Anlegen im Enhancement Workbench

Möglich an erweiterbaren Standardknoten und an neuen Subknoten.

1. Enhancement Object öffnen, Knoten wählen, Kontextmenü **Create Consistency Validation**. Beispiel: Subknoten `ZENH_ROOT_SUBNODE` der Freight Order in `ZENH_TOR`.
2. Name und Beschreibung, z. B. `ZENH_DEMO_CONSVAL_BS`, "Demo Enh. Cons. Validation Before Save".
3. Implementierungsklasse, z. B. `ZCL_ENH_V_DEMO_VAL_BS` (Interface `/BOBF/IF_FRW_VALIDATION`).
4. Request Nodes und Auslösebedingungen pflegen.
5. Impact wählen.
6. **Complete**, dann Logik in der Klasse (Doppelklick).

# In U20 nachsehen

`/BOBF/VAL_LIST` mit TOR-`BO_KEY` und `VAL_CAT` = `2` (`sc_val_cat_object`) liefert 34 Konsistenz-Validations der Freight Order, Auswahl:

| Validation | Klasse |
|---|---|
| `ROOT_NODE_CONSISTENCY`, `ROOT_NODE_CHECK` | `/SCMTMS/CL_TOR_V_CONS_ROOT` |
| `STOP_NODE_CONSISTENCY`, `STOP_NODE_CHECK` | `/SCMTMS/CL_TOR_V_CONS_STOP` |
| `ITEM_NODE_CONSISTENCY`, `ITEM_NODE_CHECK` | `/SCMTMS/CL_TOR_V_CONS_ITEM` |
| `VAL_ROOT_ALT_KEY` | `/SCMTMS/CL_TOR_V_ALT_KEY` |

`VAL_IMPACT` ist bei allen TOR-Validations leer; andere BOs in U20 haben dort z. B. `1`.

Die TOR ordnet Validations einer **Gruppe** zu:

- `/BOBF/OBM_GROUP`: TOR-Gruppe `TOR_VALIDATION`, `GROUP_CAT` = `1`, keine Statusvariable. Gruppenarten (Domäne `/BOBF/OBM_GROUP_CAT`): 1 Consistency Group, 2 Deactivation Group, 3 Check Group.
- `/BOBF/OBM_GROUPC`: Inhalt der Gruppe (`GROUP_KEY` -> `CONTENT_KEY`, `CONTENT_CAT` = `V` für Validation). In `TOR_VALIDATION` stehen u. a. `VAL_TECH_CONSISTENCY` und die Erweiterungs-Validation `ZENH_V_DEL_STOP` aus dem Enhancement Object `ZENH_TOR`.

Zur Erinnerung aus T038: Laut Doku verhindert `et_failed_key` in einer save-verhindernden Gruppe das Sichern, in einer statusberechnenden Gruppe setzt es den Status "inconsistent".

# Quiz

:::quiz
Frage: Wodurch wird eine Konsistenz-Validation ausgelöst?
- [ ] Durch den Aufruf einer bestimmten Action
- [x] Durch Create, Update oder Delete an einem ihrer Request Nodes
- [ ] Nur durch den Sichern-Knopf
:::

:::quiz
Frage: Welcher Impact ist der Standard?
- [x] Return messages
- [ ] Return messages and prevent saving
- [ ] Return messages and set consistency status
:::

:::quiz
Frage: In welcher Reihenfolge laufen Determinations und Validations?
- [ ] Validations zuerst
- [x] Determinations zuerst, dann Validations
- [ ] Parallel
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.9 "Creating Consistency Validations".
- U20 Mandant 510: `/BOBF/IF_FRW_VALIDATION`, `/BOBF/IF_CONF_C`, Domänen `/BOBF/CONF_VALIDATION_IMPACT`, `/BOBF/OBM_GROUP_CAT`, Tabellen `/BOBF/VAL_LIST`, `/BOBF/OBM_GROUP`, `/BOBF/OBM_GROUPC`.
- T036 Determinations Arten, T038 Action-Validations.

## Karte
Frage: Was prüft eine Konsistenz-Validation, und was gibt sie zurück?
Antwort: Ob eine Menge von Instanzen eines Knotens konsistent ist; zurück kommen die Schlüssel der inkonsistenten Instanzen.
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: Woran hängt eine Konsistenz-Validation, woran eine Action-Validation?
Antwort: Konsistenz-Validation an einem Knoten, ausgelöst über Request Nodes; Action-Validation an einer Action, ausgelöst durch deren Aufruf.
Quelle: Enhancement Guide 3.3.7, 3.3.9

## Karte
Frage: Welches Interface implementiert die Klasse einer Konsistenz-Validation?
Antwort: `/BOBF/IF_FRW_VALIDATION`, wie die Action-Validation; ohne `io_modify`.
Quelle: Enhancement Guide 3.3.9; U20 Mandant 510

## Karte
Frage: Wann läuft eine Konsistenz-Validation?
Antwort: Automatisch, sobald eine Auslösebedingung (Create, Update oder Delete) eines ihrer Request Nodes erfüllt ist.
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: Welche Knoten bietet der Wizard als Request Nodes an?
Antwort: Alle Knoten, die per Assoziation mit dem zugeordneten Knoten verbunden sind.
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: Welche drei Impacts kann eine Konsistenz-Validation haben (mit Wert)?
Antwort: 0 Return messages (Standard), 1 Return messages and prevent saving, 2 Return messages and set consistency status.
Quelle: Enhancement Guide 3.3.9; U20 Mandant 510, Domäne `/BOBF/CONF_VALIDATION_IMPACT`

## Karte
Frage: Was bewirkt der Impact "set consistency status"?
Antwort: Hat das Basisobjekt einen Konsistenzstatus, wird die gewählte Statusvariable bei Fehlschlag automatisch auf "inconsistent" gesetzt.
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: Laufen Validations vor oder nach Determinations?
Antwort: Immer nach Determinations; Validations prüfen den Stand nach der Ableitung.
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: Wo kann man neue Konsistenz-Validations anlegen, und wie startet man den Wizard?
Antwort: An erweiterbaren Standardknoten und neuen Subknoten; im Enhancement Object Knoten wählen, Kontextmenü "Create Consistency Validation".
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: Wie findet man die Konsistenz-Validations der Freight Order in U20?
Antwort: `/BOBF/VAL_LIST` mit TOR-`BO_KEY` und `VAL_CAT` = `2`; 34 Zeilen, z. B. `ROOT_NODE_CONSISTENCY`.
Quelle: U20 Mandant 510

## Karte
Frage: Welche Klasse implementiert `STOP_NODE_CONSISTENCY` der TOR?
Antwort: `/SCMTMS/CL_TOR_V_CONS_STOP`
Quelle: U20 Mandant 510, `/BOBF/VAL_LIST`

## Karte
Frage: Welche Validierungsgruppe hat die TOR, und welche Gruppenarten gibt es?
Antwort: `TOR_VALIDATION` (`GROUP_CAT` 1, Consistency Group); Arten 1 Consistency, 2 Deactivation, 3 Check Group.
Quelle: U20 Mandant 510, `/BOBF/OBM_GROUP`, Domäne `/BOBF/OBM_GROUP_CAT`

## Karte
Frage: In welcher Tabelle steht, welche Validations zu einer BOPF-Gruppe gehören?
Antwort: `/BOBF/OBM_GROUPC` (`GROUP_KEY` -> `CONTENT_KEY`, `CONTENT_CAT` = `V`).
Quelle: U20 Mandant 510
