---
bereich: SAP TM > Technik
lektion: T041 Performance mit BOPF
nummer: T041
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.4.3; U20 Mandant 510 (/BOBF/IF_FRW_READ, /BOBF/IF_TRA_SERVICE_MANAGER, /BOBF/DET_LIST); T036, T039
---

# Lernziel

Nach dieser Lektion weißt du, warum BOPF-Code mit Massenaufrufen arbeiten muss, wie viele Determinations und Validations ein Knoten haben sollte und was für Property Determinations gilt.

# Wo das Problem meist liegt

Laut Enhancement Guide liegen die meisten Performance-Probleme in BOPF **nicht** am Framework, sondern an Code, der BOPF kritisch oder suboptimal nutzt. Der Guide nennt drei Themen: Massendaten, Anzahl der Determinations und Validations, Property Determinations.

# Massendaten: immer Massenaufrufe

BOPF kann Massenverarbeitung. Eigener BOPF-Code muss das nutzen und **ausschließlich Massenaufrufe** verwenden. Ideal ist: Die Anzahl der BOPF-Methodenaufrufe hängt **nicht** von der Anzahl der Knoteninstanzen ab.

Falsch (Retrieve im Loop, je Schlüssel ein Aufruf):

```abap
LOOP AT it_key INTO ls_key.
  CLEAR lt_key.
  APPEND ls_key TO lt_key.
  io_read->retrieve( EXPORTING iv_node = if_constant=>sc_node
                               it_key  = lt_key
                     IMPORTING et_data = lt_node ).
  ...
ENDLOOP.
```

Das überlastet das Framework mit unnötigen Aufrufen und verlangsamt dramatisch. Das gilt genauso für RetrieveByAssociation, Query und Action.

Richtig (ein Aufruf mit allen Schlüsseln, danach Loop über die Daten):

```abap
io_read->retrieve( EXPORTING iv_node = if_constant=>sc_node
                             it_key  = it_key
                   IMPORTING et_data = lt_node ).
LOOP AT lt_node ASSIGNING <ls_node>.
  ...
ENDLOOP.
```

Grundprinzip: Retrieve, RetrieveByAssociation, Query, Action oder Convert Alternative Key **zuerst mit allen Schlüsseln**, erst danach die Daten im Loop verarbeiten.

In U20 sind die Schnittstellen genau dafür gebaut: In `/BOBF/IF_FRW_READ` haben `RETRIEVE` und `RETRIEVE_BY_ASSOCIATION` den Parameter `IT_KEY` vom Typ `/BOBF/T_FRW_KEY` (eine Tabelle), `CONVERT_ALTERN_KEY` eine Index-Tabelle `IT_KEY`. Auch im Service Manager `/BOBF/IF_TRA_SERVICE_MANAGER` nehmen `RETRIEVE`, `DO_ACTION` und `CHECK_CONSISTENCY` Schlüsseltabellen, `QUERY` optional `IT_FILTER_KEY`.

:::pitfall
`IT_REQUESTED_ATTRIBUTES` bei `RETRIEVE` spart keine Lesearbeit: Laut Doku in U20 liest BOPF immer alle Attribute.
:::

# Determinations und Validations: so wenige wie möglich

Determinations und Validations ruft niemand direkt auf; das Framework führt sie je nach Zeitpunkt und Trigger aus (T036, T039). Jeder Aufruf kostet Overhead an Laufzeit und Speicher. Regeln des Guide:

- **So viele wie nötig, so wenige wie möglich.**
- **Nach Zeitpunkt bündeln:** möglichst eine Determination und eine Validation je Zeitpunkt. Beispiel: statt je Attribut eine eigene After-Modify-Determination eine einzige für alle Attribute.
- So arbeitet der TM-Standard seit TM 8.0, auf Basis von Performancetests.
- Ausnahmen: z. B. die Bibliotheks-Determinations `DET_DRAW_NUMBER` (Nummer ziehen) und `DET_ADMIN_DATA` (Verwaltungsdaten).
- Vor einer zweiten Determination oder Validation zum selben Zeitpunkt erst andere Möglichkeiten prüfen.
- **Genau eine Consistency- und eine Action-Validation je Knoten**, nicht je Prüfaspekt oder je Action eine eigene.

In U20 steht `DET_ADMIN_DATA` in `/BOBF/DET_LIST` bei der TOR dreimal (an verschiedenen Knoten), Kategorie `P`, Klasse `/BOFU/CL_LIB_D_ADMIN_DATA`; `DET_DRAW_NUMBER` gibt es mit Klasse `/SCMTMS/CL_BS_VD_DRAW_NUMBER`.

# Property Determinations

Dynamische Properties (z. B. ein Feld nur lesbar) werden **nur** durch Property Determinations ermittelt, registriert auf **Before Retrieve**. Sie dürfen nur Daten des Property-Knotens ändern. Alte Properties muss man vorher nicht löschen; Einträge im Puffer werden automatisch aktualisiert.

In U20 ist `DET_PROP_ROOT_BR` der TOR so eine Determination: Zeitpunkt `B` = Before Retrieve (T036).

# Quiz

:::quiz
Frage: Was ist laut Guide die häufigste Ursache für Performance-Probleme in BOPF?
- [ ] Das Framework selbst
- [x] Code, der BOPF suboptimal nutzt
- [ ] Zu große Datenbanktabellen
:::

:::quiz
Frage: Wie viele Consistency-Validations soll ein BO-Knoten laut Guide haben?
- [x] Genau eine
- [ ] Eine je Prüfaspekt
- [ ] Eine je Action
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.4.3 "Performance in the context of BOPF".
- U20 Mandant 510: Interfaces `/BOBF/IF_FRW_READ`, `/BOBF/IF_TRA_SERVICE_MANAGER`, Tabelle `/BOBF/DET_LIST`.
- T036 Determinations, T039 Konsistenz-Validations.

## Karte
Frage: Woran liegen laut Enhancement Guide die meisten Performance-Probleme in BOPF?
Antwort: Nicht am Framework, sondern an Code, der BOPF kritisch oder suboptimal nutzt.
Quelle: Enhancement Guide 3.4.3

## Karte
Frage: Was ist beim Massendaten-Thema in BOPF das Ideal?
Antwort: Die Anzahl der BOPF-Methodenaufrufe hängt nicht von der Anzahl der Knoteninstanzen ab; nur Massenaufrufe.
Quelle: Enhancement Guide 3.4.3

## Karte
Frage: Was ist falsch an einem `io_read->retrieve` in `LOOP AT it_key`?
Antwort: Je Schlüssel ein eigener Aufruf; das überlastet das Framework und verlangsamt dramatisch.
Quelle: Enhancement Guide 3.4.3

## Karte
Frage: Für welche BOPF-Aufrufe gilt die Regel "erst mit allen Schlüsseln, dann Loop"?
Antwort: Retrieve, RetrieveByAssociation, Query, Action und Convert Alternative Key.
Quelle: Enhancement Guide 3.4.3

## Karte
Frage: Welchen Typ hat `IT_KEY` bei `/BOBF/IF_FRW_READ~RETRIEVE`?
Antwort: `/BOBF/T_FRW_KEY`, eine Schlüsseltabelle.
Quelle: U20 Mandant 510

## Karte
Frage: Spart `IT_REQUESTED_ATTRIBUTES` bei `RETRIEVE` Lesearbeit?
Antwort: Nein, laut Doku in U20 liest BOPF immer alle Attribute.
Quelle: U20 Mandant 510 (/BOBF/IF_FRW_READ)

## Karte
Frage: Warum soll man möglichst wenige Determinations und Validations anlegen?
Antwort: Jeder Aufruf durch das Framework kostet Overhead an Laufzeit und Speicher.
Quelle: Enhancement Guide 3.4.3

## Karte
Frage: Wie bündelt man Determinations laut Guide?
Antwort: Nach Zeitpunkt, möglichst eine je Zeitpunkt; z. B. eine After-Modify-Determination für alle Attribute statt je Attribut eine.
Quelle: Enhancement Guide 3.4.3

## Karte
Frage: Welche Ausnahmen von "eine Determination je Zeitpunkt" nennt der Guide?
Antwort: Bibliotheks-Determinations wie `DET_DRAW_NUMBER` und `DET_ADMIN_DATA`.
Quelle: Enhancement Guide 3.4.3

## Karte
Frage: Welche Klasse steckt in U20 hinter `DET_ADMIN_DATA`?
Antwort: `/BOFU/CL_LIB_D_ADMIN_DATA`, Kategorie `P`; bei der TOR an drei Knoten.
Quelle: U20 Mandant 510 (/BOBF/DET_LIST)

## Karte
Frage: Wie viele Consistency- und Action-Validations soll ein BO-Knoten haben?
Antwort: Genau je eine; nicht je Prüfaspekt bzw. je Action eine eigene.
Quelle: Enhancement Guide 3.4.3

## Karte
Frage: Auf welchem Zeitpunkt laufen Property Determinations, und was dürfen sie ändern?
Antwort: Before Retrieve; nur die Daten des Property-Knotens.
Quelle: Enhancement Guide 3.4.3

## Karte
Frage: Muss eine Property Determination alte Properties vorher löschen?
Antwort: Nein, vorhandene Einträge im Puffer werden automatisch aktualisiert.
Quelle: Enhancement Guide 3.4.3
