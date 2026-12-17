---
bereich: SAP TM > Prozess
lektion: P086 Sonderfunktionen im Frachteinkauf
nummer: P086
stufe: 3
quellen: S4TM3 U6 L4 "Understanding Special Functions in Freight Procurement", learning.sap.com
datum: 2026-12-11
---

# Lernziel

Du weißt, wie der Optimizer im Master RFQ mit **Target Share Strategies** Geschäftsanteile vorschlägt, wie du den **Spend simulierst** und Strategien vergleichst, wie **Target Rates** den Frachtführern einen Preisrahmen zeigen und wie **Bonus-Malus** die Leistung der Frachtführer einrechnet.

# Optimizer und Spend-Simulation

Ziel des Strategic Freight Procurement ist, Freight Agreements mit den besten Geschäftsanteilen (business shares) je Request Item zu erzeugen. Dabei hilft der Optimizer:

- Er schlägt **Target Shares** vor.
- Daraus berechnet TM den geschätzten Gesamtaufwand (**Estimated Spend**) je Frachtführer und Request Item.

Die Spend-Schätzung geht auch ohne Optimizer: Target Shares lassen sich manuell überschreiben, um den Spend zu simulieren. Für die Werte legt TM eine **simulierte Freight Order** an und berechnet sie mit den Raten aus den Ratentabellen.

Fiori: Contract Management > Create/Edit Freight Agreement RFQ Master.

# Target Share Strategies

Eine Strategie schränkt die Berechnung des Optimizers ein. Sie enthält **Conditions**, je Condition diese Parameter:

| Parameter | Bedeutung |
|---|---|
| Incumbent | Condition gilt für bisherige (gesetzt) oder neue Frachtführer |
| Maximum business share | höchster Anteil für den Frachtführer |
| Minimum business share | niedrigster Anteil für den Frachtführer |
| Maximum number of carriers | Zahl der Frachtführer mit demselben Höchstanteil |
| Minimum number of carriers | Zahl der Frachtführer mit demselben Mindestanteil |

Customizing: Transportation Management > Master Data > Agreement RFQs and Quotations > **Define Target Share Strategies**. In der **RFQ-Art** legst du fest, ob der Optimizer ein Item oder alle Items verarbeitet.

# Ablauf im Master RFQ

```diagram
Strategie einfügen : Insert, je Strategie Insert > Conditions
Run Optimizer : Target Shares je Frachtführer
Simulate Estimate Spend : Spend je Frachtführer und Strategie
Strategy Spend Comparison Graph : Strategieversionen vergleichen
Accept Preferred Strategy : RFQ-Status Awarded
```

Dieselbe Strategie kannst du in mehreren **Strategy Versions** mit anderen Conditions durchrechnen. Optimierung, Simulation und Vergleich gehen je RFQ-Item oder für den ganzen RFQ.

# Target Rates

Der Verlader will nur Antworten in einem akzeptablen Preisbereich. Darum kann er beim Veröffentlichen **Zielraten** mitgeben:

- Pflege im Abschnitt **Agreement RFQ Calculation Sheet Items** und in der Ratentabelle des Items: je Kostenzeile ein Zielwert mit **Toleranzbereich**.
- Die Target Rate ist die **höchste akzeptable Rate** für die Leistung.
- Ist **Publish Target Rate** gesetzt, sieht der Frachtführer die Zielrate in seinem Einzel-RFQ.

Customizing: Transportation Management > Master Data > Agreement RFQs and Quotations > **Define Freight Agreement RFQ Types**.

# Bonus-Malus

Die Leistung des Vorjahrs fließt in die neue Ausschreibung ein: gute Leistung gibt einen **Bonus** (der Optimizer gibt mehr Target Share), schlechte einen **Malus** (weniger Target Share).

- Leistungskennzahlen kommen aus **SAP BW**.
- Aktiviert wird Bonus-Malus über ein Kennzeichen in **Define Target Share Strategies**.
- Eigene Logik per **BAdI** `/SCMTMS/SET_BONUS_MALUS` (Komponente TM-FRA-RFQ, Spot `/SCMTMS/ES_RFQ`), Methode `GET_BONUS_MALUS_VALUE`, z. B. bei vielen Verspätungen 10 % Aufschlag auf die angebotenen Kosten. Der Optimizer berücksichtigt erst die Strategy Conditions, dann den Bonus/Malus.
- Die Werte stehen im Carrier-Bereich des Freight RFQ und ändern Target Share und Rang im Comparison Cockpit.

:::pitfall
Ein Malus ändert nicht das Angebot des Frachtführers, sondern nur die Kosten, mit denen der Optimizer ihn bewertet.
:::

# Quiz

:::quiz
Frage: Was passiert mit dem Master RFQ nach **Accept Preferred Strategy**?
- [ ] Er wird an die Frachtführer veröffentlicht
- [x] Sein Status wird Awarded
- [ ] Die Strategie wird gelöscht
:::

:::quiz
Frage: Woher kommen die Leistungskennzahlen für Bonus-Malus?
- [ ] aus dem Comparison Cockpit
- [ ] aus dem Logistics Business Network
- [x] aus SAP BW
:::

# Quellen

- S4TM3 U6 L4 "Understanding Special Functions in Freight Procurement" (learning.sap.com)

## Karte
Frage: Was schlägt der Optimizer im Master RFQ vor, und was berechnet TM daraus?
Antwort: Target Shares (Geschäftsanteile); daraus den Estimated Spend je Frachtführer und Request Item.
Erklärung: Target Shares lassen sich auch manuell überschreiben, um den Spend zu simulieren.
Quelle: S4TM3 U6 L4 "Understanding Special Functions in Freight Procurement"

## Karte
Frage: Wie bezieht die Target-Share-Optimierung die Raten aus den Ratentabellen ein?
Antwort: TM legt eine simulierte Freight Order an und berechnet deren Kosten.
Quelle: S4TM3 U6 L4 "Understanding Special Functions in Freight Procurement"

## Karte
Frage: Wo pflegt man Target Share Strategies?
Antwort: SPRO: Transportation Management > Master Data > Agreement RFQs and Quotations > Define Target Share Strategies
Quelle: S4TM3 U6 L4 "Understanding Special Functions in Freight Procurement"

## Karte
Frage: Welche 5 Parameter hat eine Condition einer Target Share Strategy?
Antwort:
- Incumbent
- Maximum business share
- Minimum business share
- Maximum number of carriers
- Minimum number of carriers
Quelle: S4TM3 U6 L4 "Understanding Special Functions in Freight Procurement"

## Karte
Frage: Wo legt man fest, ob der RFQ-Optimizer ein Item oder alle Items verarbeitet?
Antwort: In der Freight-Agreement-RFQ-Art.
Quelle: S4TM3 U6 L4 "Understanding Special Functions in Freight Procurement"

## Karte
Frage: In welcher Reihenfolge laufen im Master RFQ Optimierung und Strategiewahl ab?
Antwort:
1. Strategien einfügen (Insert, Insert > Conditions)
2. Run Optimizer
3. Simulate Estimate Spend
4. Strategy Spend Comparison Graph prüfen
5. Accept Preferred Strategy
Erklärung: Danach hat der RFQ den Status Awarded.
Quelle: S4TM3 U6 L4 "Understanding Special Functions in Freight Procurement"

## Karte
Frage: Wie rechnet man dieselbe Target Share Strategy mit anderen Conditions durch?
Antwort: Mit mehreren Strategy Versions.
Erklärung: Der Strategy Spend Comparison Graph vergleicht Geschäftsanteile und Gesamt-Spend der Versionen.
Quelle: S4TM3 U6 L4 "Understanding Special Functions in Freight Procurement"

## Karte
Frage: Was ist eine Target Rate im Freight Agreement RFQ?
Antwort: Die höchste akzeptable Rate für eine Transportleistung, je Kostenzeile mit Toleranzbereich.
Erklärung: Pflege im Abschnitt Agreement RFQ Calculation Sheet Items und in der Ratentabelle des Items.
Quelle: S4TM3 U6 L4 "Understanding Special Functions in Freight Procurement"

## Karte
Frage: Wie sieht der Frachtführer die Target Rate?
Antwort: Checkbox Publish Target Rate setzen; dann sieht er sie beim Veröffentlichen seines Einzel-RFQ.
Erklärung: Customizing unter Define Freight Agreement RFQ Types.
Quelle: S4TM3 U6 L4 "Understanding Special Functions in Freight Procurement"

## Karte
Frage: Was bewirkt Bonus-Malus im Strategic Freight Procurement?
Antwort: Gute Vorjahresleistung gibt einen Bonus (mehr Target Share), schlechte einen Malus (weniger Target Share) im Optimizer.
Erklärung: Leistungskennzahlen kommen aus SAP BW; aktiviert per Kennzeichen in Define Target Share Strategies.
Quelle: S4TM3 U6 L4 "Understanding Special Functions in Freight Procurement"

## Karte
Frage: Mit welchem BAdI und welcher Methode legt man eine eigene Bonus-Malus-Logik für den RFQ-Optimizer fest?
Antwort: BAdI `/SCMTMS/SET_BONUS_MALUS` (Spot `/SCMTMS/ES_RFQ`), Methode `GET_BONUS_MALUS_VALUE` aus Interface `/SCMTMS/IF_EX_BONUS_MALUS`
Erklärung: Beispiel aus dem Kurs: bei vielen Verspätungen 10 % Aufschlag auf die angebotenen Kosten. Der Optimizer berücksichtigt erst die Strategy Conditions, dann den Bonus/Malus.
Quelle: S4TM3 U6 L4 "Understanding Special Functions in Freight Procurement"; U20 Mandant 510 gesehen

## Karte
Bereich: SAP TM > Technik
Frage: Welche Klasse implementiert im Standard das BAdI `/SCMTMS/SET_BONUS_MALUS`?
Antwort: `/SCMTMS/CL_SET_BONUS_MALUS` (Erweiterungsimplementierung `/SCMTMS/EI_SET_BONUS_MALUS`)
Erklärung: Das BAdI heißt im System "Bonus-/Malus-Wert aus SAP NetWeaver BW".
Quelle: U20 Mandant 510 gesehen
