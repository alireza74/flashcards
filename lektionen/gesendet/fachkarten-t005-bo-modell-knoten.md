---
bereich: SAP TM > Technik
lektion: T005 Das BO-Modell: Knoten, Assoziationen, Knotentypen
nummer: T005
stufe: 1
quellen: SAP TM 9.x Enhancement Guide (2017) Kap. 3.1.2; U20 Mandant 510 (Interface /SCMTMS/IF_TOR_C, Tabelle /BOBF/OBM_NODE, Domäne /BOBF/OBM_NODE_TYPE)
---

# Lernziel

Nach dieser Lektion kannst du erklären, wie ein BO aus Knoten aufgebaut ist, was Assoziationen sind und welche Knotentypen es in BOPF gibt.

# Knoten

Ein BO besteht aus **Knoten**. Jeder Knoten ist eine Gruppe zusammengehöriger Daten, zum Beispiel der Kopf eines Belegs oder seine Positionen.

- Jedes BO hat genau **einen** obersten Knoten: `ROOT`.
- Die übrigen Knoten hängen in einem Baum darunter (**Kompositionsbaum**). Ein Kindknoten lebt nur zusammen mit seinem Elternknoten.
- Ein Knoten kann viele Instanzen haben, z. B. ein Frachtauftrag mehrere Positionen.

```diagram
ROOT : Kopf, z. B. Frachtauftrag
> Komposition
ITEM_TR : Positionen | STOP : Stopps
```

# Assoziationen

Eine **Assoziation** verbindet zwei Knoten. Laut Enhancement Guide ist sie:

- **direkt** (von einem Knoten zum anderen),
- **unidirektional** (nur in eine Richtung),
- **binär** (genau zwei Knoten).

Sie hat eine **Kardinalität** und kann **Parameter** haben. Assoziationen gibt es auch **zu anderen BOs**.

Beispiele am Knoten `ROOT` von `/SCMTMS/TOR` in U20: `ITEM_TR`, `STOP`, `ASSIGNED_FUS` und `BO_TRQ_ROOT`.

:::important
Die Komposition `ROOT` zu `ITEM_TR` ist selbst eine Assoziation. Wer in einem Programm von einem Frachtauftrag zu seinen Positionen kommen will, liest über diese Assoziation.
:::

# Knotentypen

BOPF kennt verschiedene Knotentypen (Domäne `/BOBF/OBM_NODE_TYPE` in U20):

| Typ | Text in U20 | Wofür |
|---|---|---|
| `N` | Standardknoten | normale Daten des BOs |
| `B` | Darstellungsknoten für Business-Objekt | zeigt auf den ROOT eines anderen BOs |
| `F` | Eigenschaftsknoten | Eigenschaften (z. B. ob ein Feld änderbar ist) |
| `L` | Sperrknoten | Sperren |
| `V` | Meldungsknoten | Meldungen |
| `S` | Statusknoten | Status |
| `D` | Delegierter Knoten | Knoten aus einem abhängigen Objekt |
| `Q` | Abfrageantwort-Umwandlungsknoten | Ergebnisaufbereitung von Queries |

# Der Darstellungsknoten (BO representation node)

Ein **Darstellungsknoten** (Typ `B`) steht im BO für den `ROOT` eines **anderen** BOs. So kann man über eine Assoziation in das andere BO springen.

Beispiel in U20: In `/SCMTMS/TOR` gibt es den Knoten `TRQ_ROOT` vom Typ `B`. Er verweist auf den `ROOT` von `/SCMTMS/TRQ`. Die Assoziation `BO_TRQ_ROOT` führt vom Frachtauftrag zu den Transportanfragen.

:::pitfall
`TRQ_ROOT` im BO `/SCMTMS/TOR` enthält **keine eigenen Daten**. Die Daten gehören zu `/SCMTMS/TRQ`.
:::

# Im System

In U20 (Mandant 510):

- `BOBX`: `/SCMTMS/TOR` öffnen, die Knotenstruktur unter `ROOT` aufklappen und `ITEM_TR` und `STOP` suchen.
- Unter Knotenelemente > `ROOT` > Assoziationen die Assoziation `BO_TRQ_ROOT` ansehen.
- `SE11`: Domäne `/BOBF/OBM_NODE_TYPE` - Festwerte.

# Quiz

:::quiz
Frage: Wie viele `ROOT`-Knoten hat ein BOPF-BO?
- [x] genau einen
- [ ] einen je Belegart
- [ ] beliebig viele
:::

:::quiz
Frage: Welche Eigenschaft hat eine BOPF-Assoziation laut Enhancement Guide?
- [ ] bidirektional
- [x] unidirektional
- [ ] verbindet beliebig viele Knoten
:::

:::quiz
Frage: Was ist `TRQ_ROOT` im BO `/SCMTMS/TOR`?
- [ ] der Kopf der Frachteinheit
- [x] ein Darstellungsknoten für den ROOT von `/SCMTMS/TRQ`
- [ ] eine Kopie der TRQ-Daten
:::

# Quellen

- SAP TM 9.x Enhancement Guide (2017), Kap. 3.1.2 "Nodes" und "Associations".
- U20 Mandant 510, gesehen am 03.12.2026: Konstanten in `/SCMTMS/IF_TOR_C` (`SC_NODE`, `SC_ASSOCIATION`), Knotentyp und Referenzknoten von `TRQ_ROOT` (`/BOBF/OBM_NODE`), Domäne `/BOBF/OBM_NODE_TYPE`.

## Karte
Frage: Was ist ein **Knoten** in einem BOPF-BO?
Antwort: Eine Gruppe zusammengehöriger Daten, z. B. Kopf oder Positionen. Ein Knoten kann viele Instanzen haben.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.2

## Karte
Frage: Wie sind die Knoten eines BOs angeordnet?
Antwort: Als Baum unter genau einem `ROOT`-Knoten (Kompositionsbaum). Kindknoten leben nur mit ihrem Elternknoten.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.2

## Karte
Frage: Welche drei Eigenschaften hat eine BOPF-**Assoziation** laut Enhancement Guide?
Antwort: direkt, unidirektional, binär. Dazu Kardinalität und optional Parameter.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.2

## Karte
Frage: Nenne vier Assoziationen am `ROOT` von `/SCMTMS/TOR`.
Antwort: `ITEM_TR`, `STOP`, `ASSIGNED_FUS`, `BO_TRQ_ROOT`.
Quelle: U20 Mandant 510, Interface `/SCMTMS/IF_TOR_C`

## Karte
Frage: Was bedeuten die BOPF-Knotentypen `N`, `B`, `L` und `V`?
Antwort:
- `N`: Standardknoten
- `B`: Darstellungsknoten für Business-Objekt
- `L`: Sperrknoten
- `V`: Meldungsknoten
Quelle: U20 Mandant 510, Domäne `/BOBF/OBM_NODE_TYPE`

## Karte
Frage: Was ist ein **Darstellungsknoten** (Typ `B`)?
Antwort: Ein Knoten, der im BO für den `ROOT` eines anderen BOs steht. Über ihn springt man per Assoziation in das andere BO. Er hat keine eigenen Daten.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.2; U20 `/BOBF/OBM_NODE`

## Karte
Frage: Wie kommt man im BO `/SCMTMS/TOR` zur Transportanfrage?
Antwort: Über die Assoziation `BO_TRQ_ROOT` zum Darstellungsknoten `TRQ_ROOT`, der auf den `ROOT` von `/SCMTMS/TRQ` zeigt.
Quelle: U20 Mandant 510, `/SCMTMS/IF_TOR_C`, `/BOBF/OBM_NODE`
