---
bereich: SAP TM > Technik
lektion: T068 Change Controller: Konzept und Laufzeit
nummer: T068
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 4.4.1-4.4.4
---

# Lernziel

Nach dieser Lektion weißt du, wie der Change Controller Änderungen an Frachtbelegen erkennt, welche Einstellungen am Belegtyp ihn steuern und wie synchrone und asynchrone Strategien laufen.

# Idee

Der **Change Controller** reagiert dynamisch auf Änderungen an Freight Orders, Freight Bookings, Freight Units und Service Orders. Alle beruhen auf dem BO **`/SCMTMS/TOR`**. Er erkennt die Änderung und legt fest, wie das System reagiert, z. B. andere Belege anpassen oder Toleranzen prüfen.

Er nutzt zwei bekannte Werkzeuge:
- **Process Controller Strategies** (T065-T067) für die Reaktion,
- **Conditions** (T057-T060) für Toleranzen und Strategiefindung.

# Konzept

Der Change Controller hört auf Änderungen an den **Triggering Nodes** von `/SCMTMS/TOR`:

| Knoten | Anlegen | Ändern | Löschen |
|---|:---:|:---:|:---:|
| `ROOT` | nein | ja | nein |
| `ITEM_TR` | ja | ja | nein |
| `STOP` | ja | ja | ja |
| `EXECUTIONINFORMATION` | ja | ja | nein |
| `HANDLING_CODE` | ja | ja | ja |
| `CC_CHG_TR` | ja | ja | nein |

```diagram
TOR-Instanz geändert : Triggering Node
DET_CALL_CHACO : Determination am Root, BEFORE_SAVE
FILL_TRANS_CHANGEINFO : Änderungen und Toleranzen in CC_CHG_TR
Strategie bestimmen : Determination Condition oder Default
synchron TOR_CHACOS | asynchron TOR_CHACO
```

# Einstellungen am Belegtyp

Am Frachtauftrags-, Frachtbuchungs-, Transportation-Unit-, Serviceauftrags- und Freight-Unit-Typ:

| Einstellung | Condition Type | Wirkung |
|---|---|---|
| Default Change Strategy | - | gilt ohne Findungs-Condition oder wenn sie nichts liefert |
| Change Strategy Determination Condition | `/SCMTMS/CC_TOR_STRAT` | wählt die Strategie je Situation |
| Quantity Tolerance Condition | `/SCMTMS/CC_QUAN_TOL` | Ergebnis `X` relevante Mengenänderung, leer nicht relevant |
| Date Tolerance Condition | `/SCMTMS/CC_DATE_TOL` | Ergebnis `1` kritisch, `2` unkritisch, leer keine Änderung |

:::important Ohne Toleranz-Condition
Ohne Quantity Tolerance Condition ist **jede** Mengenänderung relevant. Ohne Date Tolerance Condition ist **jede** Datums- oder Zeitänderung kritisch.
:::

Die Ergebnisse der Toleranz-Conditions gehen über die DADs `/SCMTMS/TOR_QUAN_UPD` und `/SCMTMS/TOR_DATE_UPD` in die Strategiefindung.

DADs für die Mengentoleranz: `/SCMTMS/TORQTYCHGWEI` (Gewicht kg), `/SCMTMS/TORQTYCHGVOL` (Volumen m3), `/SCMTMS/TORQTYCHGPCS` (Stück), `/SCMTMS/TOR_UTIL_CHG` (Auslastung, nicht für Freight Units). Abnahme negativ, Zunahme positiv.

**Beispiel:** Ein Speditionsauftrag ändert sich von 2.500 kg auf 2.510 kg. Ohne Toleranz bekommt die Freight Unit 2.510 kg. Mit einer Condition, die 10 kg als nicht relevant wertet, bleibt sie bei 2.500 kg.

# Beispiel aus dem Guide

- FO-Typ `ZCCD`: Default `DEF_CHACO`, Findung `ZENH_CC_DET`, Mengentoleranz `ZENH_QUAN_TOL_DET` (über 50 kg relevant), Datumstoleranz `ZENH_DATE_TOL_DET` (über 8000 Minuten kritisch, 4001-8000 unkritisch).
- Strategien `ZENH_CHAC1` bis `ZENH_CHAC7` mit Service `TOR_CHACO` und Standardmethoden wie `DEF_REACT`, `CHECK_CAPA`, `FIX_TOR`.
- Für Freight Units: Methode `REBUILD_FU` baut ungeplante, nicht fixierte Freight Units neu, wenn sich der Speditionsauftrag ändert.

# Laufzeit

1. `DET_CALL_CHACO` läuft bei `BEFORE_SAVE` (Finalize) und ruft die Aktion **`FILL_TRANS_CHANGEINFO`**: Datums- und Ortsänderungen (Date Tolerance), Mengenänderungen (Quantity Tolerance), neue Execution Events, Kundenerweiterungen. Ergebnis steht im transienten Knoten **`CC_CHG_TR`**.
2. Strategie bestimmen: Typ-Customizing lesen, Findungs-Condition mit den Attributen von `CC_CHG_TR` auswerten. Ohne Treffer gilt die Default-Strategie, aber nur, wenn wirklich eine Änderung in `CC_CHG_TR` steht.
3. Schlüssel werden nach Strategie und Änderungen gruppiert (Massenverarbeitung).

| | synchron | asynchron |
|---|---|---|
| Service | `TOR_CHACOS` | `TOR_CHACO` |
| Aufruf | FB `/SCMTMS/TOR_PROC_CHACO_STRAT` | FB `/SCMTMS/TOR_PROC_STRAT_UPD` (Update Task), ruft `/SCMTMS/TOR_PROC_STRAT_ASYNC` (Background Task) |
| Determination-Validation-Zyklus | läuft nicht | läuft (eigene Transaktion) |

:::pitfall Synchron mit Vorsicht
Synchrone Strategien bremsen den Benutzer, und BOPF führt für ihre Änderungen keine Determinations und Validations aus.
:::

Vor TM 9.0 liefen asynchrone Strategien bei `AFTER_COMMIT`; das wurde wegen Performance ersetzt.

# Quiz

:::quiz
Frage: Welche Determination startet den Change Controller?
- [ ] `DET_TRIGGER_STRATEGIES`
- [x] `DET_CALL_CHACO`
- [ ] `FILL_TRANS_CHANGEINFO`
Erklärung: `FILL_TRANS_CHANGEINFO` ist eine Aktion, die `DET_CALL_CHACO` aufruft.
:::

:::quiz
Frage: Was gilt ohne Quantity Tolerance Condition am Belegtyp?
- [x] Jede Mengenänderung ist relevant.
- [ ] Keine Mengenänderung ist relevant.
- [ ] Nur Änderungen über 10 kg sind relevant.
:::

:::quiz
Frage: Welcher Service steht für asynchrone Change-Controller-Strategien?
- [ ] `TOR_CHACOS`
- [x] `TOR_CHACO`
- [ ] `TOR_SAVE`
:::

# Quellen

- Enhancement Guide TM 9.x, 4.4 Change Controller, 4.4.1 bis 4.4.4

## Karte
Frage: Wofür ist der Change Controller in SAP TM?
Antwort: Er erkennt Änderungen an Belegen des BO `/SCMTMS/TOR` und legt fest, wie das System darauf reagiert.
Erklärung: Betrifft Freight Orders, Freight Bookings, Freight Units und Service Orders; Reaktion z. B. andere Belege anpassen oder Toleranzen prüfen.
Quelle: Enhancement Guide 4.4

## Karte
Frage: Welche 6 Triggering Nodes von `/SCMTMS/TOR` beobachtet der Change Controller?
Antwort:
- `ROOT`
- `ITEM_TR`
- `STOP`
- `EXECUTIONINFORMATION`
- `HANDLING_CODE`
- `CC_CHG_TR`
Quelle: Enhancement Guide 4.4.1

## Karte
Frage: Welche Determination startet den Change Controller und zu welchem Zeitpunkt?
Antwort: `DET_CALL_CHACO` am Root von `/SCMTMS/TOR`, Zeitpunkt `BEFORE_SAVE` (Finalize)
Quelle: Enhancement Guide 4.4.1 und 4.4.4

## Karte
Frage: Was macht die Aktion `FILL_TRANS_CHANGEINFO` im Change Controller?
Antwort: Sie ermittelt Datums-, Orts- und Mengenänderungen (mit den Toleranz-Conditions) und neue Execution Events und schreibt sie in den transienten Knoten `CC_CHG_TR`.
Erklärung: Kunden- und Partnererweiterungen werden dort ebenfalls ermittelt.
Quelle: Enhancement Guide 4.4.4

## Karte
Frage: Was steht im transienten TOR-Knoten `CC_CHG_TR`?
Antwort: Die vom Change Controller erkannten Änderungen mit Art und Werten.
Erklärung: Seine Attribute gehen über DADs in die Entscheidungstabelle der Strategiefindung.
Quelle: Enhancement Guide 4.4.4

## Karte
Frage: Welche 4 Change-Controller-Einstellungen pflegt man am Belegtyp (z. B. Frachtauftragstyp)?
Antwort:
- Default Change Strategy
- Change Strategy Determination Condition
- Quantity Tolerance Condition
- Date Tolerance Condition
Quelle: Enhancement Guide 4.4.2

## Karte
Frage: Wann nimmt der Change Controller die Default Change Strategy?
Antwort: Wenn keine Strategiefindungs-Condition zugeordnet ist oder sie zur Laufzeit keine Strategie liefert.
Erklärung: Sie läuft nur, wenn wirklich eine Änderung in `CC_CHG_TR` registriert ist.
Quelle: Enhancement Guide 4.4.2 und 4.4.4

## Karte
Frage: Welche Condition Types gehören zu den 3 Change-Controller-Conditions?
Antwort:
- Strategiefindung: `/SCMTMS/CC_TOR_STRAT`
- Mengentoleranz: `/SCMTMS/CC_QUAN_TOL`
- Datumstoleranz: `/SCMTMS/CC_DATE_TOL`
Quelle: Enhancement Guide 4.4.2

## Karte
Frage: Was gilt im Change Controller, wenn am Belegtyp keine Toleranz-Conditions gepflegt sind?
Antwort:
- jede Mengenänderung ist relevant
- jede Datums- oder Zeitänderung ist kritisch
Quelle: Enhancement Guide 4.4.2

## Karte
Frage: Welche Ergebnisse liefert die Date Tolerance Condition des Change Controllers?
Antwort:
- leer: keine Änderung
- `1`: kritische Änderung
- `2`: unkritische Änderung
Erklärung: Die Quantity Tolerance Condition liefert `X` (relevant) oder leer (nicht relevant).
Quelle: Enhancement Guide 4.4.2

## Karte
Frage: Über welche DADs gehen die Ergebnisse der Toleranz-Conditions in die Strategiefindung des Change Controllers?
Antwort:
- Menge: `/SCMTMS/TOR_QUAN_UPD`
- Datum: `/SCMTMS/TOR_DATE_UPD`
Quelle: Enhancement Guide 4.4.2

## Karte
Frage: Welche DAD liefert für die Mengentoleranz die Gewichtsänderung in kg?
Antwort: `/SCMTMS/TORQTYCHGWEI`
Erklärung: Daneben `/SCMTMS/TORQTYCHGVOL` (m3), `/SCMTMS/TORQTYCHGPCS` (Stück), `/SCMTMS/TOR_UTIL_CHG` (Auslastung, nicht für Freight Units). Abnahme negativ, Zunahme positiv.
Quelle: Enhancement Guide 4.4.2

## Karte
Frage: Worin unterscheiden sich die Change-Controller-Services `TOR_CHACOS` und `TOR_CHACO`?
Antwort:
- `TOR_CHACOS`: synchron, FB `/SCMTMS/TOR_PROC_CHACO_STRAT`, ohne Determination-Validation-Zyklus
- `TOR_CHACO`: asynchron, Update Task und Background Task, eigene Transaktion mit Determination-Validation-Zyklus
Quelle: Enhancement Guide 4.4.4

## Karte
Frage: Warum soll man synchrone Change-Controller-Strategien vorsichtig einsetzen?
Antwort: Der Benutzer muss auf die Strategie warten, und BOPF führt für ihre Änderungen keinen Determination-Validation-Zyklus aus.
Quelle: Enhancement Guide 4.4.4

## Karte
Frage: Welche Standardmethode einer Change-Controller-Strategie baut Freight Units nach einer Mengenänderung im Speditionsauftrag neu?
Antwort: `REBUILD_FU`
Erklärung: Baut ungeplante, nicht fixierte Freight Units neu.
Quelle: Enhancement Guide 4.4.3

## Karte
Frage: In welchen Feldern von `/SCMTMS/C_TORTY` stehen die 4 Change-Controller-Einstellungen eines Frachtbelegtyps?
Antwort:
- `DEF_CHACO_STRAT` Default Change Strategy
- `CHACO_CONDITION` Change Strategy Determination Condition
- `TOL_QUAN_CONDIT` Quantity Tolerance Condition
- `TOL_DATE_CONDIT` Date Tolerance Condition
Erklärung: In U20 steht an den Standardtypen meist `NO_ACTION` als Default-Strategie (z. B. FU-Typ `0001`, FO-Typ `1000`), am Typ `3001` `DEF_STRAT`.
Quelle: U20 Mandant 510 gesehen (11.12.2026)

## Karte
Frage: Welche Arten von Änderungen hält die Struktur `/SCMTMS/S_TOR_CCCHG` des Knotens `CC_CHG_TR` fest (Auswahl 5)?
Antwort:
- `CHG_QUANTITY` Menge
- `CHG_DATE` Datum
- `CHG_LOCATION` Ort
- `CHG_ITEM` Position
- `CHG_DG` Gefahrgut
Erklärung: Dazu Deltas wie `CHG_DATE_MAX_DELTA`, `CHG_QUAN_MAX_DELTA_WEI` und das Kundeninclude `/SCMTMS/INCL_EEW_TOR_CCCHG`.
Quelle: U20 Mandant 510 gesehen (11.12.2026)
