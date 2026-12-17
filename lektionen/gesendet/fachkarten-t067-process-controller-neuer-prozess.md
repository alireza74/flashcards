---
bereich: SAP TM > Technik
lektion: T067 Process Controller: neuer Prozess und Methodenparameter
nummer: T067
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 4.2.3 und 4.2.4
---

# Lernziel

Nach dieser Lektion kennst du die Teile eines eigenen Process-Controller-Prozesses (Service, Strukturen, Request-, Controller- und Method-Pool-Klasse) und kannst Methodenparameter pflegen und im Code lesen.

# Teil 1: Eigener Prozess

Ein eigener Prozess braucht Customizing und einen technischen Teil. Der Guide baut den Demo-Prozess `ZENHDEMO`.

```diagram
Define Service : ZENHDEMO
Strukturen : Request und Result, extern und intern
Request Object Class : erbt von /SCTM/CL_REQUEST
Controller Class : erbt von /SCTM/CL_CONTROLLER
Method Pool Class : Methoden der Prozessschritte
Strategie im Customizing, Test per Report
```

## Schritt 1: Service

SAP Transportation Management > SCM Basis > Process Controller > **Define Service**. Beispiel `ZENHDEMO` "Enhancement Demo Service".

## Schritt 2: Strukturen

Request- und Result-Strukturen, jeweils extern und intern, mit Tabellentypen. Die Request-Daten müssen enthalten, **welche Strategie** ausgeführt wird: Die externe Sicht `ZENH_S_DEMO_REQUEST` hat die Felder `STRATEGY` (`/SCTM/DE_STRATEGY`) und `REQUESTS`. Die internen Strukturen nutzen die Request-Objekte; in einfachen Prozessen dürfen sie den externen gleichen.

## Schritt 3: Request Object Class

Das Request-Objekt ist der **Container** für Request- und Result-Daten und prozessspezifische Optionen. Der Controller füllt es, PCF reicht es von Methode zu Methode. Es ist die generische Schnittstelle zwischen den Methoden einer Strategie.

- Name: `[namespace]CL_[process]_REQUEST`, erbt von **`/SCTM/CL_REQUEST`**
- Beispiel `ZENH_CL_DEMO_REQUEST` mit `MV_STRATEGY`, `MT_REQUESTS`, `MT_RESULTS`, `MO_MESSAGE_HANDLER`
- Konstruktor ruft `super->constructor( iv_request_id )`

## Schritt 4: Controller Class

Der Controller bildet die Eingabedaten auf interne Strukturen ab, erzeugt die Requests, startet PCF und bildet die Ergebnisse auf externe Strukturen ab.

- Name: `[namespace]CL_[process]_CONTROLLER`, erbt von **`/SCTM/CL_CONTROLLER`**
- `CREATE_REQUEST_OBJECTS` (privat): Strategiepuffer füllen (`fill_strategy_buffer`), Strategie prüfen (`check_strategy`, unbekannte werden übersprungen), Request-Objekt erzeugen, `assign_request_to_strategy`
- `EXECUTE_DETERMINATION` (öffentlich): der Einstieg von außen

```abap
create_request_objects( EXPORTING it_request_data = it_request_data
                        IMPORTING et_strategy_requests = lt_strategy_requests
                        CHANGING  mr_message = co_message_handler ).
clear_refill_attributes( it_input_methpar     = it_input_methpar
                         it_strategy_requests = lt_strategy_requests ).
start_perform_requests( IMPORTING et_bapiret2 = lt_bapiret2 ).
```

Danach liest der Controller aus jedem Request `MT_RESULTS` und übernimmt sie in `ET_RESULT`.

## Schritt 5: Method Pool Class

Enthält die Methoden, die zu Strategien kombiniert werden. Name `[namespace]CL_[process]_METHODS`, Beispiel `ZENH_CL_DEMO_METHODS`.

- Statische Methode `CAST_REQUEST`: castet den generischen Request auf den eigenen (`?=`, bei `cx_sy_move_cast_error` leer).
- Je Prozessschritt eine öffentliche Instanzmethode mit `IO_METHPAR` (`/SCTM/CL_METH_PARAMETER`) und `IT_REQUEST` (`/SCTM/TT_REQUEST`).

```abap
LOOP AT it_request INTO lo_request.
  lo_demo_request = cast_request( lo_request ).
  CHECK lo_demo_request IS NOT INITIAL.
  " Prozess ausführen: Daten aus dem Request, Ergebnis in den Request
ENDLOOP.
```

Eine Strategie darf Methoden aus **mehreren** Method-Pool-Klassen enthalten. So kombiniert man Standardmethoden mit Kundenmethoden aus einer eigenen Klasse.

## Schritt 6: Strategie und Test

Strategie im Customizing konfigurieren. Der Testreport `ZREP_PCF_DEMO_DIRECT` erzeugt den Controller, setzt die Strategie, füllt Beispieldaten und ruft `execute_determination`. Break-Points im Code zeigen den Ablauf im Debugger.

# Teil 2: Methodenparameter

Sind mehrere Strategien fast gleich und unterscheiden sich nur in einem kleinen Teil einer Methode, nimmt man **Methodenparameter**. Dieselbe Methode läuft dann je Strategie mit anderer Logik. Die Logik zum Parameter muss in der Methode programmiert sein.

| Schritt | IMG-Aktivität | Beispiel |
|---|---|---|
| 1 | Define Parameters | `ZENH_TEST` für Service `TOR_SAVE`, Datenelement `BOOLE_D` |
| 2 | Assign Parameters to a Method | an Methode `ZENH_CALC` |
| 3 | Assign Method Parameters to a Strategy | Wert True in Strategie `ZENH_TORSV` |

Lesen im Code:

```abap
lv_zenh_test = io_methpar->get_bool_par(
  iv_request_id = lo_tor_save_request->mv_id
  iv_method     = 'ZENH_CALC'
  iv_param      = 'ZENH_TEST' ).
```

Je nach Typ: `get_bool_par`, `get_float_par`, `get_int_par`, `get_string_par`.

# Quiz

:::quiz
Frage: Von welcher Klasse erbt die Request Object Class eines eigenen PCF-Prozesses?
- [x] `/SCTM/CL_REQUEST`
- [ ] `/SCTM/CL_CONTROLLER`
- [ ] `/SCMTMS/CL_CHACO_REQUEST`
:::

:::quiz
Frage: Welche Klasse startet die Ausführung von PCF und bildet die Ergebnisse auf externe Strukturen ab?
- [ ] Method Pool Class
- [x] Controller Class
- [ ] Request Object Class
:::

:::quiz
Frage: Wozu dienen Methodenparameter?
- [ ] die Reihenfolge der Methoden je Strategie ändern
- [x] dieselbe Methode in mehreren Strategien mit abweichender Logik nutzen
- [ ] neue Services anlegen
:::

# Quellen

- Enhancement Guide TM 9.x, 4.2.3 Using the Process Controller Framework for a new process
- Enhancement Guide TM 9.x, 4.2.4 Using Method Parameters

## Karte
Frage: Mit welcher IMG-Aktivität legt man einen neuen Process-Controller-Service an?
Antwort: Define Service (SAP Transportation Management > SCM Basis > Process Controller)
Quelle: Enhancement Guide 4.2.3

## Karte
Frage: Welche 3 Klassen baut man für einen eigenen Process-Controller-Prozess?
Antwort:
- Request Object Class
- Controller Class
- Method Pool Class
Quelle: Enhancement Guide 4.2.3

## Karte
Frage: Was ist das Request-Objekt im Process Controller Framework?
Antwort: Der Container für Request- und Result-Daten und prozessspezifische Optionen, der von Methode zu Methode gereicht wird.
Erklärung: Generische Schnittstelle zwischen den Methoden einer Strategie; der Controller füllt es.
Quelle: Enhancement Guide 4.2.3

## Karte
Frage: Von welchen Oberklassen erben Request Object Class und Controller Class eines PCF-Prozesses?
Antwort:
- Request: `/SCTM/CL_REQUEST`
- Controller: `/SCTM/CL_CONTROLLER`
Quelle: Enhancement Guide 4.2.3

## Karte
Frage: Welche 4 Aufgaben hat die Controller Class eines PCF-Prozesses?
Antwort:
1. Eingabedaten auf interne Strukturen abbilden
2. Requests erzeugen
3. Process Controller Framework starten
4. Ergebnisse auf externe Strukturen abbilden
Quelle: Enhancement Guide 4.2.3

## Karte
Frage: Was muss die externe Request-Struktur eines PCF-Prozesses außer den Daten enthalten?
Antwort: Die Strategie, die ausgeführt werden soll (Feld `STRATEGY`, Typ `/SCTM/DE_STRATEGY`).
Quelle: Enhancement Guide 4.2.3

## Karte
Frage: In welcher Reihenfolge ruft `EXECUTE_DETERMINATION` im Beispiel-Controller die Controller-Methoden?
Antwort:
1. `create_request_objects`
2. `clear_refill_attributes`
3. `start_perform_requests`
Erklärung: Danach übernimmt der Controller `MT_RESULTS` jedes Requests in `ET_RESULT`.
Quelle: Enhancement Guide 4.2.3

## Karte
Frage: Was passiert in `CREATE_REQUEST_OBJECTS` mit einer Anfrage, deren Strategie nicht existiert?
Antwort: Sie wird übersprungen (`check_strategy` liefert false, `CONTINUE`).
Quelle: Enhancement Guide 4.2.3

## Karte
Frage: Welche 2 Importparameter hat jede Methode einer PCF-Method-Pool-Klasse?
Antwort:
- `IO_METHPAR` Typ `REF TO /SCTM/CL_METH_PARAMETER`
- `IT_REQUEST` Typ `/SCTM/TT_REQUEST`
Quelle: Enhancement Guide 4.2.3

## Karte
Frage: Was fehlt in `CAST_REQUEST` der Method-Pool-Klasse?
```abap
TRY.
    ...
  CATCH cx_sy_move_cast_error.
    CLEAR ro_request.
ENDTRY.
```
Antwort: `ro_request ?= io_request.`
Erklärung: Castet den generischen Request `/SCTM/CL_REQUEST` auf den prozessspezifischen.
Quelle: Enhancement Guide 4.2.3

## Karte
Frage: Darf eine PCF-Strategie Methoden aus mehreren Method-Pool-Klassen enthalten?
Antwort: Ja. So kombiniert man Standardmethoden mit Kundenmethoden aus einer eigenen Kunden-Method-Pool-Klasse.
Quelle: Enhancement Guide 4.2.3

## Karte
Frage: Wann nutzt man im Process Controller Methodenparameter?
Antwort: Wenn ähnliche Strategien dieselbe Methode mit leicht abweichender Logik nutzen sollen.
Erklärung: Die Logik zum Parameter muss in der Methode programmiert sein.
Quelle: Enhancement Guide 4.2.4

## Karte
Frage: Welche 3 IMG-Aktivitäten braucht ein Methodenparameter im Process Controller, in Reihenfolge?
Antwort:
1. Define Parameters
2. Assign Parameters to a Method
3. Assign Method Parameters to a Strategy
Quelle: Enhancement Guide 4.2.4

## Karte
Frage: Wie liest eine PCF-Methode einen logischen Methodenparameter?
Antwort: `io_methpar->get_bool_par( iv_request_id = ... iv_method = ... iv_param = ... )`
Erklärung: Für andere Typen `get_float_par`, `get_int_par`, `get_string_par`.
Quelle: Enhancement Guide 4.2.4
