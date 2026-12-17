---
bereich: SAP TM > Technik
lektion: T049 Eigene Action-Validation
nummer: T049
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.7; U20 Mandant 510 (/BOBF/VAL_LIST, /BOBF/VAL_CONF, /BOBF/ACT_LIST, DD07T, SEOMETAREL); T048
---

# Lernziel

Nach dieser Lektion weißt du, was eine Action Validation tut, wie man sie anlegt und wie man in U20 sieht, welche Validation zu welcher Action gehört.

# Prüfen vor der Action

Eine **Action Validation** gehört zu **einer bestimmten Action**. Sie enthält Prüflogik, die **automatisch** läuft, wenn die Action aufgerufen wird, und **bevor** sie ausgeführt wird. So prüft man, ob die Action überhaupt ausgeführt werden darf.

Schlägt die Validierung fehl, wird die Action **für die betroffenen Instanzen nicht ausgeführt**.

Anlegen kann man Action Validations an
- **erweiterbaren Standard-Actions** und
- **eigenen Actions** (Enhancement-Actions, T048).

# Der Wizard

1. Enhancement Object öffnen, zur **Action** navigieren (nicht zum Knoten), Kontextmenü **Create Action Validation**. Beispiel im Guide: die eigene Action `ZENH_ROOT_DEMO_ACTION` aus T048.
2. **Name und Beschreibung**, z. B. `ZENH_ROOT_DEMO_ACTVAL`.
3. **Implementierungsklasse**, z. B. `ZCL_ENH_V_ROOT_DEMO_ACTVAL`. Sie muss `/BOBF/IF_FRW_VALIDATION` implementieren.
4. **Complete**.
5. Prüflogik in der Klasse programmieren.

# In U20 nachsehen

Validierungen stehen in `/BOBF/VAL_LIST`. Das Feld `VAL_CAT` unterscheidet (Domäne `/BOBF/VAL_CAT`):

| Wert | Kategorie |
|---|---|
| `1` | Action Check (Action Validation) |
| `2` | Consistency Check |

Welche Validation zu welcher Action gehört, steht in `/BOBF/VAL_CONF` (`VAL_KEY` zu `ACT_KEY`). Zwei TM-Beispiele:

| Enhancement Object | Validation | Klasse | Action |
|---|---|---|---|
| `ZENH_TOR` | `ZENH_V_LOAD_TIME_TO_TRANSTIME` | `ZCL_ENH_V_LOAD_TIME_TO_TRANS` | Standard-Action `ADAPT_LOAD_TIME_TO_TRANSTIME` am TOR-Knoten `STOP` |
| `ZAOS_GUI` | `VAL_AOS_LABELTXT_UPDATE` | `ZCL_V_VAL_AOS_LABELTXT_UPDATE` | eigene Action `ACTION_AOS_TRQ_LABETXT_UPDATE` an der TRQ-Root |

Die Standard-Action `ADAPT_LOAD_TIME_TO_TRANSTIME` ist als erweiterbar markiert (`EXTENDIBLE` = `X`). Beide Klassen erben von `/BOBF/CL_LIB_V_SUPERCL_SIMPLE`, die `/BOBF/IF_FRW_VALIDATION` implementiert (`SEOMETAREL`).

:::pitfall
Eine Action Validation legt man an der **Action** an, nicht am Knoten. Im Wizard also erst zur Action navigieren.
:::

:::pitfall
Action Validation (`VAL_CAT` 1) und Consistency Validation (`VAL_CAT` 2) stehen in derselben Tabelle `/BOBF/VAL_LIST`. Zum Filtern immer `VAL_CAT` mitnehmen.
:::

# Quiz

:::quiz
Frage: Was passiert, wenn eine Action Validation für einige Instanzen fehlschlägt?
- [ ] Die Action bricht für alle Instanzen ab
- [x] Die Action wird für die betroffenen Instanzen nicht ausgeführt
- [ ] Die Action läuft, schreibt aber eine Warnung
:::

:::quiz
Frage: In welcher Tabelle sieht man, zu welcher Action eine Validation gehört?
- [ ] `/BOBF/VAL_LIST`
- [x] `/BOBF/VAL_CONF`
- [ ] `/BOBF/OBM_NODE`
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.7 "Creating Action Validations".
- U20 Mandant 510: `/BOBF/VAL_LIST`, `/BOBF/VAL_CONF`, `/BOBF/ACT_LIST`, `DD07T` zu `/BOBF/VAL_CAT`, `SEOMETAREL`.
- T048 Eigene Action.

## Karte
Frage: Was ist eine Action Validation?
Antwort: Prüflogik, die zu einer bestimmten Action gehört und automatisch vor deren Ausführung läuft.
Quelle: Enhancement Guide 3.3.7

## Karte
Frage: Wann genau läuft eine Action Validation?
Antwort: Wenn die Action aufgerufen wird, und bevor sie ausgeführt wird.
Quelle: Enhancement Guide 3.3.7

## Karte
Frage: Was passiert bei einer fehlgeschlagenen Action Validation?
Antwort: Die Action wird für die Instanzen, bei denen die Validierung fehlschlug, nicht ausgeführt.
Quelle: Enhancement Guide 3.3.7

## Karte
Frage: An welchen Actions kann man Action Validations anlegen?
Antwort: An erweiterbaren Standard-Actions und an eigenen Enhancement-Actions.
Quelle: Enhancement Guide 3.3.7

## Karte
Frage: Wo startet man den Wizard für eine Action Validation?
Antwort: Im Enhancement Object an der Action, Kontextmenü Create Action Validation.
Quelle: Enhancement Guide 3.3.7

## Karte
Frage: Welches Interface muss die Klasse einer Action Validation implementieren?
Antwort: `/BOBF/IF_FRW_VALIDATION`.
Quelle: Enhancement Guide 3.3.7

## Karte
Frage: Welche Werte hat `VAL_CAT` in `/BOBF/VAL_LIST`?
Antwort: `1` Action Check, `2` Consistency Check.
Quelle: U20 Mandant 510 (DD07T /BOBF/VAL_CAT)

## Karte
Frage: Welche Tabelle ordnet in U20 Validierungen ihren Actions zu?
Antwort: `/BOBF/VAL_CONF` (`VAL_KEY` zu `ACT_KEY`).
Quelle: U20 Mandant 510 (/BOBF/VAL_CONF)

## Karte
Frage: Welche Action Validation hat `ZENH_TOR` in U20, und an welcher Action?
Antwort: `ZENH_V_LOAD_TIME_TO_TRANSTIME` an der Standard-Action `ADAPT_LOAD_TIME_TO_TRANSTIME` des TOR-Knotens `STOP`.
Quelle: U20 Mandant 510 (/BOBF/VAL_LIST, /BOBF/VAL_CONF)

## Karte
Frage: Nenne in U20 eine Action Validation an einer eigenen Action.
Antwort: `VAL_AOS_LABELTXT_UPDATE` in `ZAOS_GUI` an `ACTION_AOS_TRQ_LABETXT_UPDATE` (TRQ-Root).
Quelle: U20 Mandant 510 (/BOBF/VAL_LIST, /BOBF/VAL_CONF)

## Karte
Frage: Von welcher Klasse erben die Z-Action-Validierungen in U20?
Antwort: Von `/BOBF/CL_LIB_V_SUPERCL_SIMPLE`, die `/BOBF/IF_FRW_VALIDATION` implementiert.
Quelle: U20 Mandant 510 (SEOMETAREL)
