---
bereich: SAP TM > Technik
lektion: T006 BOBX lesen: Datenmodell, Aktionen, Determinationen, Validierungen, Queries
nummer: T006
stufe: 1
quellen: SAP TM 9.x Enhancement Guide (2017) Kap. 3.1.2, 3.1.3; U20 Mandant 510 (Tabelle /BOBF/OBM_NODE, Interface /SCMTMS/IF_TOR_C)
---

# Lernziel

Nach dieser Lektion kannst du in `BOBX` das Datenmodell eines Knotens lesen und die Arten von Aktionen, Determinationen, Validierungen und Queries unterscheiden.

# Das Datenmodell eines Knotens

Im Detail Browser zeigt jeder Knoten sein **Datenmodell**. Beispiel `ROOT` von `/SCMTMS/TOR` in U20:

| Eintrag | Bedeutung | Wert in U20 |
|---|---|---|
| kombinierte Struktur | Daten plus `KEY`, `PARENT_KEY`, `ROOT_KEY` | `/SCMTMS/S_TOR_ROOT_K` |
| Datenstruktur | die fachlichen Felder | `/SCMTMS/S_TOR_ROOT` |
| Tabellentyp | Tabelle der kombinierten Struktur | `/SCMTMS/T_TOR_ROOT_K` |
| Erweiterungs-Include | Platz für Kundenfelder | `/SCMTMS/INCL_EEW_TOR_ROOT` |
| Datenbanktabelle | Persistenz | `/SCMTMS/D_TORROT` |

Dazu kann ein Knoten eine **transiente Struktur** haben: Felder, die nur zur Laufzeit berechnet und nicht gespeichert werden. Beispiel: Knoten `STOP` mit `/SCMTMS/S_TOR_STOP_TR`.

```diagram
KEY : eigener Schlüssel | PARENT_KEY : Elternknoten | ROOT_KEY : ROOT-Instanz
> plus
Datenstruktur : fachliche Felder
> ergibt
kombinierte Struktur : z. B. /SCMTMS/S_TOR_ROOT_K
```

# Aktionen

Eine **Aktion** wird von außen ausgelöst. Sie bekommt die Schlüssel der Instanzen und optional **Parameter**. Eine **Kardinalität** legt fest, für wie viele Instanzen sie gilt.

Beispiele am `ROOT` von `/SCMTMS/TOR`: `CANCEL`, `CONFIRM`, `ADD_AVR_ITEM`, `CALC_TRANSPORTATION_CHARGES_IN`.

# Determinationen

Eine **Determination** setzt oder berechnet Werte. Der Guide unterscheidet:

- **transient**: berechnet nur Laufzeitfelder
- **persistent**: ändert Daten, die gespeichert werden

Sie läuft zu einem festen **Zeitpunkt**:

| Zeitpunkt | Wann |
|---|---|
| After Loading | nach dem Laden aus der Datenbank |
| Before Retrieve | vor dem Lesen |
| After Modify | nach einer Änderung |
| After Validation | nach den Validierungen |
| Before Save (Finalize) | vor dem Sichern, letzte Ableitungen |
| Before Save (Draw Numbers) | vor dem Sichern, Nummern ziehen |
| During Save | während des Sicherns |
| After Commit | nach dem Commit |
| After Failed Save Attempt | nach einem gescheiterten Sichern |

Beispiel am `ROOT` von `/SCMTMS/TOR`: `DET_ADMIN_DATA`.

# Validierungen

Eine **Validierung** prüft nur. Der Guide unterscheidet zwei Arten:

| Art | Prüft | Ergebnis |
|---|---|---|
| **Aktionsvalidierung** | ob eine Aktion erlaubt ist - auch die Framework-Aktionen Anlegen, Ändern, Löschen, Sichern | Aktion wird für fehlerhafte Instanzen nicht ausgeführt |
| **Konsistenzvalidierung** | ob die Daten konsistent sind; ausgelöst über Triggerknoten oder die Prüfaktion | Meldungen |

Beispiele am `ROOT` von `/SCMTMS/TOR` in U20: `VAL_ROOT_ACTION`, `VAL_ROOT_ALT_KEY`, `VAL_ROOT_NUMBER_RANGE`, `ROOT_NODE_CONSISTENCY`.

:::pitfall
Eine Validierung **ändert keine Daten**. Wer bei einer Prüfung gleich einen Wert korrigieren will, braucht eine Determination.
:::

# Queries

Eine **Query** sucht Instanzen. Sie hat eine **Parameterstruktur** für die Suchkriterien; das Ergebnis sind die **Schlüssel** der Treffer.

Beispiele am `ROOT` von `/SCMTMS/TOR`: `ROOT_ELEMENTS`, `FO_DATA_BY_ATTR`, `FU_DATA_BY_ATTR`, `PLANNING_ATTRIBUTES`, `QDB_TORID`.

:::important
Im Detail Browser steht bei jeder Aktion, Determination, Validierung und Query die **implementierende Klasse**. Dort beginnt man, wenn man wissen will, was genau passiert.
:::

# Im System

In U20 (Mandant 510):

- `BOBX`: `/SCMTMS/TOR`, Knoten `ROOT` - Datenmodell ablesen und mit der Tabelle oben vergleichen.
- Knoten `STOP`: die transiente Struktur suchen.
- Unter Knotenelemente > `ROOT` > Determinationen `DET_ADMIN_DATA` öffnen und den Zeitpunkt ablesen.

# Quiz

:::quiz
Frage: Welche drei technischen Felder enthält die kombinierte Struktur eines Knotens?
- [x] `KEY`, `PARENT_KEY`, `ROOT_KEY`
- [ ] `MANDT`, `KEY`, `TOR_ID`
- [ ] `KEY`, `NODE_KEY`, `BO_KEY`
:::

:::quiz
Frage: Welche Determination berechnet nur Laufzeitfelder?
- [x] transiente Determination
- [ ] persistente Determination
- [ ] Konsistenzvalidierung
:::

:::quiz
Frage: Was passiert, wenn eine **Aktionsvalidierung** für eine Instanz fehlschlägt?
- [ ] die Daten werden korrigiert
- [x] die Aktion wird für diese Instanz nicht ausgeführt
- [ ] das BO wird gesperrt
:::

# Quellen

- SAP TM 9.x Enhancement Guide (2017), Kap. 3.1.2 "Actions", "Determinations", "Validations", "Queries" und Kap. 3.1.3 "Business Object Detail Browser".
- U20 Mandant 510, gesehen am 03.12.2026: Datenmodell der Knoten `ROOT` und `STOP` (`/BOBF/OBM_NODE`), Konstanten in `/SCMTMS/IF_TOR_C` (`SC_ACTION`, `SC_DETERMINATION`, `SC_VALIDATION`, `SC_QUERY`).

## Karte
Frage: Aus welchen Teilen besteht die **kombinierte Struktur** eines BOPF-Knotens?
Antwort: Aus den technischen Schlüsseln `KEY`, `PARENT_KEY`, `ROOT_KEY` und der Datenstruktur mit den fachlichen Feldern.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.3

## Karte
Frage: Welche Datenbanktabelle und welches Erweiterungs-Include hat der Knoten `ROOT` von `/SCMTMS/TOR`?
Antwort: Tabelle `/SCMTMS/D_TORROT`, Erweiterungs-Include `/SCMTMS/INCL_EEW_TOR_ROOT`.
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_NODE`

## Karte
Frage: Was ist eine **transiente Struktur** an einem Knoten?
Antwort: Felder, die zur Laufzeit berechnet und nicht gespeichert werden. Beispiel: `/SCMTMS/S_TOR_STOP_TR` am Knoten `STOP`.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.3; U20 `/BOBF/OBM_NODE`

## Karte
Frage: Was ist der Unterschied zwischen **transienter** und **persistenter** Determination?
Antwort:
- transient: berechnet nur Laufzeitfelder
- persistent: ändert Daten, die gespeichert werden
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.2

## Karte
Frage: Nenne fünf Zeitpunkte, zu denen eine Determination laufen kann.
Antwort: After Loading, Before Retrieve, After Modify, After Validation, Before Save (Finalize), Before Save (Draw Numbers), During Save, After Commit, After Failed Save Attempt.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.2

## Karte
Frage: Welche zwei Arten von **Validierungen** gibt es?
Antwort:
- Aktionsvalidierung: prüft, ob eine Aktion erlaubt ist (auch Anlegen, Ändern, Löschen, Sichern)
- Konsistenzvalidierung: prüft die Daten, ausgelöst über Triggerknoten oder die Prüfaktion
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.2

## Karte
Frage: Was bekommt eine **Aktion** als Eingabe?
Antwort: Die Schlüssel der Instanzen und optional Parameter. Die Kardinalität legt fest, für wie viele Instanzen sie gilt.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.2

## Karte
Frage: Nenne drei Aktionen am `ROOT` von `/SCMTMS/TOR`.
Antwort: z. B. `CANCEL`, `CONFIRM`, `ADD_AVR_ITEM`, `CALC_TRANSPORTATION_CHARGES_IN`.
Quelle: U20 Mandant 510, Interface `/SCMTMS/IF_TOR_C`

## Karte
Frage: Nenne drei Queries am `ROOT` von `/SCMTMS/TOR`.
Antwort: z. B. `ROOT_ELEMENTS`, `FO_DATA_BY_ATTR`, `FU_DATA_BY_ATTR`, `PLANNING_ATTRIBUTES`, `QDB_TORID`.
Quelle: U20 Mandant 510, Interface `/SCMTMS/IF_TOR_C`

## Karte
Frage: Wo findet man in `BOBX`, welcher Code eine Determination umsetzt?
Antwort: Im Detail Browser bei der Determination: dort steht die implementierende Klasse.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.3
