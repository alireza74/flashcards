---
bereich: SAP TM > Technik
lektion: T048 Eigene Action
nummer: T048
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.6; U20 Mandant 510 (/BOBF/ACT_LIST, DD07T, SEOMETAREL); T044, T047
---

# Lernziel

Nach dieser Lektion kannst du eine eigene Action an einem TM-Knoten anlegen und ihre Einstellungen (Klasse, Kardinalität, Parameter, Erweiterbarkeit) in U20 nachlesen.

# Was ist eine Action?

Mit einer **Action** löst man Geschäftslogik **explizit von außen** aus. Eigene Actions kann man an **erweiterbaren Standardknoten** und an **neuen Unterknoten** (T047) anlegen. Wieder führt ein **Wizard** durch die Schritte.

# Der Wizard

1. Enhancement Object öffnen (z. B. `ZENH_TOR`), Knoten wählen, Kontextmenü **Create Action**.
2. **Name und Beschreibung**, z. B. `ZENH_ROOT_DEMO_ACTION`.
3. **Details:**
   - **Implementierungsklasse**, z. B. `ZCL_ENH_A_ROOT_DEMO_ACTION`. Sie muss das Interface `/BOBF/IF_FRW_ACTION` implementieren.
   - **Action Cardinality**: auf wie viele Knoteninstanzen die Action je Aufruf wirkt (siehe unten).
   - **Parameter Structure** (optional): für einen zusätzlichen Importparameter. Doppelklick führt nach SE11; die DDIC-Struktur darf auch tief sein.
4. **Action can be enhanced** setzen, wenn an dieser Action später Pre-/Post-Action-Enhancements oder Action Validations möglich sein sollen (T049, T050).
5. **Complete**.
6. Logik in der Implementierungsklasse programmieren (Doppelklick in den Action-Details).

# Kardinalität

| Wert in U20 | Kardinalität | Bedeutung |
|---|---|---|
| `0` | Static Action (No Node Instances) | arbeitet auf keiner Knoteninstanz |
| `1` | Single Node Instance | genau eine Instanz je Aufruf |
| `2` | Multiple Node Instances | eine oder mehrere Instanzen |

Die Werte stammen aus der Domäne `/BOBF/CONF_ACT_CARDINALITY` (Feld `ACT_CARDINALITY` in `/BOBF/ACT_LIST`).

# In U20 nachsehen

Alle Actions stehen in `/BOBF/ACT_LIST`. Eigene Actions haben dort die Kategorie `ACT_CAT` = `0` "Object-Specific Action" (Domäne `/BOBF/ACT_CAT`). Beispiele an der TOR-Root im Enhancement Object `YENH_TOR`:

| Action | Klasse | Parameter |
|---|---|---|
| `YTM_A_SET_EXM_IN_EXECUTION` | `YCL_TM_A_SET_EXECUTION_STATUS` | `YTM_S_SET_EXECUTION_STATUS` |
| `YTM_A_TMOS_MODIFY` | `YCL_TM_A_TMOS_MODIFY_TOR` | `YTM_S_TMOS_MODIFY_TOR` |

Beide mit Kardinalität `1` und nicht als erweiterbar markiert (`EXTENDIBLE` leer). Am Transportbedarf (`ZENH_HRO_TRQ`) gibt es z. B. `ZHRO_PARA_UPDATE` mit Kardinalität `2`.

Woher kommt das Interface? Laut `SEOMETAREL` erben die Y/Z-Klassen von `/BOBF/CL_LIB_A_SUPERCLASS`, und diese implementiert `/BOBF/IF_FRW_ACTION`.

Zum Vergleich die Standard-Action `ASSIGN_TSP` der TOR: Klasse `/SCMTMS/CL_TOR_A_SET_TSP`, Parameter `/SCMTMS/S_TOR_ROOT_A_ASGN_TSP`, Kardinalität `2`, `EXTENDIBLE` = `X`.

:::pitfall
Nicht jede Zeile in `/BOBF/ACT_LIST` ist eine fachliche Action. Der Unterknoten `Z_KEK_TEST` (T047) hat dort z. B. `CREATE_Z_KEK_TEST`, `UPDATE_`, `DELETE_`, `VALIDATE_`, `SAVE_` mit den Kategorien 5, 4, 6, 7, 8 und ohne eigene Klasse. Eigene Actions erkennt man an `ACT_CAT` = `0`.
:::

:::pitfall
"Action can be enhanced" entscheidet, ob an der neuen Action später Pre-/Post-Enhancements und Action Validations möglich sind. Wer das will, setzt das Flag beim Anlegen.
:::

# Quiz

:::quiz
Frage: Welches Interface muss die Implementierungsklasse einer Action implementieren?
- [x] `/BOBF/IF_FRW_ACTION`
- [ ] `/BOBF/IF_FRW_VALIDATION`
- [ ] `/BOBF/IF_FRW_DETERMINATION`
:::

:::quiz
Frage: Welche Kardinalität wählt man für eine Action, die auf keiner Knoteninstanz arbeitet?
- [ ] Single Node Instance
- [ ] Multiple Node Instances
- [x] Static Action (No Node Instances)
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.6 "Creating Actions".
- U20 Mandant 510: `/BOBF/ACT_LIST` (YENH_TOR, ZENH_HRO_TRQ, `/SCMTMS/TOR` ASSIGN_TSP), `DD07T` zu `/BOBF/CONF_ACT_CARDINALITY` und `/BOBF/ACT_CAT`, `SEOMETAREL`.
- T044 Enhancement Object anlegen, T047 Eigener Unterknoten.

## Karte
Frage: Wozu dient eine Action in BOPF?
Antwort: Geschäftslogik explizit von außen auslösen.
Quelle: Enhancement Guide 3.3.6

## Karte
Frage: An welchen Knoten kann man eigene Actions anlegen?
Antwort: An erweiterbaren Standardknoten und an neuen Unterknoten.
Quelle: Enhancement Guide 3.3.6

## Karte
Frage: Wie startet man in der Enhancement Workbench den Action-Wizard?
Antwort: Im Enhancement Object den Knoten wählen, Kontextmenü Create Action.
Quelle: Enhancement Guide 3.3.6

## Karte
Frage: Welches Interface muss die Implementierungsklasse einer Action implementieren?
Antwort: `/BOBF/IF_FRW_ACTION`.
Quelle: Enhancement Guide 3.3.6

## Karte
Frage: Was legt die Action Cardinality fest?
Antwort: Auf wie viele Knoteninstanzen die Action je Aufruf wirkt.
Quelle: Enhancement Guide 3.3.6

## Karte
Frage: Welche drei Kardinalitäten gibt es, mit welchen Werten in U20?
Antwort: `0` Static Action (keine Instanz), `1` Single Node Instance, `2` Multiple Node Instances.
Quelle: Enhancement Guide 3.3.6; U20 Mandant 510 (DD07T /BOBF/CONF_ACT_CARDINALITY)

## Karte
Frage: Wofür gibt man einer Action eine Parameter Structure?
Antwort: Für einen zusätzlichen Importparameter; DDIC-Struktur in SE11, auch tief.
Quelle: Enhancement Guide 3.3.6

## Karte
Frage: Was erlaubt das Flag "Action can be enhanced"?
Antwort: Pre-/Post-Action-Enhancements und Action Validations an der neuen Action.
Quelle: Enhancement Guide 3.3.6

## Karte
Frage: In welcher Tabelle stehen BOPF-Actions, und woran erkennt man eine fachliche Action?
Antwort: `/BOBF/ACT_LIST`; `ACT_CAT` = `0` "Object-Specific Action".
Quelle: U20 Mandant 510 (/BOBF/ACT_LIST, DD07T /BOBF/ACT_CAT)

## Karte
Frage: Nenne eine eigene Action an der TOR-Root in U20 mit Klasse.
Antwort: `YTM_A_TMOS_MODIFY` in `YENH_TOR`, Klasse `YCL_TM_A_TMOS_MODIFY_TOR`, Parameter `YTM_S_TMOS_MODIFY_TOR`.
Quelle: U20 Mandant 510 (/BOBF/ACT_LIST)

## Karte
Frage: Wie kommen die Y/Z-Action-Klassen in U20 zum Interface `/BOBF/IF_FRW_ACTION`?
Antwort: Sie erben von `/BOBF/CL_LIB_A_SUPERCLASS`, die das Interface implementiert.
Quelle: U20 Mandant 510 (SEOMETAREL)

## Karte
Frage: Welche Klasse und welchen Parameter hat die Standard-Action `ASSIGN_TSP` der TOR?
Antwort: `/SCMTMS/CL_TOR_A_SET_TSP`, Parameter `/SCMTMS/S_TOR_ROOT_A_ASGN_TSP`; erweiterbar.
Quelle: U20 Mandant 510 (/BOBF/ACT_LIST)
