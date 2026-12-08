---
bereich: SAP TM > Technik
lektion: T014 Der BOPF Service Manager
nummer: T014
stufe: 1
quellen: Enhancement Guide TM 9.x Kap. 3.2.1; U20 Mandant 510 (/BOBF/IF_TRA_SERVICE_MANAGER, /BOBF/CL_TRA_SERV_MGR_FACTORY, /SCMTMS/CL_TOR_HELPER_ROOT)
---

# Lernziel

Nach dieser Lektion weißt du, wie ein Programm an den **Service Manager** eines Business Objects kommt, welche Methoden er hat und was er nicht kann.

# Wozu ein Service Manager?

Ein Programm, das ein BOPF-BO von außen benutzt (ein **Consumer**), greift über den **Service Manager** darauf zu. Mit ihm sucht, liest und ändert man Knoteninstanzen. Der Enhancement Guide (EG) zeigt das im Kapitel 3.2 mit dem BO Forwarding Order (`/SCMTMS/TRQ`); in U20 funktioniert es genauso für `/SCMTMS/TOR`.

# So holt man ihn

Die Klasse `/BOBF/CL_TRA_SERV_MGR_FACTORY` hat die statische Methode `get_service_manager`.

```abap
DATA(lo_srv_mgr) = /bobf/cl_tra_serv_mgr_factory=>get_service_manager(
                     /scmtms/if_tor_c=>sc_bo_key ).
```

| Teil | In U20 |
|---|---|
| Parameter | `iv_bo_key` vom Typ `/BOBF/OBM_BO_KEY` |
| Rückgabe | `eo_service_manager`, Typ `REF TO /BOBF/IF_TRA_SERVICE_MANAGER` |
| Ausnahme | `/BOBF/CX_FRW_CONTRCT_VIOLATION` |

Der BO-Schlüssel kommt aus dem Konstanteninterface (Lektion T008): `/scmtms/if_tor_c=>sc_bo_key`.

:::important
Die Factory legt den Service Manager je BO-Schlüssel **einmal** an und merkt ihn sich in der internen Tabelle `gt_service_manager`. Spätere Aufrufe für dasselbe BO lesen dort. Man kann `get_service_manager` also ohne Bedenken mehrfach aufrufen.
:::

Für ein BO, das als RAP-BO gekennzeichnet ist, löst `get_service_manager` eine Ausnahme aus.

# Die Methoden des Service Managers

Der EG nennt sechs Methoden. Das Interface in U20 hat mehr:

| Methode | Zweck | Lektion |
|---|---|---|
| `query` | Query ausführen, Schlüssel suchen | T015 |
| `retrieve` | Daten zu Schlüsseln lesen | T016 |
| `retrieve_by_association` | über eine Assoziation lesen | T017 |
| `convert_altern_key` | alternativen Schlüssel umwandeln | T018 |
| `retrieve_property` | Eigenschaften lesen | T019 |
| `modify` | anlegen, ändern, löschen | T020 |
| `do_action`, `check_action` | Aktion ausführen / prüfen | T022 |
| `check_consistency`, `check_and_determine` | Validierungen laufen lassen | |
| `retrieve_default_node_values`, `retrieve_default_action_param`, `retrieve_default_query_param` | Vorschlagswerte lesen | |
| `retrieve_code_value_set`, `get_new_key` | Wertemenge, neuer Schlüssel | |

:::pitfall
Der Service Manager hat **keine** Methode zum Sichern. `modify` ändert nur, gespeichert wird über den Transaction Manager (Lektion T021).
:::

# Ausnahme: nicht fangen

Fast jede Methode kann `/BOBF/CX_FRW_CONTRCT_VIOLATION` auslösen. Die Doku im Interface sagt dazu: Diese Ausnahme **nicht fangen**, sondern den aufrufenden Code korrigieren. Sie zeigt einen Programmierfehler (Vertragsverletzung), zum Beispiel einen falschen Knotenschlüssel.

# Beispiel aus dem TM-Standard

In `/SCMTMS/CL_TOR_HELPER_ROOT`, Methode `get_key_from_torid`, holt SAP den Service Manager genauso:

```abap
lo_srvmgr = /bobf/cl_tra_serv_mgr_factory=>get_service_manager(
              /scmtms/if_tor_c=>sc_bo_key ).
lo_srvmgr->convert_altern_key( ... ).
```

```diagram
Eigenes Programm : Consumer
> get_service_manager( sc_bo_key )
/BOBF/CL_TRA_SERV_MGR_FACTORY : Factory
> liefert REF TO /BOBF/IF_TRA_SERVICE_MANAGER
Service Manager : query, retrieve, modify ...
> liest und ändert
BO /SCMTMS/TOR
```

# Im System

In U20 (Mandant 510), in ADT oder SE80:

- Interface `/BOBF/IF_TRA_SERVICE_MANAGER` öffnen: alle Methoden mit Doku-Kommentaren (`"!`).
- Klasse `/BOBF/CL_TRA_SERV_MGR_FACTORY`, Methode `get_service_manager` und `_get_service_manager`: dort sieht man die Tabelle `gt_service_manager`.
- Klasse `/SCMTMS/CL_TOR_HELPER_ROOT`, Methode `get_key_from_torid`: ein echter Aufruf.

# Quiz

:::quiz
Frage: Womit bekommt man den Service Manager für `/SCMTMS/TOR`?
- [ ] `NEW /bobf/cl_tra_service_mgr( )`
- [x] `/bobf/cl_tra_serv_mgr_factory=>get_service_manager( /scmtms/if_tor_c=>sc_bo_key )`
- [ ] `/scmtms/if_tor_c=>get_service_manager( )`
:::

:::quiz
Frage: Welche Methode hat der Service Manager **nicht**?
- [ ] `retrieve_by_association`
- [ ] `convert_altern_key`
- [x] `save`
- [ ] `modify`
Erklärung: Gesichert wird über den Transaction Manager.
:::

:::quiz
Frage: Was tut man, wenn `/BOBF/CX_FRW_CONTRCT_VIOLATION` ausgelöst wird?
- [ ] mit `TRY ... CATCH` fangen und weitermachen
- [x] den aufrufenden Code korrigieren
- [ ] den Service Manager neu holen
:::

# Quellen

- SAP, Enhancement Guide TM 9.x (2017), Kapitel 3.2 und 3.2.1.
- U20 Mandant 510, gesehen am 03.12.2026: Interface `/BOBF/IF_TRA_SERVICE_MANAGER` (Methoden und Doku), Klasse `/BOBF/CL_TRA_SERV_MGR_FACTORY` (`get_service_manager`, `_get_service_manager`), Klasse `/SCMTMS/CL_TOR_HELPER_ROOT` (`get_key_from_torid`).

## Karte
Frage: Über welches Objekt greift ein Programm von außen auf ein BOPF-BO zu?
Antwort: Über den **Service Manager** (Interface `/BOBF/IF_TRA_SERVICE_MANAGER`).
Quelle: Enhancement Guide TM 9.x, Kap. 3.2.1; U20 Mandant 510

## Karte
Frage: Wie holt man den Service Manager für das BO `/SCMTMS/TOR`?
Antwort:
```abap
DATA(lo_srv_mgr) = /bobf/cl_tra_serv_mgr_factory=>get_service_manager(
                     /scmtms/if_tor_c=>sc_bo_key ).
```
Quelle: U20 Mandant 510, Klasse `/BOBF/CL_TRA_SERV_MGR_FACTORY`

## Karte
Frage: Welchen Parameter und welchen Rückgabewert hat `get_service_manager`?
Antwort:
- Parameter `iv_bo_key` (Typ `/BOBF/OBM_BO_KEY`)
- Rückgabe `eo_service_manager` (Typ `REF TO /BOBF/IF_TRA_SERVICE_MANAGER`)
Quelle: U20 Mandant 510, Klasse `/BOBF/CL_TRA_SERV_MGR_FACTORY`

## Karte
Frage: Legt `get_service_manager` bei jedem Aufruf einen neuen Service Manager an?
Antwort: Nein. Die Factory legt ihn je BO-Schlüssel einmal an und merkt ihn in der Tabelle `gt_service_manager`.
Quelle: U20 Mandant 510, `/BOBF/CL_TRA_SERV_MGR_FACTORY=>_get_service_manager`

## Karte
Frage: Welche 5 Service-Manager-Methoden dienen zum **Lesen**?
Antwort:
- `query`
- `retrieve`
- `retrieve_by_association`
- `convert_altern_key`
- `retrieve_property`
Quelle: U20 Mandant 510, Interface `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: Mit welchen Service-Manager-Methoden **ändert** man ein BO?
Antwort:
- `modify` (anlegen, ändern, löschen)
- `do_action` (Aktion ausführen)
Quelle: U20 Mandant 510, Interface `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: Kann man mit dem Service Manager sichern?
Antwort: Nein, er hat keine Methode `save`. Gesichert wird über den Transaction Manager.
Quelle: U20 Mandant 510, Interface `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: Wie soll man mit der Ausnahme `/BOBF/CX_FRW_CONTRCT_VIOLATION` umgehen?
Antwort: Nicht fangen, sondern den aufrufenden Code korrigieren.
Erklärung: Sie zeigt eine Verletzung des Aufrufvertrags, also einen Programmierfehler.
Quelle: U20 Mandant 510, Doku in `/BOBF/IF_TRA_SERVICE_MANAGER`

## Karte
Frage: Was macht `get_service_manager` bei einem BO, das als RAP-BO gekennzeichnet ist?
Antwort: Es löst eine Ausnahme aus.
Quelle: U20 Mandant 510, `/BOBF/CL_TRA_SERV_MGR_FACTORY=>get_service_manager`

## Karte
Frage: Wo findet man im TM-Standard einen einfachen Aufruf des Service Managers für `/SCMTMS/TOR`?
Antwort: Zum Beispiel in `/SCMTMS/CL_TOR_HELPER_ROOT`, Methode `get_key_from_torid`.
Quelle: U20 Mandant 510, Klasse `/SCMTMS/CL_TOR_HELPER_ROOT`
