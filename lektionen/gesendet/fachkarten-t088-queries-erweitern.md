---
bereich: SAP TM > Technik > BOPF
lektion: T088 Queries erweitern
nummer: T088
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 6.1; U20 Mandant 510 gesehen (11.12.2026)
---

# Lernziel

Du weißt, wie man Standard-Queries in TM um Selektions- und Ergebnisfelder erweitert: über die Query Enhancement Table, ohne die Query-Klasse zu ändern.

# Das Problem

Die BOBF Enhancement Workbench kann bestehende Standard-Queries **nicht erweitern**, nur neue anlegen. Für die drei Query-Arten gilt daher:

| Query-Art | Wie erweitern? |
|---|---|
| Node Attribute Query | nur über Erweiterungsfelder am Query-Knoten, kein QET-Eintrag |
| Custom Query | QET-Eintrag (Query Structure) |
| Generic Result Query | QET-Einträge (Query und Result Structure) plus Appends in DDIC |

# Superklasse und Query Enhancement Table

Die meisten TM-Queries mit Implementierung erben von **`/SCMTMS/CL_Q_SUPERCLASS`**. Sie implementiert `/BOBF/IF_FRW_QUERY` und baut zur Laufzeit ein optimiertes SELECT aus der Query-Struktur und der **Query Enhancement Table (QET) `/SCMTMS/C_QENH`**.

Ein QET-Eintrag sagt, woher ein zusätzliches Query-Attribut kommt: BO, Query-Knoten, Query-Name, Name des Query-Attributs, dazu der Knoten und das Attribut, auf dem gesucht wird. Optional kann die Quelle ein Knoten eines anderen BO oder eine Datenbanktabelle sein; dann braucht es Join-Attribute.

Gepflegt wird die QET mit dem Report **`/SCMTMS/MAINT_QUERY_ENH`** bzw. der Transaktion **`/SCMTMS/QUERY_ENH`**. Im Report wählt man Type of Query Enhancement (**Query Structure** oder **Result Structure**) und die Kategorie, dann F8 öffnet den passenden Pflegeview:

| View | für |
|---|---|
| `/SCMTMS/V_QENH1` | Query: Attribut desselben BO |
| `/SCMTMS/V_QENH2` | Query: Attribut eines anderen BO (XBO) |
| `/SCMTMS/V_QENH3` | Query: Attribut aus Tabelle |
| `/SCMTMS/V_QENH4` | Generic Result Query: Attribut desselben BO |
| `/SCMTMS/V_QENH5` | Generic Result Query: XBO |
| `/SCMTMS/V_QENH6` | Generic Result Query: aus Tabelle |

Statt des Reports kann auch das BAdI **`/SCMTMS/FRW_QUERY`** die Einträge per Code liefern, z. B. aus eigenen Tabellen. Seine Default-Implementierung liest `/SCMTMS/C_QENH`.

:::important Gleicher Knoten = kein Eintrag
Liegt das Erweiterungsfeld auf **dem Knoten, dem die Query zugeordnet ist**, braucht es keinen QET-Eintrag. Erst Felder auf anderen Knoten, anderen BOs oder Tabellen brauchen einen.
:::

# Beispiel 1: Custom Query

`PLANNING_ATTRIBUTES` am Root der Freight Order soll das Feld `ZENH_CHNG_DATE` des Erweiterungsknotens `ZENH_ROOT_SUBNODE` als Kriterium bekommen.

1. Report, Query Structure, Kategorie "Attribute of the same BO" -> `/SCMTMS/V_QENH1`.
2. Eintrag: BO `/SCMTMS/TOR`, Query Node `ROOT`, Query `PLANNING_ATTRIBUTES`, Attribute Node `ZENH_ROOT_SUBNODE`, Node Attribute und Query Attribute `ZENH_CHNG_DATE`. Der Name des Query Attribute darf vom Node Attribute abweichen; zur Laufzeit wird er darauf abgebildet.
3. Sichern, fertig.

:::pitfall Nicht mit /BOBF/TEST_UI testen
Das QET-Konzept ist nicht Teil von BOBF. Erweiterte Attribute erscheinen im Test-Tool `/BOBF/TEST_UI` nicht. Getestet wird mit einem eigenen Report, der über den Service Manager `query( )` mit den neuen Attributen ruft.
:::

# Beispiel 2: Generic Result Query

`FO_DATA_BY_ATTR` (Klasse `/SCMTMS/CL_TOR_Q_FO`; erbt in U20 über `/SCMTMS/CL_TOR_Q_SUPERCLASS` von `/SCMTMS/CL_Q_SUPERCLASS`) soll `ZENH_ENTRY_DATE` (Root) und `ZENH_CHNG_DATE` (Unterknoten) als Kriterium und im Ergebnis bekommen.

```diagram
QET Query Structure : V_QENH1, nur ZENH_CHNG_DATE
QET Result Structure : V_QENH4, nur ZENH_CHNG_DATE
Append an Filterstruktur : /SCMTMS/S_TOR_Q_FO, beide Felder
Append an Ergebnisstruktur : /SCMTMS/S_TOR_Q_FO_R, beide Felder
```

Die QET-Einträge erweitern die DDIC-Strukturen **nicht** automatisch. Die Appends legt man über `/BOBF/CONF_UI` an (BO, Query, dann Filter Structure bzw. Result Type).

`FO_DATA_BY_ATTR` liefert nur die Attribute, die im Parameter **`IT_REQUESTED_ATTRIBUTES`** stehen (Performance). Sie ist Datenlieferant der Freight-Order-POWL und gibt dort nur die sichtbar konfigurierten Felder zurück.

# Regeln für die Ergebnisstruktur

- Attribute ohne definierte Herkunft gehören zum Query-Knoten.
- **`DB_KEY`** muss das **erste** Attribut sein.
- Berechtigungsrelevante Attribute gehören in die Struktur; sonst kostet das Nachlesen Laufzeit.
- Steht nur `DB_KEY` drin, gilt `GET_RESULT_DATA` als redefiniert; dort liest man die übrigen Attribute.

# Eigene Logik in der Query-Klasse

PROTECTED-Methoden der Superklasse darf man redefinieren. Damit die Query erweiterbar bleibt, definiert man zusätzliche Attribute am besten in `GET_QUERY_ENHANCE_TABLE`.

Die weiteren Haken heißen in U20 anders als im Guide. `DO_QUERY` der Superklasse ruft sie in dieser Reihenfolge:

| Methode in U20 | Kommentar im Code | Parameter |
|---|---|---|
| `GET_QUERY_ENHANCE_TABLE` | Enhance-Tabelle holen (Unterklasse und BAdI) | `CT_QUERY_ENHANCE`, `CT_RESULT_ENHANCE` |
| `ADAPT_SELECTION_PARAMETERS` | Selektionsparameter anpassen und abtrennen | gibt `ET_SELECTION_PARAMETERS_EXT` zurück |
| `EXTEND_SELECT_CLAUSES` | Erweiterungen an den SELECT-Klauseln | `CT_ATTRIBUTES`, `CT_FROM`, `CT_WHERE` |
| `ADAPT_QUERY_RESULT` | Anpassungen nach der Query (Unterklasse oder BAdI) | `CT_DATA`, `CT_KEY`, `IT_SELECTION_PARAMETERS_EXT` |

:::pitfall Guide veraltet
Der Guide nennt `SPLIT_SELECTION_PARAMETERS`, `POST_KEY_FILTERING` und `EXTEND_RESULT_DATA`. Keine `/SCMTMS/`-Klasse in U20 hat Methoden mit diesen Namen. Nur `EXTEND_SELECT_CLAUSES` und `GET_QUERY_ENHANCE_TABLE` gibt es dort unter dem Namen aus dem Guide.
:::

# Kurz prüfen

:::quiz
Frage: Ein Erweiterungsfeld liegt am Root der Freight Order. Die Custom Query `PLANNING_ATTRIBUTES` hängt auch am Root. Was ist nötig, damit das Feld Suchkriterium wird?
- [x] nichts, es ist implizit verfügbar
- [ ] ein Eintrag in `/SCMTMS/V_QENH1`
- [ ] ein Eintrag in `/SCMTMS/V_QENH4`
:::

:::quiz
Frage: Warum erscheint ein per QET hinzugefügtes Query-Attribut nicht in `/BOBF/TEST_UI`?
- [ ] Die QET wird erst nach einem Transport wirksam.
- [x] Das QET-Konzept ist nicht Teil des BOBF-Frameworks.
- [ ] Das Test-Tool zeigt nur Node Attribute Queries.
:::

## Karte
Frage: Kann man mit der BOBF Enhancement Workbench eine Standard-Query in TM erweitern?
Antwort: Nein, sie kann nur neue Queries anlegen.
Quelle: Enhancement Guide 6.1.1

## Karte
Frage: Von welcher Superklasse erben die meisten TM-Queries mit eigener Implementierung?
Antwort: `/SCMTMS/CL_Q_SUPERCLASS`
Erklärung: Sie implementiert `/BOBF/IF_FRW_QUERY` und baut zur Laufzeit ein optimiertes SELECT.
Quelle: Enhancement Guide 6.1.1

## Karte
Frage: Wie heißt die Query Enhancement Table (QET) in TM?
Antwort: `/SCMTMS/C_QENH`
Quelle: Enhancement Guide 6.1.1

## Karte
Frage: Mit welchem Report bzw. welcher Transaktion pflegt man die Query Enhancement Table?
Antwort: Report `/SCMTMS/MAINT_QUERY_ENH`, Transaktion `/SCMTMS/QUERY_ENH`
Quelle: Enhancement Guide 6.1.2; U20 Mandant 510 gesehen (TSTC)

## Karte
Frage: Welcher QET-Pflegeview gilt für zusätzliche Query-Attribute desselben BO, welcher für Ergebnisattribute einer Generic Result Query desselben BO?
Antwort: Query: `/SCMTMS/V_QENH1`; Generic Result Query: `/SCMTMS/V_QENH4`
Quelle: Enhancement Guide 6.1.2

## Karte
Frage: Wann braucht ein Erweiterungsfeld keinen QET-Eintrag, um Suchkriterium einer Query zu werden?
Antwort: Wenn es auf dem Knoten liegt, dem die Query zugeordnet ist.
Quelle: Enhancement Guide 6.1.2, 6.1.4

## Karte
Frage: Wie erweitert man eine Standard-Node-Attribute-Query?
Antwort: Nur über Erweiterungsfelder am Query-Knoten; liegt die Suchstruktur als eigene Teilstruktur vor, kommt das Feld auch dorthin.
Quelle: Enhancement Guide 6.1.1, 6.1.2

## Karte
Frage: Welches BAdI liefert QET-Einträge per Code statt per Report?
Antwort: `/SCMTMS/FRW_QUERY`
Erklärung: Die Default-Implementierung liest `/SCMTMS/C_QENH`.
Quelle: Enhancement Guide 6.1.3

## Karte
Frage: Warum testet man eine per QET erweiterte Query nicht mit `/BOBF/TEST_UI`?
Antwort: Das QET-Konzept ist nicht Teil von BOBF; die neuen Attribute erscheinen dort nicht. Test per eigenem Report mit `query( )`.
Quelle: Enhancement Guide 6.1.4

## Karte
Frage: Welche 4 Schritte braucht es, um eine Generic Result Query um ein Feld eines Unterknotens als Kriterium und Ergebnis zu erweitern?
Antwort:
1. QET-Eintrag Query Structure
2. QET-Eintrag Result Structure
3. Append an die Filterstruktur
4. Append an die Ergebnisstruktur
Erklärung: Die QET erweitert die DDIC-Strukturen nicht automatisch.
Quelle: Enhancement Guide 6.1.5

## Karte
Frage: Welches Attribut muss an erster Stelle der Ergebnisstruktur einer Generic Result Query stehen?
Antwort: `DB_KEY`
Erklärung: Darüber verbindet die Query Ergebnis und Knoteninstanzen.
Quelle: Enhancement Guide 6.1.2

## Karte
Frage: Welcher Parameter von `query( )` muss bei `FO_DATA_BY_ATTR` alle Attribute enthalten, die zurückkommen sollen?
Antwort: `IT_REQUESTED_ATTRIBUTES`
Quelle: Enhancement Guide 6.1.5

## Karte
Frage: In welcher Methode der Query-Superklasse definiert man zusätzliche Attribute am besten, damit eine redefinierte Query erweiterbar bleibt?
Antwort: `GET_QUERY_ENHANCE_TABLE`
Quelle: Enhancement Guide 6.1.2

## Karte
Frage: Welche 4 Haken-Methoden ruft `/SCMTMS/CL_Q_SUPERCLASS` in U20 in `DO_QUERY` bzw. danach, in Reihenfolge?
Antwort:
1. `GET_QUERY_ENHANCE_TABLE`
2. `ADAPT_SELECTION_PARAMETERS`
3. `EXTEND_SELECT_CLAUSES`
4. `ADAPT_QUERY_RESULT`
Erklärung: Der Guide nennt stattdessen `SPLIT_SELECTION_PARAMETERS`, `POST_KEY_FILTERING`, `EXTEND_RESULT_DATA`; die gibt es in U20 nicht.
Quelle: U20 Mandant 510 gesehen (Quelltext `/SCMTMS/CL_Q_SUPERCLASS`, 11.12.2026)
