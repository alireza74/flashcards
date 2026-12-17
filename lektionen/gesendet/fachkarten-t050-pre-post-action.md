---
bereich: SAP TM > Technik
lektion: T050 Pre- und Post-Action-Erweiterung
nummer: T050
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.7, 3.3.8; U20 Mandant 510 (/BOBF/ACT_LIST, DD07T, SEOMETAREL zu /ICR/TOR); T048, T049
---

# Lernziel

Nach dieser Lektion kannst du eine Standard-Action mit eigener Logik davor oder danach erweitern und findest solche Erweiterungen in U20.

# Eigene Logik vor oder nach einer Standard-Action

Will man eine **Standard-Action** nicht ersetzen, sondern **ergänzen**, legt man ein Pre- oder Post-Action-Enhancement an. Das geht nur an **erweiterbaren Standard-Actions** des Basisobjekts.

- **Pre-Action-Enhancement:** läuft automatisch durch das BOPF-Framework, **bevor** die Standard-Action ausgeführt wird.
- **Post-Action-Enhancement:** läuft automatisch, **nachdem** die Standard-Action ausgeführt wurde.

Hat die Standard-Action eine **Parameterstruktur**, bekommt auch das Enhancement diesen Parameter und kann ihn in seiner Logik nutzen.

Abgrenzung zu T049: Eine Action Validation **prüft** nur und verhindert die Action. Ein Pre-/Post-Enhancement ist selbst eine **Action-Logik** mit Klasse nach `/BOBF/IF_FRW_ACTION`.

# Der Wizard (Beispiel Pre, Post analog)

1. Enhancement Object öffnen, zur **Standard-Action** navigieren, Kontextmenü **Create Pre-Action Enhancement** (bzw. Post). Beispiel im Guide: `ASSIGN_TSP` an der Freight-Order-Root in `ZENH_TOR`.
2. **Name und Beschreibung**, z. B. `ZENH_PRE_ASSIGN_TSP`.
3. **Implementierungsklasse**, z. B. `ZCL_ENH_A_PRE_ASSIGN_TSP`. Sie muss `/BOBF/IF_FRW_ACTION` implementieren, wie eine Action.
4. **Complete**.
5. Logik in der Klasse programmieren.

In U20 ist `ASSIGN_TSP` als erweiterbar markiert (`EXTENDIBLE` = `X`) und hat den Parameter `/SCMTMS/S_TOR_ROOT_A_ASGN_TSP`. Ein Pre-Enhancement daran würde diesen Parameter also mitbekommen.

# In U20 nachsehen

Pre- und Post-Enhancements stehen wie Actions in `/BOBF/ACT_LIST`, erkennbar an der Kategorie (Domäne `/BOBF/ACT_CAT`):

| `ACT_CAT` | Bedeutung |
|---|---|
| `C` | Action Pre-Enhancement |
| `D` | Action Post-Enhancement |

Das Feld `BASE_ACTION_KEY` zeigt auf die erweiterte Standard-Action. Ein Beispiel von SAP selbst ist das Enhancement Object `/ICR/TOR` an der TOR-Root:

| Enhancement | Art | Standard-Action |
|---|---|---|
| `/ICR/PRE_MAWB_NR_DRAW` | Pre | `MAWB_NR_DRAW` |
| `/ICR/POST_MAWB_NR_DRAW` | Post | `MAWB_NR_DRAW` |
| `/ICR/POST_MAWB_NR_CHECK` | Post | `MAWB_NR_CHECK` |
| `/ICR/POST_UPDATE_ITEM_TR` | Post | `UPDATE_ITEM_TR` |

Pre und Post an `MAWB_NR_DRAW` nutzen dieselbe Klasse `/ICR/CL_TOR_A_ROOT_MAWB`; sie erbt von `/BOBF/CL_LIB_A_SUPERCLASS` und damit `/BOBF/IF_FRW_ACTION`. Kunden-Enhancement-Objects an TM-BOs haben in U20 keine Pre- oder Post-Enhancements.

:::pitfall
Pre-/Post-Enhancements gibt es laut Guide nur für **Standard-Actions** des Basisobjekts.
:::

:::pitfall
In `/BOBF/ACT_LIST` sehen Pre-/Post-Enhancements wie Actions aus. Unterscheiden über `ACT_CAT` (`C`/`D`) und `BASE_ACTION_KEY`.
:::

# Quiz

:::quiz
Frage: Wann läuft ein Post-Action-Enhancement?
- [ ] Bevor die Standard-Action läuft
- [x] Nachdem die Standard-Action ausgeführt wurde
- [ ] Nur wenn die Standard-Action fehlschlägt
:::

:::quiz
Frage: Woran erkennt man in `/BOBF/ACT_LIST` ein Pre-Action-Enhancement?
- [x] `ACT_CAT` = `C`, `BASE_ACTION_KEY` zeigt auf die Standard-Action
- [ ] `ACT_CAT` = `0`
- [ ] `EXTENDIBLE` = `X`
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.8 "Creating Pre- and Post-Action Enhancements".
- U20 Mandant 510: `/BOBF/ACT_LIST` (`ACT_CAT` C/D, `/ICR/TOR`, `/SCMTMS/TOR` ASSIGN_TSP und MAWB-Actions), `DD07T` zu `/BOBF/ACT_CAT`, `SEOMETAREL`.
- T048 Eigene Action, T049 Eigene Action-Validation.

## Karte
Frage: Wozu dient ein Pre- oder Post-Action-Enhancement?
Antwort: Es erweitert die Funktion einer bestimmten Standard-Action des Basisobjekts um eigene Logik davor oder danach.
Quelle: Enhancement Guide 3.3.8

## Karte
Frage: An welchen Actions kann man Pre-/Post-Action-Enhancements anlegen?
Antwort: Nur an erweiterbaren Standard-Actions.
Quelle: Enhancement Guide 3.3.8

## Karte
Frage: Wann läuft ein Pre-Action-Enhancement?
Antwort: Automatisch durch das BOPF-Framework, bevor die Standard-Action ausgeführt wird.
Quelle: Enhancement Guide 3.3.8

## Karte
Frage: Wann läuft ein Post-Action-Enhancement?
Antwort: Automatisch, nachdem die Standard-Action ausgeführt wurde.
Quelle: Enhancement Guide 3.3.8

## Karte
Frage: Bekommt ein Pre-/Post-Enhancement den Parameter der Standard-Action?
Antwort: Ja, wenn an der Standard-Action eine Parameterstruktur gepflegt ist.
Quelle: Enhancement Guide 3.3.8

## Karte
Frage: Welches Interface implementiert die Klasse eines Pre-Action-Enhancements?
Antwort: `/BOBF/IF_FRW_ACTION`, wie eine Action.
Quelle: Enhancement Guide 3.3.8

## Karte
Frage: Welches Beispiel nutzt der Guide für ein Pre-Action-Enhancement?
Antwort: `ZENH_PRE_ASSIGN_TSP` an der Action `ASSIGN_TSP` der Freight-Order-Root, Klasse `ZCL_ENH_A_PRE_ASSIGN_TSP`.
Quelle: Enhancement Guide 3.3.8

## Karte
Frage: Welche `ACT_CAT`-Werte haben Pre- und Post-Enhancements in `/BOBF/ACT_LIST`?
Antwort: `C` Action Pre-Enhancement, `D` Action Post-Enhancement.
Quelle: U20 Mandant 510 (DD07T /BOBF/ACT_CAT)

## Karte
Frage: Welches Feld in `/BOBF/ACT_LIST` zeigt auf die erweiterte Standard-Action?
Antwort: `BASE_ACTION_KEY`.
Quelle: U20 Mandant 510 (/BOBF/ACT_LIST)

## Karte
Frage: Nenne ein SAP-Beispiel für Pre und Post an derselben TOR-Action in U20.
Antwort: `/ICR/PRE_MAWB_NR_DRAW` und `/ICR/POST_MAWB_NR_DRAW` an `MAWB_NR_DRAW`, Klasse `/ICR/CL_TOR_A_ROOT_MAWB`.
Quelle: U20 Mandant 510 (/BOBF/ACT_LIST)

## Karte
Frage: Ist `ASSIGN_TSP` in U20 erweiterbar, und welchen Parameter hat sie?
Antwort: Ja (`EXTENDIBLE` = `X`), Parameter `/SCMTMS/S_TOR_ROOT_A_ASGN_TSP`.
Quelle: U20 Mandant 510 (/BOBF/ACT_LIST)

## Karte
Frage: Was unterscheidet ein Pre-Action-Enhancement von einer Action Validation?
Antwort: Die Validation prüft nur (Klasse nach `/BOBF/IF_FRW_VALIDATION`); das Pre-Enhancement ist Action-Logik (Klasse nach `/BOBF/IF_FRW_ACTION`).
Quelle: Enhancement Guide 3.3.7, 3.3.8
