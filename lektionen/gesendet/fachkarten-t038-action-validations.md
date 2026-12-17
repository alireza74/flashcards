---
bereich: SAP TM > Technik
lektion: T038 Action-Validations
nummer: T038
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.7, 3.3.8; U20 Mandant 510 (/BOBF/IF_FRW_VALIDATION, /BOBF/IF_CONF_C, /BOBF/VAL_LIST, /BOBF/VAL_CONF, /BOBF/ACT_LIST); T022, T030
---

# Lernziel

Nach dieser Lektion weißt du, was eine Action-Validation ist, wann sie läuft, was ihre fehlgeschlagenen Schlüssel bewirken und wie du sie anlegst. Du findest die Action-Validations der Freight Order und ihre Actions in U20 und grenzt sie von Pre- und Post-Action-Enhancements ab.

# Was eine Action-Validation ist

Eine Action-Validation gehört zu einer bestimmten Action (T022). Sie enthält Prüflogik, die BOPF automatisch ausführt, wenn die Action aufgerufen wird, und zwar **bevor** die Action läuft. Sie beantwortet die Frage: Darf die Action für diese Instanzen ausgeführt werden?

Schlägt die Validation für Instanzen fehl, wird die Action **für genau diese Instanzen** nicht ausgeführt. Für die anderen läuft sie.

# Die Implementierungsklasse

Die Klasse implementiert `/BOBF/IF_FRW_VALIDATION`, dasselbe Interface wie Konsistenz-Validations (T039). Methoden in U20:

| Methode | Zweck |
|---|---|
| `CHECK_DELTA`, `CHECK` | optional (`DEFAULT IGNORE`); dürfen `ct_key` verkleinern |
| `EXECUTE` | Prüflogik |

```abap
METHODS execute
  IMPORTING is_ctx        TYPE /bobf/s_frw_ctx_val
            it_key        TYPE /bobf/t_frw_key
            io_read       TYPE REF TO /bobf/if_frw_read
  EXPORTING eo_message    TYPE REF TO /bobf/if_frw_message
            et_failed_key TYPE /bobf/t_frw_key
  RAISING   /bobf/cx_frw.
```

Anders als bei Determination und Action gibt es **kein `io_modify`**. Die Doku sagt: `EXECUTE` hat keinen ändernden Zugriff, sondern gibt Meldungen und die fehlgeschlagenen Schlüssel zurück.

Was `et_failed_key` bewirkt, hängt laut Doku von der Art der Validation ab:

- **Action-Validation:** Die Action wird für diese Instanzen nicht ausgeführt.
- **Konsistenz-Validation** in einer Gruppe, die das Sichern verhindert: Sichern wird verhindert, wenn `et_failed_key` nicht leer ist.
- **Konsistenz-Validation** in einer statusberechnenden Gruppe: Status "inconsistent" für diese Instanzen.

:::pitfall
Ohne Meldung in `eo_message` weiß der Benutzer nicht, warum die Action nicht lief. Meldungen wie in T023 anhängen.
:::

# Anlegen im Enhancement Workbench

Der Wizard gilt für erweiterbare Standard-Actions und für eigene Erweiterungs-Actions.

1. Enhancement Object öffnen, zur Action navigieren, im Kontextmenü **Create Action Validation**. Beispiel des Guide: Action `ZENH_ROOT_DEMO_ACTION` am Root der Freight Order im Enhancement Object `ZENH_TOR`.
2. Name und Beschreibung, z. B. `ZENH_ROOT_DEMO_ACTVAL`.
3. Implementierungsklasse, z. B. `ZCL_ENH_V_ROOT_DEMO_ACTVAL`.
4. **Complete**.
5. Logik in der Klasse implementieren (Doppelklick auf die Klasse).

Anders als bei Determinations fragt dieser Wizard keine Request Nodes ab: Auslöser ist der Aufruf der Action.

# In U20 nachsehen

- `/BOBF/IF_CONF_C=>sc_val_cat_action` = `1`, `sc_val_cat_object` = `2`.
- `/BOBF/VAL_LIST`: alle Validations mit `VAL_NAME`, `VAL_CAT`, `VAL_IMPACT`, `VAL_CLASS` (T030).
- `/BOBF/VAL_CONF`: Zuordnung `VAL_KEY` -> `ACT_KEY`; den Action-Namen liefert `/BOBF/ACT_LIST` (T022).

Action-Validations der TOR (`VAL_CAT` = `1`), Auswahl:

| Validation | Klasse |
|---|---|
| `VAL_ROOT_ACTION` | `/SCMTMS/CL_TOR_V_ACT` |
| `VAL_ITEM_TR_ACTION` | `/SCMTMS/CL_TOR_V_ACT` |
| `VAL_STOP_ACTION` | `/SCMTMS/CL_TOR_V_ACT` |
| `CHECK_POST_ACCRUALS` | `/SCMTMS/CL_TOR_V_ACCRUAL_DATA` |

`VAL_ROOT_ACTION` ist u. a. den Actions `CANCEL`, `COPY` und `CREATE_RECOVERY_ORDER` zugeordnet. Eine Klasse kann also mehrere Validations bedienen, eine Validation mehrere Actions.

# Abgrenzung: Pre- und Post-Action-Enhancement

Ein Pre- oder Post-Action-Enhancement erweitert eine **Standard-Action** um eigene Logik: Pre läuft automatisch vor der Action, Post danach. Die Parameterstruktur der Basis-Action wird mitgegeben. Die Klasse implementiert `/BOBF/IF_FRW_ACTION`, nicht das Validation-Interface. Beispiel des Guide: `ZENH_PRE_ASSIGN_TSP` an der Action `ASSIGN_TSP` des FO-Roots.

Merke: Action-Validation **prüft** und kann die Action verhindern; Pre-/Post-Action-Enhancement **führt eigene Logik aus**.

# Quiz

:::quiz
Frage: Eine Action-Validation liefert für 2 von 5 Instanzen fehlgeschlagene Schlüssel. Was passiert?
- [ ] Die Action läuft für keine Instanz.
- [x] Die Action läuft für die 3 anderen Instanzen.
- [ ] Die Action läuft für alle, mit Warnung.
:::

:::quiz
Frage: Welchen Parameter hat `EXECUTE` einer Validation nicht?
- [ ] `io_read`
- [ ] `et_failed_key`
- [x] `io_modify`
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.7 "Creating Action Validations", 3.3.8 "Creating Pre- and Post-Action Enhancements".
- U20 Mandant 510: Interface `/BOBF/IF_FRW_VALIDATION` (Signatur und Doku), `/BOBF/IF_CONF_C`, Tabellen `/BOBF/VAL_LIST`, `/BOBF/VAL_CONF`, `/BOBF/ACT_LIST`.
- T022 Do Action, T023 Nachrichtenkonzept, T030 Debugging.

## Karte
Frage: Was ist eine Action-Validation?
Antwort: Prüflogik zu einer bestimmten Action, die BOPF beim Aufruf der Action automatisch ausführt, bevor die Action läuft.
Quelle: Enhancement Guide 3.3.7

## Karte
Frage: Was passiert, wenn eine Action-Validation für einige Instanzen fehlschlägt?
Antwort: Die Action wird für diese Instanzen nicht ausgeführt, für die übrigen schon.
Quelle: Enhancement Guide 3.3.7; U20 Mandant 510, Doku `/BOBF/IF_FRW_VALIDATION`

## Karte
Frage: Welches Interface implementiert die Klasse einer Action-Validation?
Antwort: `/BOBF/IF_FRW_VALIDATION`
Quelle: Enhancement Guide 3.3.7; U20 Mandant 510

## Karte
Frage: Welche Parameter hat `EXECUTE` von `/BOBF/IF_FRW_VALIDATION`?
Antwort: `is_ctx` (`/BOBF/S_FRW_CTX_VAL`), `it_key`, `io_read`; zurück `eo_message`, `et_failed_key`. Kein `io_modify`.
Quelle: U20 Mandant 510, `/BOBF/IF_FRW_VALIDATION`

## Karte
Frage: Darf eine Validation Daten ändern?
Antwort: Nein. `EXECUTE` hat keinen ändernden Zugriff; sie gibt nur Meldungen und fehlgeschlagene Schlüssel zurück.
Quelle: U20 Mandant 510, Doku `/BOBF/IF_FRW_VALIDATION`

## Karte
Frage: Welche drei Wirkungen kann `et_failed_key` einer Validation laut Doku haben?
Antwort: Action-Validation: Action nicht ausgeführt. Konsistenz-Validation: Sichern verhindert bzw. Status "inconsistent", je nach Gruppe.
Quelle: U20 Mandant 510, Doku `/BOBF/IF_FRW_VALIDATION`

## Karte
Frage: Wie startet man im Enhancement Workbench das Anlegen einer Action-Validation?
Antwort: Im Enhancement Object zur Action navigieren, Kontextmenü "Create Action Validation".
Quelle: Enhancement Guide 3.3.7

## Karte
Frage: Für welche Actions kann man Action-Validations anlegen?
Antwort: Für erweiterbare Standard-Actions und für Erweiterungs-Actions.
Quelle: Enhancement Guide 3.3.7

## Karte
Frage: Welche Werte haben `sc_val_cat_action` und `sc_val_cat_object`?
Antwort: `1` und `2` (`/BOBF/IF_CONF_C`).
Quelle: U20 Mandant 510

## Karte
Frage: Wie findet man in U20, welchen Actions eine Action-Validation zugeordnet ist?
Antwort: `/BOBF/VAL_CONF` mit `VAL_KEY` liefert `ACT_KEY`; Namen dazu aus `/BOBF/ACT_LIST`.
Quelle: U20 Mandant 510

## Karte
Frage: Welche Klasse implementiert die TOR-Action-Validations `VAL_ROOT_ACTION` und `VAL_STOP_ACTION`?
Antwort: `/SCMTMS/CL_TOR_V_ACT`
Quelle: U20 Mandant 510, `/BOBF/VAL_LIST`

## Karte
Frage: Was unterscheidet ein Pre-Action-Enhancement von einer Action-Validation?
Antwort: Pre-Action-Enhancement führt eigene Logik vor einer Standard-Action aus (Interface `/BOBF/IF_FRW_ACTION`); die Action-Validation prüft nur und kann die Action verhindern.
Quelle: Enhancement Guide 3.3.7, 3.3.8

## Karte
Frage: Für welche Actions gibt es Pre- und Post-Action-Enhancements, und was bekommen sie?
Antwort: Nur für erweiterbare Standard-Actions; die Parameterstruktur der Basis-Action wird übergeben.
Quelle: Enhancement Guide 3.3.8
