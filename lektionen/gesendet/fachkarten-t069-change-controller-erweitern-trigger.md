---
bereich: SAP TM > Technik
lektion: T069 Change Controller erweitern und Trigger-Konzept
nummer: T069
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 4.4.5-4.4.6; U20 Mandant 510 gesehen
---

# Lernziel

Nach dieser Lektion weißt du, an welchen drei Stellen man den Change Controller erweitert (Änderungen erkennen, darauf reagieren, Events auslösen) und wie das Trigger-Konzept Sperrprobleme später nachholt.

# Ausgangslage

Der transiente Knoten **`CC_CHG_TR`** (Struktur `/SCMTMS/S_TOR_CCCHG`) kennt schon viele Änderungsarten, z. B. `CHG_QUANTITY`, `CHG_DATE`, `CHG_LOCATION`, `EXEC_TOR_EVENT`. Kunden und Partner müssen aber oft auf andere oder zusätzliche Änderungen reagieren.

# 1. Änderungen erkennen: BAdI

Das BAdI **`/SCMTMS/TOR_CHACO_CHANGES_DET`** (Interface `/SCMTMS/IF_TOR_CC_CHANGES_DET`, Single Use) erweitert die Standardlogik, die Änderungen an TOR-Instanzen findet.

| Methode | Zweck |
|---|---|
| `DET_DATE_AND_LOC_CHANGES` | Datums- und Ortsänderungen erkennen und einstufen, erweitern oder ersetzen |
| `DET_QUANTITY_CHANGES` | Mengenänderungen erkennen und einstufen, erweitern oder ersetzen |
| `DET_CUSTOM_CHANGES` | eigene Änderungen in Erweiterungsfeldern von `CC_CHG_TR` ablegen |

Die Erweiterungsfelder kommen über das Extension Include **`EEW_TOR_CCCHG`** in den Knoten. In U20 endet `/SCMTMS/S_TOR_CCCHG` mit `include /scmtms/incl_eew_tor_ccchg`.

# 2. Reaktion erweitern

Hier greifen die bekannten Werkzeuge aus T057-T060 und T065-T067:

- eigene **DADs** im Customizing für die Erweiterungsfelder von `CC_CHG_TR`; damit eigene Conditions für Datums- und Mengentoleranz und für die Strategiefindung,
- eigene **Strategiemethoden** mit Service Type `TOR_CHACO` (asynchron) oder `TOR_CHACOS` (synchron),
- Standard- und eigene Methoden zu **neuen Strategien** dieser Service Types kombinieren.

# 3. Events auslösen

Der Change Controller kann Events auslösen, z. B. "Ausführung des Frachtauftrags verspätet". Das System kann dann z. B. eine Mail mit Alert an den Verantwortlichen schicken.

```diagram
Methode TOR_DELAY : HANDLE_DELAY_FROM_EXECUTION
> registriert
MT_ALERT_CAT_KEYS_MESS : TOR-Schlüssel je Alert-Kategorie und Messages
> danach in der Strategie
Methode CHACOALERT : CHACO_CREATE_ALERT
Alert Inbox : zuständiger Benutzer
```

Beide Methoden liegen in der Klasse **`/SCMTMS/CL_CHACO_METHODS`** (Importing `IO_METHPAR`, `IT_REQUEST`).

:::important Reihenfolge
Eigene Methoden, die Events auslösen sollen, müssen `MT_ALERT_CAT_KEYS_MESS` des Change Controller Request Object füllen. `CHACOALERT` muss in der Strategie **nach** diesen Methoden stehen, sonst wird nichts ausgelöst.
:::

# Trigger-Konzept

Das Trigger-Konzept lässt eine Aktion erfolgreich enden, auch wenn wegen **Sperren** nicht alle Operationen liefen. Die offene Arbeit wird später nachgeholt.

Beispiel aus dem Guide:

1. Mengenänderung im Speditionsauftrag (TRQ) ändert die Menge der Freight Unit.
2. Die Change Strategy `START_TEND` wird gefunden (Tendering neu starten).
3. Der zugeordnete Frachtauftrag ist gesperrt; das Tendering kann nicht sofort neu starten.
4. Der Trigger **`TOR_APPLY_CHACO_STRATEGY`** wird gesetzt.
5. Der Report **`/SCMTMS/PROCESS_TRIGGER_BGD`** versucht es periodisch erneut, bis `START_TEND` erfolgreich ist.

| Objekt | Rolle |
|---|---|
| `/SCMTMS/I_TRIG` | Trigger Registry Table: welche Trigger es gibt (Systemtabelle) |
| `/SCMTMS/CL_TRIG_HELPER` | Trigger nach Aktion oder Funktionsbaustein setzen |
| `/SCMTMS/D_TRIGHD` | Trigger Header Table: gesetzte Trigger mit Kontext (BO, Knoten, Instanz) |
| `/SCMTMS/PROCESS_TRIGGER_BGD` | Report: Trigger erneut ausführen, bei Erfolg Eintrag löschen |

Zwei Arten von Triggern: gesetzt durch **Action Calls** und durch **Function Module Calls**. Die Helferklasse hat dafür `SET_TRIGGER_FOR_ACTION` und `SET_TRIGGER_FOR_FUNCTION`. Beide prüfen die wegen Sperren gescheiterten Schlüssel und setzen den Trigger für diese.

```abap
CALL METHOD /scmtms/cl_trig_helper=>set_trigger_for_function
  EXPORTING
    it_key             = it_key
    it_failed_key      = lt_failed_key
    is_parameter       = is_parameter
    iv_trigger_id      = /scmtms/if_trig_c=>gs_c_trigger_id-tor_apply_chaco_strategy
    iv_function_module = /scmtms/if_tor_strat_const=>sc_fm_proc_strategy-chaco
    io_message         = lo_message2.
```

In U20 hat `TOR_APPLY_CHACO_STRATEGY` in `/SCMTMS/I_TRIG` die Klasse `/SCMTMS/CL_TRIG_CONTROL_FM` (BO `/SCMTMS/TOR`, Knoten `ROOT`); Aktions-Trigger wie `PROPAGATE_EXECUTION_INFO` nutzen `/SCMTMS/CL_TRIG_CONTROL_ACTION`.

:::pitfall Report einplanen
`/SCMTMS/D_TRIGHD` ist der Arbeitsvorrat des Reports. Ohne periodisch eingeplanten `/SCMTMS/PROCESS_TRIGGER_BGD` bleiben gesetzte Trigger liegen.
:::

# Quiz

:::quiz
Frage: Welche BAdI-Methode nimmt man, um eigene Änderungen in Erweiterungsfeldern von `CC_CHG_TR` abzulegen?
- [ ] `DET_QUANTITY_CHANGES`
- [x] `DET_CUSTOM_CHANGES`
- [ ] `DET_DATE_AND_LOC_CHANGES`
:::

:::quiz
Frage: Wo muss die Methode `CHACOALERT` in einer Change Strategy stehen?
- [ ] als erste Methode
- [x] nach den Methoden, die Events registrieren
- [ ] in einer eigenen Strategie
Erklärung: Sie löst die in `MT_ALERT_CAT_KEYS_MESS` registrierten Events aus.
:::

:::quiz
Frage: Welcher Report holt gesetzte Trigger nach?
- [x] `/SCMTMS/PROCESS_TRIGGER_BGD`
- [ ] `/SCMTMS/CL_TRIG_HELPER`
- [ ] `/SCMTMS/D_TRIGHD`
:::

# Quellen

- Enhancement Guide TM 9.x, 4.4.5 Enhancing the Change Controller, 4.4.6 The Trigger Concept
- U20 Mandant 510: `BADI_MAIN`, `/SCMTMS/S_TOR_CCCHG`, `/SCMTMS/I_TRIG`, `/SCMTMS/CL_CHACO_METHODS`

## Karte
Frage: Welches BAdI erweitert die Erkennung von Änderungen an TOR-Instanzen für den Change Controller?
Antwort: `/SCMTMS/TOR_CHACO_CHANGES_DET`
Erklärung: Interface `/SCMTMS/IF_TOR_CC_CHANGES_DET`, Single Use (U20).
Quelle: Enhancement Guide 4.4.5; U20 Mandant 510 gesehen (`BADI_MAIN`)

## Karte
Frage: Welche 3 Methoden hat das BAdI `/SCMTMS/TOR_CHACO_CHANGES_DET`?
Antwort:
- `DET_DATE_AND_LOC_CHANGES` Datums- und Ortsänderungen
- `DET_QUANTITY_CHANGES` Mengenänderungen
- `DET_CUSTOM_CHANGES` eigene Änderungen
Erklärung: Die ersten beiden können die Standardlogik erweitern oder ersetzen.
Quelle: Enhancement Guide 4.4.5

## Karte
Frage: Wie kommen eigene Felder in den Knoten `CC_CHG_TR`?
Antwort: Über das Extension Include `EEW_TOR_CCCHG` (in U20 `/SCMTMS/INCL_EEW_TOR_CCCHG` am Ende von `/SCMTMS/S_TOR_CCCHG`).
Erklärung: Gefüllt werden sie in `DET_CUSTOM_CHANGES`.
Quelle: Enhancement Guide 4.4.5; U20 Mandant 510 gesehen

## Karte
Frage: Mit welchen 3 Mitteln erweitert man die Reaktion des Change Controllers?
Antwort:
- eigene DADs für Erweiterungsfelder von `CC_CHG_TR` (für Toleranz- und Findungs-Conditions)
- eigene Strategiemethoden mit Service Type `TOR_CHACO` oder `TOR_CHACOS`
- neue Strategien aus Standard- und eigenen Methoden
Quelle: Enhancement Guide 4.4.5

## Karte
Frage: Was macht die Change-Controller-Methode `TOR_DELAY`?
Antwort: Sie registriert Verspätungs-Events: füllt `MT_ALERT_CAT_KEYS_MESS` mit TOR-Schlüsseln je Alert-Kategorie und Messages.
Erklärung: Implementiert in `/SCMTMS/CL_CHACO_METHODS` Methode `HANDLE_DELAY_FROM_EXECUTION`.
Quelle: Enhancement Guide 4.4.5

## Karte
Frage: Was muss eine eigene Change-Controller-Methode tun, damit sie Events auslösen kann?
Antwort: Die interne Tabelle `MT_ALERT_CAT_KEYS_MESS` des Change Controller Request Object füllen.
Quelle: Enhancement Guide 4.4.5

## Karte
Frage: Wofür ist die Change-Controller-Methode `CHACOALERT`, und wo steht sie in der Strategie?
Antwort: Sie löst die in `MT_ALERT_CAT_KEYS_MESS` registrierten Events aus; sie steht nach den Methoden, die Events registrieren.
Erklärung: Implementiert in `/SCMTMS/CL_CHACO_METHODS` Methode `CHACO_CREATE_ALERT`. Die Alerts erscheinen in der Alert Inbox der zuständigen Benutzer.
Quelle: Enhancement Guide 4.4.5

## Karte
Frage: Wozu dient das Trigger-Konzept des Change Controllers?
Antwort: Aktionen enden erfolgreich, auch wenn wegen Sperren nicht alle Operationen liefen; die offene Arbeit wird später per Trigger nachgeholt.
Quelle: Enhancement Guide 4.4.6

## Karte
Frage: In welcher Reihenfolge läuft das Guide-Beispiel zum Trigger-Konzept?
Antwort:
1. Mengenänderung im Speditionsauftrag ändert die Freight Unit.
2. Change Strategy `START_TEND` wird gefunden.
3. Zugeordneter Frachtauftrag ist gesperrt.
4. Trigger `TOR_APPLY_CHACO_STRATEGY` wird gesetzt.
5. `/SCMTMS/PROCESS_TRIGGER_BGD` wiederholt, bis `START_TEND` erfolgreich ist.
Quelle: Enhancement Guide 4.4.6

## Karte
Frage: Worin unterscheiden sich `/SCMTMS/I_TRIG` und `/SCMTMS/D_TRIGHD`?
Antwort:
- `/SCMTMS/I_TRIG`: Trigger Registry Table, definiert die Trigger (Systemtabelle).
- `/SCMTMS/D_TRIGHD`: Trigger Header Table, gesetzte Trigger mit Kontext (BO, Knoten, Instanzschlüssel).
Erklärung: `/SCMTMS/D_TRIGHD` ist der Arbeitsvorrat von `/SCMTMS/PROCESS_TRIGGER_BGD`.
Quelle: Enhancement Guide 4.4.6

## Karte
Frage: Was macht der Report `/SCMTMS/PROCESS_TRIGGER_BGD`?
Antwort: Er führt die Funktionen gesetzter Trigger erneut aus und löscht den Eintrag in `/SCMTMS/D_TRIGHD` bei Erfolg; er soll periodisch eingeplant werden.
Quelle: Enhancement Guide 4.4.6; U20 Mandant 510 gesehen

## Karte
Frage: Welche 2 Methoden der Klasse `/SCMTMS/CL_TRIG_HELPER` setzen Trigger?
Antwort:
- `SET_TRIGGER_FOR_ACTION` nach einer Aktion
- `SET_TRIGGER_FOR_FUNCTION` nach einem Funktionsbaustein
Erklärung: Beide prüfen die wegen Sperren gescheiterten Schlüssel und setzen den Trigger für diese. Man kann sie auch nach eigenen Aktionen und Funktionsbausteinen aufrufen.
Quelle: Enhancement Guide 4.4.6

## Karte
Frage: Welcher Trigger aus `/SCMTMS/I_TRIG` holt eine Change Strategy nach, und welche Klasse steuert ihn?
Antwort: `TOR_APPLY_CHACO_STRATEGY`, Klasse `/SCMTMS/CL_TRIG_CONTROL_FM` (BO `/SCMTMS/TOR`, Knoten `ROOT`).
Erklärung: Aktions-Trigger wie `PROPAGATE_EXECUTION_INFO` nutzen `/SCMTMS/CL_TRIG_CONTROL_ACTION`.
Quelle: Enhancement Guide 4.4.6; U20 Mandant 510 gesehen (`/SCMTMS/I_TRIG`)
