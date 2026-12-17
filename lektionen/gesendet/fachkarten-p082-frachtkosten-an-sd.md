---
bereich: SAP TM > Prozess
lektion: P082 Frachtkosten an SD weiterberechnen
nummer: P082
stufe: 3
quellen: S4TM3 U5 L3 "Billing Freight Cost to SD"; SAP-Hilfe S/4HANA 2025 "Billing of Freight Costs - Integration with Transportation Management" und "Billing the Freight Cost in TM to a Customer in SD"
datum: 2026-12-11
---

# Lernziel

Du weißt, wie die verteilten Frachtkosten einer Freight Order in die SD-Faktura an den Kunden kommen, welches Customizing dafür nötig ist und wann es nicht geht.

# Worum es geht

Du verkaufst und lieferst selbst. Der Frachtführer stellt dir die Fracht in Rechnung, und du willst diese Kosten an den Kunden weitergeben. TM verteilt die Kosten der Freight Order auf die Lieferpositionen; die Faktura übernimmt den Betrag je Position.

```diagram
Kundenauftrag / Lieferung
TM: Freight Units
Freight Order : Frachtkosten des Frachtführers
Kostenverteilung : je Lieferposition
SD-Faktura : Konditionsart mit FCTM
```

Drei Prozesse greifen ineinander: **Freight Orders in TM**, **Preisfindung in SD**, **Fakturierung in SD**.

In der Faktura findest du die Kosten unter **Pricing Elements** bei der Frachtkonditionsart. Der Betrag entspricht dem in der Freight Order unter Cost Distribution > Distribution Items.

# Customizing in SD

1. **Kopiersteuerung Lieferung -> Faktura:** SD > Billing > Billing Documents > Maintain Copying Control for Billing Documents. Preisquelle (price source) auf `I` (order / freight order).
2. **Konditionsart** anlegen: SD > Basic Functions > Pricing Control > Define Condition Types.
3. Konditionsart ins **Kalkulationsschema** aufnehmen: Define and Assign Pricing Procedures.
4. **Kalkulationsschemaermittlung** so einstellen, dass das Schema genutzt wird: Set Pricing Procedure Determination.

| Feld der Konditionsart | Wert |
|---|---|
| Konditionsklasse | A Discount or Surcharge |
| Rechenregel | B Fixed Amount |
| Konditionstyp | F Freight |
| Plus/Minus | A Positive |
| Konditionsfunktion | **FCTM** Freight Costs fr. TM |
| Positionskondition, Löschen, Betrag/Prozent | angehakt |

:::pitfall Wann es nicht geht
- SD ist nicht mit dem **internen** TM integriert.
- Zur Lieferung gibt es **mehr als eine** Freight Order.
- Die Freight Order rechnet in **mehr als einer Währung**.
:::

In U20 (Mandant 510) gibt es so eine Konditionsart: `ZTMF` (Anwendung V) mit Klasse A, Rechenregel B, Typ F und Konditionsfunktion FCTM (Tabelle `T685A`, Feld `PURP`).

# Beispiel

Eine Freight Order bündelt zwei Lieferungen: Produkt 1 (2250 kg, Lieferung 81000100/10) und Produkt 2 (2750 kg, Lieferung 81000900/10).

| Kosten | Auflösungsbasis | USD |
|---|---|---:|
| Base freight | Root | 1000 |
| Fuel surcharge | Root | 250 |
| Packaging | Produkt 1 | 50 |
| Packaging | Produkt 2 | 100 |

Verteilung nach Bruttogewicht:

| Lieferposition | Base freight | Fuel | Packaging | Summe |
|---|---:|---:|---:|---:|
| 81000100/10 | 450,00 | 112,50 | 50 | **612,50** |
| 81000900/10 | 550,00 | 137,50 | 100 | **787,50** |

Packaging hängt direkt am Produkt und wird nicht verteilt. Die Faktura nimmt 612,50 und 787,50 USD.

:::quiz
Frage: Welche Konditionsfunktion braucht die Konditionsart, die TM-Frachtkosten in die Faktura holt?
- [ ] FRA1
- [x] FCTM
- [ ] PR00
:::

:::quiz
Frage: Eine Lieferung liegt auf zwei Freight Orders. Was gilt?
- [ ] Die Faktura summiert beide.
- [x] Die Frachtkosten können nicht in die Faktura übernommen werden.
- [ ] Nur die erste Freight Order zählt.
:::

## Karte
Frage: Welche 3 Prozesse greifen bei der Weiterberechnung von TM-Frachtkosten an den Kunden ineinander?
Antwort:
- Freight Orders in TM
- Preisfindung in SD
- Fakturierung in SD
Quelle: S4TM3 U5 L3 "Billing Freight Cost to SD"

## Karte
Frage: Auf welcher Ebene verteilt TM die Kosten der Freight Order, damit die SD-Faktura sie übernehmen kann?
Antwort: Auf die Lieferpositionen.
Erklärung: Die verteilten Kosten je Lieferposition gehen in den Endbetrag der Faktura an den Kunden.
Quelle: SAP-Hilfe "Billing the Freight Cost in TM to a Customer in SD"

## Karte
Frage: Wo siehst du die übernommenen Frachtkosten in der SD-Faktura, und womit stimmt der Betrag überein?
Antwort: In den Pricing Elements bei der Frachtkonditionsart; Betrag = Freight Order unter Cost Distribution > Distribution Items.
Quelle: S4TM3 U5 L3 "Billing Freight Cost to SD"

## Karte
Frage: Welche Konditionsfunktion muss die Konditionsart für Frachtkosten aus TM haben?
Antwort: `FCTM` (Freight Costs fr. TM)
Erklärung: Die Konditionsart muss außerdem im Kalkulationsschema stehen. Technisch: Feld `PURP` (Condition Function) in Tabelle `T685A`.
Quelle: S4TM3 U5 L3; SAP-Hilfe "Billing of Freight Costs - Integration with Transportation Management"; U20 Mandant 510 gesehen

## Karte
Frage: Welche Werte hat die Konditionsart für TM-Frachtkosten laut SAP-Hilfe (Klasse, Rechenregel, Typ)?
Antwort:
- Konditionsklasse `A` Discount or Surcharge
- Rechenregel `B` Fixed Amount
- Konditionstyp `F` Freight
- Plus/Minus `A` Positive
Erklärung: Dazu Konditionsfunktion `FCTM`, Positionskondition angehakt. In U20 ist so die Konditionsart `ZTMF` (Anwendung V) angelegt: `KOAID` A, `KRECH` B, `KNTYP` F, `PURP` FCTM.
Quelle: SAP-Hilfe "Billing of Freight Costs - Integration with Transportation Management"; U20 Mandant 510 gesehen

## Karte
Frage: In welcher Tabelle und welchem Feld steht die Konditionsfunktion einer Konditionsart?
Antwort: Tabelle `T685A`, Feld `PURP` (Condition Function)
Erklärung: Suche nach `PURP` = `FCTM` findet die Frachtkosten-Konditionsart, in U20 `ZTMF`.
Quelle: U20 Mandant 510 gesehen (T685A, DD03L, DTEL PRCT_COND_PURPOSE/CRM_COND_PURPOSE)

## Karte
Frage: Welche Einstellung in der Kopiersteuerung Lieferung -> Faktura holt die Frachtkosten aus TM?
Antwort: Preisquelle (price source) `I` (order / freight order).
Erklärung: Pfad SD > Billing > Billing Documents > Maintain Copying Control for Billing Documents.
Quelle: SAP-Hilfe "Billing of Freight Costs - Integration with Transportation Management"

## Karte
Frage: In welcher Reihenfolge richtest du SD für die Weiterberechnung von TM-Frachtkosten ein?
Antwort:
1. Kopiersteuerung Lieferung -> Faktura (Preisquelle `I`)
2. Konditionsart mit `FCTM` anlegen
3. Konditionsart ins Kalkulationsschema
4. Kalkulationsschemaermittlung anpassen
Quelle: SAP-Hilfe "Billing of Freight Costs - Integration with Transportation Management"

## Karte
Frage: Welche 3 Voraussetzungen müssen erfüllt sein, damit TM-Frachtkosten in die SD-Faktura kommen?
Antwort:
- SD ist mit dem internen TM integriert.
- Genau eine Freight Order für die Lieferung.
- Die Freight Order rechnet in nur einer Währung.
Quelle: S4TM3 U5 L3; SAP-Hilfe "Billing the Freight Cost in TM to a Customer in SD"

## Karte
Frage: Base freight 1000 USD (Root) wird nach Bruttogewicht auf zwei Lieferpositionen mit 2250 kg und 2750 kg verteilt. Welche Beträge entstehen?
Antwort: 450 USD und 550 USD
Erklärung: 1000 x 2250/5000 bzw. 1000 x 2750/5000.
Quelle: SAP-Hilfe "Billing the Freight Cost in TM to a Customer in SD"

## Karte
Frage: Warum wird eine Packaging-Kostenzeile mit Auflösungsbasis Produkt nicht nach Gewicht verteilt?
Antwort: Sie hängt schon an einem Produkt und wird dessen Lieferposition direkt zugeordnet.
Quelle: SAP-Hilfe "Billing the Freight Cost in TM to a Customer in SD"
