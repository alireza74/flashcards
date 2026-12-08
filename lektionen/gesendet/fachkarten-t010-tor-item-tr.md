---
bereich: SAP TM > Technik
lektion: T010 Die Positionen eines TOR: Knoten ITEM_TR und Tabelle /SCMTMS/D_TORITE
nummer: T010
stufe: 1
quellen: U20 Mandant 510 (Tabelle /SCMTMS/D_TORITE, /BOBF/OBM_NODE, Festwerte zu ITEM_CAT)
---

# Lernziel

Nach dieser Lektion kannst du die Positionen eines TOR-Belegs in `/SCMTMS/D_TORITE` lesen, die Positionskategorien deuten und die Positionshierarchie erkennen.

# Der Knoten ITEM_TR

Der Knoten `ITEM_TR` enthält die **Positionen** eines TOR-Belegs. Er hängt direkt unter `ROOT`. Seine Daten liegen in der Tabelle **`/SCMTMS/D_TORITE`**.

Positionen sind nicht nur Waren: Auch das Fahrzeug, der Fahrer oder ein Container sind Positionen.

# Zwei Arten von "Eltern"

| Feld | Zeigt auf | Bedeutung |
|---|---|---|
| `PARENT_KEY` | den `ROOT` (`DB_KEY` in `/SCMTMS/D_TORROT`) | zu welchem Beleg die Position gehört |
| `ITEM_PARENT_KEY` | eine andere Position (`DB_KEY` in `/SCMTMS/D_TORITE`) | Hierarchie der Positionen untereinander |

:::pitfall
`PARENT_KEY` ist der BOPF-Elternknoten und zeigt immer auf den `ROOT`. Die fachliche Hierarchie (Produkt in Frachteinheit, Ware im Container) steht in `ITEM_PARENT_KEY`.
:::

# Wichtige Felder

| Feld | Bedeutung |
|---|---|
| `ITEM_ID` | Positionsnummer |
| `ITEM_CAT` | Positionskategorie |
| `ITEM_TYPE` | Positionsart |
| `ITEM_DESCR` | Beschreibung |
| `PRODUCT_ID` | Produkt |
| `GRO_WEI_VAL`, `GRO_WEI_UNI` | Bruttogewicht und Einheit |
| `GRO_VOL_VAL` | Bruttovolumen |
| `QUA_PCS_VAL` | Anzahl Packstücke |
| `SRC_STOP_KEY`, `DES_STOP_KEY` | Start- und Zielstopp |
| `RES_ID` | Ressource (z. B. Fahrzeug) |
| `ORIG_REF_BO`, `ORIG_REF_ROOT` | Herkunft der Position |

# Positionskategorien

Feld `ITEM_CAT`, Werte in U20 (Auswahl):

| Wert | Text |
|---|---|
| `PRD` | Produkt |
| `PKG` | Packstück |
| `TUR` | Container |
| `AVR` | Fahrzeugressource |
| `PVR` | Passive Fahrzeugressource |
| `FUR` | Frachteinheitswurzel |
| `DRI` | Fahrer |
| `EQI` | Equipment |
| `SRV` | Service |
| `TXT` | Text |

# Beispiele in U20

**Frachteinheit `4100011722`**: Die Position `FUR` (Frachteinheitswurzel) ist oben, darunter drei Produkte `PRD` (Positionen `10`, `20`, `30`). Die Produkte zeigen mit `ITEM_PARENT_KEY` auf die `FUR`-Position.

```diagram
ROOT : Frachteinheit 4100011722
> PARENT_KEY aller Positionen
FUR : Frachteinheitswurzel
> ITEM_PARENT_KEY
PRD 10 | PRD 20 | PRD 30
```

**Frachtauftrag `6100001693`**: hat nur eine Position, `AVR` (Fahrzeugressource) mit `ITEM_TYPE` `TRUC`. Waren sind ihm noch nicht zugeordnet.

:::important
Der Knoten `ITEM_TR` ist **nicht sperrbar** und hat in U20 eine eigene Pufferklasse `/SCMTMS/CL_BUF_SIMPLE_TORITEM`. Gesperrt wird über den `ROOT`.
:::

# Im System

In U20 (Mandant 510):

- `SE16`: `/SCMTMS/D_TORROT` mit `TOR_ID` = `4100011722` - `DB_KEY` notieren.
- `SE16`: `/SCMTMS/D_TORITE` mit `PARENT_KEY` = diesem `DB_KEY` - vier Positionen; `ITEM_CAT` und `ITEM_PARENT_KEY` vergleichen.
- Dasselbe für den Frachtauftrag `6100001693`.

# Quiz

:::quiz
Frage: Welches Feld zeigt bei einer Produktposition auf die **Frachteinheitswurzel**?
- [ ] `PARENT_KEY`
- [x] `ITEM_PARENT_KEY`
- [ ] `ORIG_REF_ROOT`
:::

:::quiz
Frage: Welche Positionskategorie hat das **Fahrzeug** in einem Frachtauftrag?
- [ ] `PRD`
- [ ] `TUR`
- [x] `AVR`
:::

:::quiz
Frage: Was bedeutet `ITEM_CAT` = `FUR`?
- [x] Frachteinheitswurzel
- [ ] Fahrer
- [ ] Packstück
:::

# Quellen

- U20 Mandant 510, gesehen am 03.12.2026: Tabellenfelder `/SCMTMS/D_TORITE` (`DD03L`), Knoten `ITEM_TR` (`/BOBF/OBM_NODE`: Pufferklasse, nicht sperrbar), Festwerte zu `ITEM_CAT`, Frachteinheit `4100011722`, Frachtauftrag `6100001693`.

## Karte
Frage: In welcher Tabelle liegen die Positionen eines TOR-Belegs?
Antwort: `/SCMTMS/D_TORITE` (Knoten `ITEM_TR`)
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_NODE`

## Karte
Frage: Was ist der Unterschied zwischen `PARENT_KEY` und `ITEM_PARENT_KEY` in `/SCMTMS/D_TORITE`?
Antwort:
- `PARENT_KEY`: zeigt auf den `ROOT`, also den Beleg
- `ITEM_PARENT_KEY`: zeigt auf eine andere Position (Positionshierarchie)
Quelle: U20 Mandant 510, Tabelle `/SCMTMS/D_TORITE`

## Karte
Frage: Was bedeuten die Positionskategorien `PRD`, `PKG`, `TUR` und `AVR`?
Antwort:
- `PRD`: Produkt
- `PKG`: Packstück
- `TUR`: Container
- `AVR`: Fahrzeugressource
Quelle: U20 Mandant 510, Festwerte zu `ITEM_CAT`

## Karte
Frage: Was bedeuten die Positionskategorien `FUR`, `DRI` und `PVR`?
Antwort:
- `FUR`: Frachteinheitswurzel
- `DRI`: Fahrer
- `PVR`: Passive Fahrzeugressource
Quelle: U20 Mandant 510, Festwerte zu `ITEM_CAT`

## Karte
Frage: Wie sieht die Positionsstruktur der Frachteinheit `4100011722` in U20 aus?
Antwort: Oben eine Position `FUR` (Frachteinheitswurzel), darunter drei Produkte `PRD` (`10`, `20`, `30`), die per `ITEM_PARENT_KEY` auf die `FUR`-Position zeigen.
Quelle: U20 Mandant 510, Tabelle `/SCMTMS/D_TORITE`

## Karte
Frage: Welche Positionen hat in U20 der Frachtauftrag `6100001693`?
Antwort: Nur eine: `AVR` (Fahrzeugressource) mit `ITEM_TYPE` `TRUC`.
Quelle: U20 Mandant 510, Tabelle `/SCMTMS/D_TORITE`

## Karte
Frage: Ist der Knoten `ITEM_TR` sperrbar?
Antwort: Nein. Gesperrt wird über den `ROOT`. `ITEM_TR` hat in U20 die eigene Pufferklasse `/SCMTMS/CL_BUF_SIMPLE_TORITEM`.
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_NODE`

## Karte
Frage: In welchen Feldern stehen Bruttogewicht und Start-/Zielstopp einer Position?
Antwort: `GRO_WEI_VAL` mit `GRO_WEI_UNI`; `SRC_STOP_KEY` und `DES_STOP_KEY`.
Quelle: U20 Mandant 510, Tabelle `/SCMTMS/D_TORITE`
