---
bereich: SAP TM > Technik
lektion: T008 Das Konstanteninterface /SCMTMS/IF_TOR_C
nummer: T008
stufe: 1
quellen: U20 Mandant 510 (Interface /SCMTMS/IF_TOR_C, Tabelle /BOBF/OBM_OBJ)
---

# Lernziel

Nach dieser Lektion weißt du, was im Konstanteninterface eines BOs steht, wie es aufgebaut ist und warum man im Code nie feste Schlüssel schreibt.

# Wozu ein Konstanteninterface?

BOPF arbeitet intern mit **technischen Schlüsseln** (GUIDs) für das BO, jeden Knoten, jede Aktion, Assoziation usw. Damit niemand diese Schlüssel abtippen muss, erzeugt BOPF zu jedem BO ein **Konstanteninterface**. Für `/SCMTMS/TOR` heißt es `/SCMTMS/IF_TOR_C`.

Im Code schreibt man also nicht die GUID, sondern zum Beispiel `/scmtms/if_tor_c=>sc_node-root` oder `/scmtms/if_tor_c=>sc_association-root-item_tr`.

# Aufbau

Das Interface ist in U20 über 21.000 Zeilen lang. Es besteht aus Abschnitten (Konstantenstrukturen):

| Abschnitt | Inhalt |
|---|---|
| `SC_BO_KEY` | Schlüssel des BOs |
| `SC_BO_NAME` | Name des BOs: `/SCMTMS/TOR` |
| `SC_MODEL_VERSION` | Modellversion: `00000` |
| `SC_NODE` | Schlüssel jedes Knotens |
| `SC_NODE_ATTRIBUTE` | Feldnamen je Knoten |
| `SC_ASSOCIATION` | Assoziationen je Knoten |
| `SC_ACTION` | Aktionen je Knoten |
| `SC_DETERMINATION` | Determinationen je Knoten |
| `SC_VALIDATION` | Validierungen je Knoten |
| `SC_QUERY` | Queries je Knoten |
| `SC_ALTERNATIVE_KEY` | alternative Schlüssel je Knoten |

Daneben gibt es Abschnitte für Attribute von Aktionen, Assoziationen und Queries, für Gruppen und Knotenkategorien.

```diagram
/SCMTMS/IF_TOR_C : Konstanteninterface
> Abschnitt
SC_ASSOCIATION : Assoziationen
> Knoten
ROOT : Quellknoten
> Assoziation
ITEM_TR : Konstante mit GUID
```

# Beispiele aus U20

- `SC_NODE-ROOT` = `80E0ED0A0C021DDE8CE07DB5DFAD0818`. Genau dieser Wert steht in `/BOBF/OBM_OBJ` als Schlüssel des ROOT-Knotens von `/SCMTMS/TOR`.
- `SC_ALTERNATIVE_KEY-ROOT-TOR_ID`: Über diesen alternativen Schlüssel findet man eine Instanz über die Belegnummer statt über die GUID.
- `SC_NODE_ATTRIBUTE-ROOT`: enthält u. a. `TOR_ID`, `TOR_CAT`, `TOR_TYPE`, `CREATION_TYPE`.
- `SC_GROUP-TOR_VALIDATION`: eine Gruppe von Validierungen.

:::important
`SC_NODE` enthält nicht nur die eigenen Knoten, sondern auch Knoten **anderer BOs**, auf die `/SCMTMS/TOR` verweist, zum Beispiel `TRQ_ROOT` oder `LOCATION_ROOT`. Das sind Darstellungsknoten (siehe T005).
:::

:::pitfall
Schlüssel nie als GUID in den Code schreiben. Sie sind modellbezogen. Immer die Konstante aus dem Interface verwenden - dann prüft der Compiler auch, ob es die Aktion oder Assoziation überhaupt gibt.
:::

# Im System

In U20 (Mandant 510):

- ADT oder `SE24`: `/SCMTMS/IF_TOR_C` öffnen, nach `BEGIN OF SC_NODE` suchen und `ROOT`, `ITEM_TR`, `STOP` finden.
- Nach `BEGIN OF SC_ASSOCIATION` suchen, dann den Block `ROOT` - dort `ITEM_TR`, `STOP`, `BO_TRQ_ROOT`.
- `SE16`: `/BOBF/OBM_OBJ` mit Name `/SCMTMS/TOR` - Feld `ROOT_NODE_KEY` mit `SC_NODE-ROOT` vergleichen.

# Quiz

:::quiz
Frage: Wie heißt das Konstanteninterface des BOs `/SCMTMS/TOR`?
- [ ] `/SCMTMS/IF_TOR`
- [x] `/SCMTMS/IF_TOR_C`
- [ ] `/BOBF/IF_TOR_C`
:::

:::quiz
Frage: In welchem Abschnitt stehen die Schlüssel der Knoten?
- [ ] `SC_BO_KEY`
- [x] `SC_NODE`
- [ ] `SC_NODE_ATTRIBUTE`
:::

:::quiz
Frage: Wie spricht man im Code die Assoziation vom ROOT zu den Positionen an?
- [ ] mit der GUID als Literal
- [x] `/scmtms/if_tor_c=>sc_association-root-item_tr`
- [ ] `/scmtms/if_tor_c=>sc_node-item_tr`
:::

# Quellen

- U20 Mandant 510, gesehen am 03.12.2026: Interface `/SCMTMS/IF_TOR_C` (21.237 Zeilen; Abschnitte, `SC_BO_NAME`, `SC_MODEL_VERSION`, `SC_NODE`, `SC_ASSOCIATION`, `SC_ALTERNATIVE_KEY`, `SC_NODE_ATTRIBUTE`, `SC_GROUP`), Tabelle `/BOBF/OBM_OBJ` (`ROOT_NODE_KEY`).

## Karte
Frage: Wozu dient das **Konstanteninterface** eines BOPF-BOs?
Antwort: Es enthält die technischen Schlüssel (GUIDs) von BO, Knoten, Assoziationen, Aktionen usw. als Konstanten, damit man im Code keine GUIDs schreiben muss.
Quelle: U20 Mandant 510, Interface `/SCMTMS/IF_TOR_C`

## Karte
Frage: Nenne fünf Abschnitte von `/SCMTMS/IF_TOR_C`.
Antwort: z. B. `SC_BO_KEY`, `SC_NODE`, `SC_ASSOCIATION`, `SC_ACTION`, `SC_DETERMINATION`, `SC_VALIDATION`, `SC_QUERY`, `SC_ALTERNATIVE_KEY`, `SC_NODE_ATTRIBUTE`.
Quelle: U20 Mandant 510, Interface `/SCMTMS/IF_TOR_C`

## Karte
Frage: Was ist der Unterschied zwischen `SC_NODE` und `SC_NODE_ATTRIBUTE`?
Antwort:
- `SC_NODE`: Schlüssel der Knoten
- `SC_NODE_ATTRIBUTE`: Feldnamen je Knoten, z. B. `TOR_ID`, `TOR_CAT`
Quelle: U20 Mandant 510, Interface `/SCMTMS/IF_TOR_C`

## Karte
Frage: Wo steht der Wert von `SC_NODE-ROOT` außerdem?
Antwort: In `/BOBF/OBM_OBJ` als `ROOT_NODE_KEY` von `/SCMTMS/TOR`.
Quelle: U20 Mandant 510

## Karte
Frage: Wozu dient `SC_ALTERNATIVE_KEY-ROOT-TOR_ID`?
Antwort: Um eine TOR-Instanz über ihre Belegnummer (`TOR_ID`) statt über die GUID zu finden.
Quelle: U20 Mandant 510, Interface `/SCMTMS/IF_TOR_C`

## Karte
Frage: Warum enthält `/SCMTMS/IF_TOR_C-SC_NODE` auch `TRQ_ROOT` und `LOCATION_ROOT`?
Antwort: Das sind Darstellungsknoten für andere BOs, auf die `/SCMTMS/TOR` per Assoziation verweist.
Quelle: U20 Mandant 510, `/SCMTMS/IF_TOR_C`, `/BOBF/OBM_NODE`

## Karte
Frage: Warum soll man im Code die Konstanten statt GUIDs verwenden?
Antwort: GUIDs sind unlesbar und fehleranfällig. Mit der Konstante prüft der Compiler, ob Knoten, Aktion oder Assoziation existiert.
Quelle: U20 Mandant 510, Interface `/SCMTMS/IF_TOR_C`
