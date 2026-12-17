---
bereich: SAP TM > Prozess
lektion: P072 Sonderkosten 1
nummer: P072
stufe: 3
quellen: SAP Learning S4TM3 U3 L3 "Understanding Special Charges"
---

# Lernziel

Nach dieser Lektion kannst du erklären, wie TM Raten über PLZ-Wildcards und Transportzonen findet, wann man Kosten gemischt auf Kopf- und Stufenebene berechnet, was Through Rates sind und wie die beiden Modelle der Fuel Surcharge rechnen.

# Wildcard-Suche nach PLZ

Shipper vereinbaren Raten oft nach PLZ, PLZ-Gebieten (zwei- oder dreistellig) oder Transportzonen. Damit man nicht für jedes Gebiet eine Zone anlegen muss, kann man in der Ratentabelle **Teilzeichenketten mit Wildcard** pflegen, z. B. `123*` statt `12345`.

Bei der Kostenberechnung nimmt das System die PLZ mit der **größten Zeichenübereinstimmung**:

| Rate | PLZ-Muster | Betrag |
|---|---|---|
| Rate 1 | `65*` | 20 USD |
| Rate 2 | `651*` | 25 USD |

Für die PLZ 65192 gewinnt Rate 2, weil `651*` länger übereinstimmt.

# Ratensuche über Transportzonen

Eine Lokation kann mehreren Transportzonen angehören, z. B. Hamburg der Zone Deutschland (etwa für Sourcing) und der Zone Hamburg (etwa für Marketing). Raten pflegt man dann Lokation-zu-Zone oder Zone-zu-Zone statt für jede Lokationskombination.

Die Engine vergleicht nacheinander, bis ein Satz zur Skalenposition passt: erst Zone Deutschland (kein Satz), dann Zone Hamburg (Treffer).

:::pitfall Keine Priorität
Die Engine liefert immer die **erste** gefundene Rate. Eine Priorität zwischen den Zonen gibt es nicht.
:::

# Gemischte Berechnungsebene

In Freight-Forwarding-Szenarien rechnet man oft auf **Stufenebene** (Stage Level): Kosten einer Stufe gehören zu einem Kalkulationsblatt. Manche Kosten gehören aber zu keiner Stufe, sondern nur zu einem Geschäftspartner, z. B. Entladegebühren.

Dafür gibt es die **"mixed" Calculation Level**. Sie ist keine neue Ebene, sondern ein Verhalten im Kontext: Das System berechnet die Kosten einer Vereinbarungsposition auf **Kopfebene**, unabhängig von den Stufenkosten, und die übrigen Kosten wie gewohnt auf Stufenebene. Voraussetzung: ein **Calculation Profile mit Calculation Level Stage Level**.

Beispiel Incoterm FOB: Der Empfänger trägt die Security Charges über Haupt- und Nachlauf. Statt sie einem stufenbezogenen Kalkulationsblatt zuzuordnen, legt man sie als Kopfkosten in einem eigenen Kalkulationsblatt an.

# Through Rates

Eine **Through Rate** gilt über mehrere Stufen einer Route. Gilt sie für die ganze Route oder einen Teil davon, kann sie je nach Customizing in der Kostenberechnung verwendet werden.

- In einer Freight Order mit mehreren Stufen und verschiedenen Carriern ist die Berechnung **carrierabhängig**.
- Through Rates kann man über Stufenkategorien pflegen, ohne Überlappung.
- Die Funktion muss im **Calculation Profile** aktiviert sein.

```diagram
A | B | C | D
> Carrier 1: Through Rate A-C (Door-Port inkl. Haulage)
Through Rate A-C
> Carrier 2: Nachlauf
Rate C-D
```

# Fuel Surcharge

Treibstoffpreise schwanken; LSPs und Carrier holen die Mehrkosten über einen Index zurück (vom Staat, in Nordamerika üblich, und/oder von LSPs; auch **Diesel Floater** genannt). TM kennt zwei Modelle.

| | Model 1 | Model 2 |
|---|---|---|
| Idee | Indexwert aus Index-Ratentabelle, damit Rate aus Standard-Ratentabelle | aktueller Indexwert im Verhältnis zu einem Basiswert am Index Base Date |
| Index-Ratentabelle | Berechnungsbasis z. B. Calculation Date, Source Location; Calculation Rule möglich | Berechnungsbasis Calculation Date, Skalentyp To Scale oder Base Scale, Wertart Absolute oder Percentage, **keine** Calculation Rule |
| Standard-Ratentabelle | Pflicht, Berechnungsbasis `FSC`, Skalentyp Base Scale oder To Scale | optional; sonst Base Rate im Kalkulationsblatt |
| Kalkulationsblatt | Index Rate Table, Rate Table | Index Rate Table, Index Base Date, Rate Table oder Base Rate |

Gemeinsam im Kalkulationsblatt: Charge Type **Fuel**, auf dem Reiter Basic Data Calculation Method Type **C** und Calculation Method **`FUEL_SURCHARGE`**.

In U20 (Mandant 510) steht `C` in der Domäne `/SCMTMS/TCM_CALC_METHOD_CODE` für "Fuel Surcharge Calculation"; die Tabelle `/SCMTMS/C_CALMCL` ordnet `C` / `FUEL_SURCHARGE` der Klasse `/SCMTMS/CL_TCC_CALC_FUEL_SUR` zu. Die Berechnungsbasis `FSC` ist in `/SCMTMS/C_CBASE` mit Skalenbasis `AMOUNT` angelegt.

**Rechenbeispiel Model 2:** Base Rate 1,19 %, Index Base Date 28.07.2021, Calculation Date Type Order Date, Auftragsdatum 25.08.2021. Aktueller Wert aus dem Eintrag 20.08.2021: 3,82; Basiswert aus dem Eintrag 22.07.2021: 3,65.

```
Fuel Surcharge % = (aktueller Wert / Basiswert) * Base Rate
                 = (3,82 / 3,65) * 1,19 = 1,25 %
```

Mit Standard-Ratentabelle (Quelle B, Ziel C ergibt 3,15) tritt dieser Wert an die Stelle der Base Rate: (3,82 / 3,65) * 3,15 = 3,30 %.

# Im System

- Calculation Profile (Stage Level, Through Rates): Transportation Management -> Basic Functions -> Charge Calculation -> Basic Settings -> Define Calculation Profiles
- U20 Mandant 510: `/SCMTMS/C_CALMCL` (Calculation Methods), `/SCMTMS/C_CBASE` (Berechnungsbasen)
- Kalkulationsblatt, Kostenzeile Fuel: Reiter Basic Data (Calculation Method Type, Calculation Method), Felder Index Rate Table, Rate Table, Index Base Date, Base Rate

# Quiz

:::quiz
Frage: Für PLZ 65192 gibt es die Raten `65*` = 20 USD und `651*` = 25 USD. Welche nimmt das System?
- [ ] `65*`, weil sie günstiger ist
- [x] `651*`, weil sie die größte Zeichenübereinstimmung hat
- [ ] Beide, die Summe wird berechnet
:::

:::quiz
Frage: Was ist Voraussetzung für Kopfkosten neben Stufenkosten ("mixed" Calculation Level)?
- [ ] Eine eigene Calculation Level "Mixed" im Customizing
- [x] Ein Calculation Profile mit Calculation Level Stage Level
- [ ] Eine Through Rate
:::

:::quiz
Frage: Was darf die Index-Ratentabelle bei Fuel Surcharge Model 2 nicht enthalten?
- [x] Eine Calculation Rule
- [ ] Die Berechnungsbasis Calculation Date
- [ ] Die Wertart Percentage
:::

# Szenario-Übung

:::exam Kundenfrage
"Unser Spediteur rechnet mit uns auf PLZ-Gebiete ab, wir wollen aber keine hundert Transportzonen pflegen. Der Haupt- und Vorlauf läuft mit einem Carrier zum Pauschalpreis bis zum Hafen, der Nachlauf mit einem anderen. Außerdem verlangt der Spediteur einen Dieselzuschlag, der sich am Index zu einem vereinbarten Stichtag orientiert."
:::

:::solution Musterantwort
1. **PLZ-Gebiete:** Wildcards in der Ratentabelle (z. B. `651*`); das System nimmt die Rate mit der größten Zeichenübereinstimmung - keine Zonen nötig.
2. **Pauschalpreis bis zum Hafen:** Through Rate für die Stufen A-C beim Carrier 1, normale Rate C-D beim Carrier 2; Berechnung carrierabhängig; Through Rates im Calculation Profile aktivieren.
3. **Dieselzuschlag zum Stichtag:** Fuel Surcharge Model 2 - Index-Ratentabelle (Calculation Date, ohne Calculation Rule), im Kalkulationsblatt Charge Type Fuel, Index Base Date, Base Rate oder Rate Table, Methode C / `FUEL_SURCHARGE`. Zuschlag = (aktueller / Basiswert) * Base Rate.
:::

# Quellen

- SAP Learning, Kurs S4TM3, Unit 3, Lektion "Understanding Special Charges", Abschnitte Wildcard Search, Charge Levels and Through Rates, Fuel Surcharge Calculation, gelesen am 11.12.2026.
- U20 Mandant 510: Domäne `/SCMTMS/TCM_CALC_METHOD_CODE`, Tabellen `/SCMTMS/C_CALMCL`, `/SCMTMS/C_CBASE`, gesehen am 11.12.2026.

## Karte
Frage: Wie spart man in der Ratentabelle das Anlegen vieler Transportzonen für PLZ-Gebiete?
Antwort: Mit Teilzeichenketten und Wildcard, z. B. `123*` statt `12345`.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Welche PLZ-Rate nimmt TM, wenn mehrere Wildcard-Muster passen?
Antwort: Die mit der größten Zeichenübereinstimmung zur PLZ im Beleg.
Erklärung: PLZ 65192: `651*` (25 USD) gewinnt gegen `65*` (20 USD).
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Eine Lokation liegt in zwei Transportzonen, für beide gibt es Raten. Welche Rate nimmt die Engine?
Antwort: Die erste gefundene; eine Priorität zwischen den Raten gibt es nicht.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Was ist die "mixed" Calculation Level?
Antwort: Keine neue Ebene, sondern Verhalten im Kontext: Kosten einer Vereinbarungsposition auf Kopfebene, die übrigen Kosten auf Stufenebene.
Erklärung: Für stufenunabhängige Kosten eines Geschäftspartners, z. B. Entladegebühren.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Was braucht man, um bei Stufenberechnung zusätzlich Kopfkosten zu berechnen?
Antwort: Ein Calculation Profile mit Calculation Level Stage Level.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Was ist eine Through Rate?
Antwort: Eine Rate über mehrere Stufen einer Route; je nach Customizing für die ganze Route oder einen Teil angewendet.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Was gilt für Through Rates in einer Freight Order mit verschiedenen Carriern je Stufe?
Antwort: Die Through-Rate-Berechnung ist carrierabhängig.
Erklärung: Beispiel: Through Rate A-C für Carrier 1, Rate C-D für Carrier 2. Funktion im Calculation Profile aktivieren.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Wie rechnet Fuel Surcharge Model 1?
Antwort: Indexwert aus der Index-Ratentabelle, damit Rate aus der Standard-Ratentabelle (Berechnungsbasis `FSC`), daraus der Endbetrag.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Wie rechnet Fuel Surcharge Model 2 den Zuschlag in Prozent?
Antwort: (aktueller Indexwert / Basis-Indexwert am Index Base Date) * Base Rate
Erklärung: Mit Standard-Ratentabelle tritt deren Wert an die Stelle der Base Rate. Beispiel: (3,82 / 3,65) * 1,19 = 1,25 %.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Welche Einstellungen braucht die Fuel-Kostenzeile im Kalkulationsblatt (beide Modelle)?
Antwort:
- Charge Type Fuel
- Feld Index Rate Table
- Reiter Basic Data: Calculation Method Type `C`, Calculation Method `FUEL_SURCHARGE`
Erklärung: Model 1 zusätzlich Rate Table; Model 2 Index Base Date und Rate Table oder Base Rate.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Worin unterscheidet sich die Index-Ratentabelle von Fuel Surcharge Model 2 von Model 1?
Antwort:
- Model 2: Berechnungsbasis Calculation Date, keine Calculation Rule erlaubt
- Model 1: Calculation Rule möglich
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Ist bei Fuel Surcharge Model 2 eine Standard-Ratentabelle Pflicht?
Antwort: Nein. Ohne sie nimmt das System die Base Rate aus dem Kalkulationsblatt.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Welche Klasse rechnet die Calculation Method `FUEL_SURCHARGE`?
Antwort: `/SCMTMS/CL_TCC_CALC_FUEL_SUR`
Erklärung: Eintrag Code `C`, Name `FUEL_SURCHARGE` in der Tabelle `/SCMTMS/C_CALMCL`.
Quelle: U20 Mandant 510 gesehen, Tabelle `/SCMTMS/C_CALMCL`
