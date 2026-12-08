---
bereich: SAP TM > Technik
lektion: T009 Der Kopf eines TOR: Knoten ROOT und Tabelle /SCMTMS/D_TORROT
nummer: T009
stufe: 1
quellen: U20 Mandant 510 (Tabelle /SCMTMS/D_TORROT, /BOBF/OBM_NODE, Domänen /SCMTMS/TOR_CATEGORY und Statusdomänen)
---

# Lernziel

Nach dieser Lektion kannst du den Kopf eines Frachtauftrags oder einer Frachteinheit in der Tabelle `/SCMTMS/D_TORROT` lesen und die wichtigsten Felder deuten.

# Kurz zum Frachtauftrag

Ein **Frachtauftrag** (Freight Order) ist der Beleg, mit dem ein Transport geplant und an einen Frachtführer vergeben wird. Eine **Frachteinheit** (Freight Unit) ist die Menge Ware, die zusammen transportiert wird. Beide stecken im BO `/SCMTMS/TOR` (siehe T002). Fachlich vertieft wird der Frachtauftrag ab P031.

# Der Knoten ROOT

Der Knoten `ROOT` ist der Kopf eines TOR-Belegs. Seine Daten liegen in der Tabelle **`/SCMTMS/D_TORROT`**.

:::important
`/SCMTMS/D_TORROT` hat kein Feld `PARENT_KEY` - der `ROOT` hat keinen Elternknoten. Der Schlüssel ist `DB_KEY` (die GUID der Instanz), dazu `MANDT`.
:::

# Wichtige Felder

| Feld | Bedeutung |
|---|---|
| `DB_KEY` | technischer Schlüssel der Instanz |
| `TOR_ID` | Belegnummer |
| `TOR_CAT` | Kategorie: `TO` Frachtauftrag, `FU` Frachteinheit, `BO` Frachtbuchung u. a. |
| `TOR_TYPE` | Belegart, z. B. `1000` |
| `CREATION_TYPE` | wie der Beleg entstanden ist |
| `MOVEMENT_CAT` | Bewegungsart |
| `TSPID` | Frachtführer |
| `MTR` | Transportmittel |
| `LIFECYCLE` | Lebenszyklusstatus |
| `EXECUTION` | Ausführungsstatus |
| `PLAN_STATUS_ROOT`, `DELIVERY`, `CONFIRMATION`, `SUBCONTRACTING`, `ARCHIVING` | weitere Status |
| `CREATED_BY`, `CREATED_ON` | angelegt von, am |

# Status

Der Status steht in mehreren Feldern. Zwei wichtige in U20:

| `LIFECYCLE` | Text |
|---|---|
| `00` | Entwurf |
| `01` | Neu |
| `02` | In Bearbeitung |
| `05` | Abgeschlossen |
| `10` | Storniert |

`EXECUTION` (Ausführungsstatus) hat u. a. `02` Nicht gestartet, `03` In Ausführung, `04` Ausgeführt, `07` Bereit für Transportausführung.

```diagram
/SCMTMS/D_TORROT : eine Zeile je Beleg
> TOR_CAT
TO : Frachtauftrag | FU : Frachteinheit | BO : Frachtbuchung
> TOR_TYPE
Belegart : z. B. 1000
```

# Beispiel in U20

Frachtauftrag `6100001693`:

- `TOR_CAT` = `TO`, `TOR_TYPE` = `1000`
- `LIFECYCLE` = `02` (In Bearbeitung), `EXECUTION` = `02` (Nicht gestartet)
- `TSPID` = `154` (Frachtführer)

:::pitfall
`TOR_CAT` und `TOR_TYPE` nicht verwechseln: `TOR_CAT` ist die feste Kategorie von SAP (`TO`, `FU`, ...), `TOR_TYPE` die im Customizing definierte Belegart.
:::

# Im System

In U20 (Mandant 510):

- `SE16`: `/SCMTMS/D_TORROT` mit `TOR_ID` = `6100001693` - Kategorie, Art und Status ablesen.
- Dieselbe Tabelle mit `TOR_CAT` = `FU` - nur Frachteinheiten.
- `SE11`: Feld `LIFECYCLE` - über das Datenelement zur Domäne und ihren Festwerten.

# Quiz

:::quiz
Frage: In welcher Tabelle liegen die Kopfdaten eines Frachtauftrags?
- [x] `/SCMTMS/D_TORROT`
- [ ] `/SCMTMS/D_TORITE`
- [ ] `/SCMTMS/D_TORSTP`
:::

:::quiz
Frage: Welcher `TOR_CAT` steht für die **Frachteinheit**?
- [ ] `TO`
- [x] `FU`
- [ ] `BO`
:::

:::quiz
Frage: Welcher `LIFECYCLE`-Wert bedeutet **Storniert**?
- [ ] `05`
- [x] `10`
- [ ] `00`
:::

# Quellen

- U20 Mandant 510, gesehen am 03.12.2026: Tabellenfelder `/SCMTMS/D_TORROT` (`DD03L`), Datenmodell des Knotens `ROOT` (`/BOBF/OBM_NODE`), Festwerte für Kategorie, Lebenszyklus- und Ausführungsstatus, Frachtauftrag `6100001693`.

## Karte
Frage: In welcher Tabelle liegt der Knoten `ROOT` von `/SCMTMS/TOR`?
Antwort: `/SCMTMS/D_TORROT`
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_NODE`

## Karte
Frage: Warum hat `/SCMTMS/D_TORROT` kein Feld `PARENT_KEY`?
Antwort: Der `ROOT` ist der oberste Knoten und hat keinen Elternknoten. Schlüssel ist `DB_KEY`.
Quelle: U20 Mandant 510, Tabelle `/SCMTMS/D_TORROT`

## Karte
Frage: Was ist der Unterschied zwischen `TOR_CAT` und `TOR_TYPE`?
Antwort:
- `TOR_CAT`: feste Kategorie von SAP, z. B. `TO` Frachtauftrag, `FU` Frachteinheit
- `TOR_TYPE`: im Customizing definierte Belegart, z. B. `1000`
Quelle: U20 Mandant 510, Tabelle `/SCMTMS/D_TORROT`

## Karte
Frage: In welchem Feld von `/SCMTMS/D_TORROT` steht der **Frachtführer**?
Antwort: `TSPID`
Quelle: U20 Mandant 510, Tabelle `/SCMTMS/D_TORROT`

## Karte
Frage: Welche Werte hat der **Lebenszyklusstatus** (`LIFECYCLE`) eines TOR?
Antwort: `00` Entwurf, `01` Neu, `02` In Bearbeitung, `05` Abgeschlossen, `10` Storniert.
Quelle: U20 Mandant 510, Festwerte zu `LIFECYCLE`

## Karte
Frage: Was bedeuten die Ausführungsstatus (`EXECUTION`) `02`, `03` und `04`?
Antwort:
- `02`: Nicht gestartet
- `03`: In Ausführung
- `04`: Ausgeführt
Quelle: U20 Mandant 510, Festwerte zu `EXECUTION`

## Karte
Frage: Welche Kategorie, Art und welchen Status hat in U20 der Frachtauftrag `6100001693`?
Antwort: `TOR_CAT` `TO`, `TOR_TYPE` `1000`, `LIFECYCLE` `02` (In Bearbeitung), `EXECUTION` `02` (Nicht gestartet).
Quelle: U20 Mandant 510, Tabelle `/SCMTMS/D_TORROT`
