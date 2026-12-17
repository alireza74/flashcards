---
bereich: SAP TM > Technik
lektion: T065 Process Controller: Aufbau
nummer: T065
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 4.2 und 4.2.1
---

# Lernziel

Nach dieser Lektion kennst du das Process Controller Framework (PCF) und seine Bausteine Service, Method, Strategy, Parameter, Request und Application Class. Du kennst einige TM-Services, die PCF nutzen.

# Idee

Das **Process Controller Framework (PCF)** beschreibt einen Anwendungsprozess als **Folge von Methoden**. Jede Methode ist ein Prozessschritt. Eine solche Methodenfolge heißt **Strategy**.

Strategien werden im Customizing definiert, von SAP, Partnern und Kunden. Kunden können:
- eigene Methoden zu ganz neuen Strategien kombinieren,
- eigene Methoden in SAP-Standardstrategien einbauen und den Standard so erweitern.

# Die Bausteine

| Baustein | Bedeutung |
|---|---|
| **Service** | fasst Strategien und Methoden zusammen, die am selben Prozess arbeiten; trennt die Pflege sauber |
| **Method** | ein Prozessschritt; alle Methoden haben dieselbe Schnittstelle |
| **Method Pool** | alle Methoden, die ein Prozess für seine Strategien braucht; einer je Prozess |
| **Strategy** | Auswahl von Methoden aus dem Pool in Ausführungsreihenfolge |
| **Parameter** | steuert das Verhalten einer Methode, nicht die Reihenfolge |
| **Request** | eine fachliche Anforderung, z. B. "beste Route bestimmen"; kann Lösungen speichern |
| **Application Class** | Klasse, die die Methoden bereitstellt |

```diagram
Service : z. B. TOR_SAVE
Method Pool : alle Methoden des Service
Strategy : Auswahl und Reihenfolge der Methoden
Controller führt die Methoden aus : übergibt Parameter und Requests
```

:::important Gemeinsame Schnittstelle
Jede Methode bekommt ein Objekt mit Parametern und eine Liste voneinander unabhängiger Requests. Manche Methoden enthalten selbst Logik, andere kapseln vorhandene Funktionen.
:::

**Parameter** können unterschiedliche Werte haben: je Methode, in derselben Methode je Strategie und sogar je Request.

Die **Application Class** steht in der Methodendefinition. Darum kann der Controller die Methode dynamisch aufrufen. Ergebnisse einer Methode gehen mit den Requests an die folgenden Methoden oder werden extern gespeichert, wenn nur die aufrufende Anwendung sie braucht.

# TM-Services mit PCF (Auszug)

| Service | Zweck |
|---|---|
| `COPY_CONTR` | Copy Control |
| `DDD_DET` | Distance and Duration Determination |
| `GEO_DET` | Geo Coordinate Determination |
| `RG_DYNAMIC` / `RG_FIX` | Dynamic / Fixed Routing Guide |
| `TM_DG` | Dangerous Goods |
| `TM_INVOICE` | Invoicing |
| `TM_TSPS` | Carrier Selection |
| `TOR_CREATE` / `TOR_CHACO` / `TOR_DELETE` / `TOR_SAVE` | Change Controller beim Anlegen / Ändern / Löschen / Sichern (Freight Order) |
| `TOR_DSO` | Direct Shipment Options (Freight Order) |
| `VSR` / `VSR_INTER` | VSR Optimizer / Interactive Planning |

Der Guide nennt diese Liste ausdrücklich nur als Auszug.

# Quiz

:::quiz
Frage: Was ist im Process Controller Framework eine Strategy?
- [ ] eine einzelne Methode mit Parametern
- [x] eine Folge von Methoden aus dem Method Pool in Ausführungsreihenfolge
- [ ] ein Customizing-Eintrag am Frachtauftragstyp
:::

:::quiz
Frage: Was ändert ein PCF-Parameter?
- [ ] die Reihenfolge der Methoden
- [x] das Verhalten einer Methode
- [ ] den Method Pool
:::

:::quiz
Frage: Welcher PCF-Service gehört zum Sichern von Frachtaufträgen?
- [ ] `TOR_CHACO`
- [x] `TOR_SAVE`
- [ ] `COPY_CONTR`
:::

# Quellen

- Enhancement Guide TM 9.x, 4.2 Process Controller Strategies
- Enhancement Guide TM 9.x, 4.2.1 Relevant parts of the Process Controller

## Karte
Frage: Was ist das Process Controller Framework (PCF) in TM?
Antwort: Ein Framework, das einen Anwendungsprozess als Folge von Methoden (Strategy) im Customizing definiert.
Quelle: Enhancement Guide 4.2

## Karte
Frage: Was ist im Process Controller Framework eine Strategy?
Antwort: Eine Auswahl von Methoden aus dem Method Pool in der Reihenfolge, in der der Controller sie ausführt.
Quelle: Enhancement Guide 4.2.1

## Karte
Frage: Welche 2 Wege haben Kunden, um mit dem Process Controller Framework eigene Logik einzubringen?
Antwort:
- eigene Methoden zu ganz neuen Strategien kombinieren
- eigene Methoden in SAP-Standardstrategien aufnehmen
Quelle: Enhancement Guide 4.2

## Karte
Frage: Welche 6 Bausteine hat das Process Controller Framework?
Antwort:
- Service
- Method
- Strategy
- Parameter
- Request
- Application Class
Quelle: Enhancement Guide 4.2.1

## Karte
Frage: Was ist ein Service im Process Controller Framework?
Antwort: Die Zusammenfassung von Strategien und Methoden, die am selben Prozess arbeiten.
Erklärung: Trennt die Pflege der Prozesse sauber voneinander.
Quelle: Enhancement Guide 4.2.1

## Karte
Frage: Was ist ein Method Pool im Process Controller Framework?
Antwort: Alle Methoden, die ein Prozess braucht, um seine Strategien zu definieren; einer je Prozess.
Quelle: Enhancement Guide 4.2.1

## Karte
Frage: Was bekommt jede PCF-Methode über ihre gemeinsame Schnittstelle?
Antwort: Ein Objekt mit Parametern und eine Liste voneinander unabhängiger Requests.
Quelle: Enhancement Guide 4.2.1

## Karte
Frage: Worin unterscheiden sich im PCF ein Parameter und eine Strategy?
Antwort:
- Parameter: ändert das Verhalten einer Methode
- Strategy: legt fest, welche Methoden in welcher Reihenfolge laufen
Erklärung: Ein Parameter ändert nie die Reihenfolge; er kann je Methode, Strategie und Request andere Werte haben.
Quelle: Enhancement Guide 4.2.1

## Karte
Frage: Was ist ein Request im Process Controller Framework?
Antwort: Eine fachliche Anforderung an den Prozess, z. B. "beste Route bestimmen".
Erklärung: Der Controller gibt die Requests an die Methoden weiter; Requests können mögliche Lösungen speichern.
Quelle: Enhancement Guide 4.2.1

## Karte
Frage: Warum kann der Process Controller eine Methode dynamisch aufrufen?
Antwort: Weil die Methodendefinition den Namen der Application Class enthält, die die Methode bereitstellt.
Quelle: Enhancement Guide 4.2.1

## Karte
Frage: Wohin gehen die Ergebnisse einer PCF-Methode?
Antwort: Mit den Requests an die folgenden Methoden oder extern gespeichert, wenn nur die aufrufende Anwendung sie braucht.
Quelle: Enhancement Guide 4.2.1

## Karte
Frage: Welche 4 PCF-Services bilden den Change Controller für Frachtaufträge?
Antwort:
- `TOR_CREATE` Anlegen
- `TOR_CHACO` Ändern
- `TOR_DELETE` Löschen
- `TOR_SAVE` Sichern
Quelle: Enhancement Guide 4.2 (Servicetabelle)

## Karte
Frage: Wofür steht der PCF-Service `TM_TSPS`?
Antwort: TM Carrier Selection
Erklärung: Weitere Beispiele: `TM_DG` Dangerous Goods, `TM_INVOICE` Invoicing, `VSR` VSR Optimizer, `DDD_DET` Distance and Duration Determination.
Quelle: Enhancement Guide 4.2 (Servicetabelle)
