---
bereich: SAP TM > Prozess
lektion: P062 Skalen und Berechnungsbasis 1
nummer: P062
stufe: 3
quellen: SAP Learning S4TM3 U2 L2 "Maintaining Scale and Calculation Bases"; S48600 U8 L1; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du Scale Base und Calculation Base unterscheiden, beide im Customizing finden und die wichtigsten Felder erklären.

# Scale und Scale Base

Eine **Scale** ist ein Parameter, nach dem sich eine Rate richtet. Hängt die Rate von Entfernung und Gewicht ab, braucht man je eine Scale für Entfernung und für Gewicht. Eine Scale kann in mehreren Rate Tables verwendet werden.

Beispiel: Eine Rate Table mit den Dimensionen Zielzone, Abgangsort und Gewicht in lbs braucht drei Scales.

Die **Scale Base** legt fest, wie das System eine Scale interpretiert. Beispiele: Produktmenge, Packstückart, Gewicht, Volumen, Verkehrsmittel, Ort, Entfernung, Geschäftspartner.

Customizing: Transportation Management > Basic Functions > Charge Calculation > Data Source Binding > **Define Scale Bases**

| Feld | Bedeutung |
|---|---|
| Field Assignment | internes Feld aus `/SCMTMS/S_TCSCALE_ITEM_DB`, in dem die Werte der Scale stehen |
| UoM Relevant | Scale Base braucht eine Mengeneinheit |
| Dimension | Verweis auf die Dimension in `T006` |
| Rounding Rule | Rundungsregel anwendbar |
| Numeric | Wert ist numerisch |
| Crcy Scale base | Scale Base für Währungen (z. B. Betrag) |
| Raw values | Rohwerte (z. B. Geschäftspartner, Ort) |
| Date Scale Base | Scale Base für Datum |

Beispiel Scale Base **WEIGHT**: SCAVAL_WT (laut Kurs Beschreibung, in U20 das Field Assignment), Usage "Base for Scales", UoM Relevant, Dimension Mass, Rounding Rule und Numeric angekreuzt.

In U20 stehen die Scale Bases in der Tabelle `/SCMTMS/C_SCBASE`, z. B. WEIGHT, DIST, VOLUME, LOC, BP, TRZONE, AMOUNT, DATE.

:::pitfall Eigene Scale Base
Reicht der Standard nicht, erweitert man in drei Schritten:
1. Include `/SCMTMS/INCL_EEW_TC_SCALE_ITEM` um das neue Feld erweitern (Datenelement, Suchhilfe).
2. Scale Base in Define Scale Bases anlegen.
3. UI: Komponentenkonfiguration `/SCMTMS/WDCC_TCM_SCALE_ITM` (Paket `/SCMTMS/UI`) per Web-Dynpro-Enhancement um die Spalte erweitern. Die Sichtbarkeit steuert die View-Exit-Klasse `/SCMTMS/CL_UI_VIEWEXIT_TCM`, Methode `SCALE_ITEM_PROP`; laut Kurs sind dort keine Änderungen nötig. In U20 ruft die Klasse für den Scale-Item-Knoten allerdings `SCALE_ITEM_PROP_NEW` auf (in `ADAPT_FIELD_PROPERTIES`).
:::

# Calculation Base

Die **Calculation Base** ist die tatsächliche Basis, mit der das System die Kosten für eine Scale berechnet. Sie ist das letzte Element der Kostenfindung.

Warum braucht man beides? Brutto- und Nettogewicht gehören beide zur Scale Base Weight (Dimension Masse). Es sind aber zwei verschiedene Kostenaspekte, also zwei Calculation Bases, z. B. **W1** für Brutto- und **W2** für Nettogewicht. In U20 heißen die beiden **GROSS_WEIGHT** und **NET_WEIGHT**.

```diagram
Scale Base : Weight, Dimension Masse
W1 Bruttogewicht | W2 Nettogewicht
```

In U20 stehen die Calculation Bases in `/SCMTMS/C_CBASE`; der Calculation Type ist dort A (Absolute) oder B (Relative). DESTLOC hat das Feld DESTLOC_UUID, die Helper-Klasse `/SCMTMS/CL_TCC_CB_LOCATION_ID` und Calculation Type A.

Zweites Beispiel: Die Kosten hängen von Gewicht und Zielort ab. Die Scale hat die Scale Base Location, die für Abgangs- und Zielort taugt. Erst die Calculation Base **DESTLOC** sagt: Zielort der Freight Order. Im Customizing der Calculation Base steht, welches Feld gelesen wird und welches Programm oder welche Klasse den Wert ermittelt. Zeigt die Resolution Base im Calculation Sheet auf die Stage, nimmt TM die Werte aus der Stage.

Customizing: Transportation Management > Basic Functions > Charge Calculation > Data Source Binding > **Define Calculation Bases** (eine Calculation Base je Scale Base)

| Feld | Bedeutung |
|---|---|
| Scale Base | zugehörige Scale Base |
| Field Assignment | internes Feld der Logistikdaten |
| Currency Field / Unit Field | für betrags- bzw. mengenbezogene Basen (Gewicht, Volumen, Stück) |
| Helper Assignment | Programmlogik zur Datenquelle |
| Use BAdI | eigene Logik |
| Party Role | Partnerrolle, z. B. Consignee, Sold-to, Bill-to |
| Calculation Type | Vorschlag absolute oder relative |
| Calculation Usage | für manuelle Charges, Rate Tables oder beides; leer = keine Einschränkung |
| TrM Category | in einer Rate Table nur Calculation Bases mit derselben Transportation Mode Category wie der Charge Type der Rate Table oder ohne Kategorie |

:::important Calculation Type
Für Same-Scale-Bases ist der Calculation Type **absolute**, für Mengenfelder mit von/bis **relative**.
:::

# Quiz

:::quiz
Frage: Warum gibt es für Brutto- und Nettogewicht zwei Calculation Bases?
- [ ] weil sie verschiedene Dimensionen haben
- [x] weil es zwei verschiedene Kostenaspekte derselben Scale Base sind
- [ ] weil Nettogewicht keine Mengeneinheit hat
:::

:::quiz
Frage: Wo legt man Calculation Bases an?
- [ ] Basic Settings > Define Charge Types
- [x] Data Source Binding > Define Calculation Bases
- [ ] in der Rate Table
:::

:::quiz
Frage: Was bestimmt die Calculation Base DESTLOC?
- [x] den Zielort der Freight Order
- [ ] den Abgangsort
- [ ] die Zielzone des Frachtführers
:::

# Szenario-Übung

:::exam Kundenfrage
"Unser Frachtführer rechnet nach Bruttogewicht und Zielort ab, ein anderer nach Nettogewicht. Für die Seefracht soll ein eigenes Feld aus unserer Freight Order als Preiskriterium dienen. Was müssen wir einstellen?"
:::

:::solution Musterantwort
1. **Scale Bases:** Weight und Location gibt es im Standard (Define Scale Bases).
2. **Calculation Bases:** für Brutto- und Nettogewicht je eine eigene Calculation Base (z. B. W1, W2), für den Zielort DESTLOC (Define Calculation Bases).
3. **Eigenes Feld:** neue Scale Base über Include `/SCMTMS/INCL_EEW_TC_SCALE_ITEM`, Eintrag in Define Scale Bases, UI-Spalte in `/SCMTMS/WDCC_TCM_SCALE_ITM`; dazu eine Calculation Base (Erweiterung folgt in P063).
4. **Einschränken:** mit TrM Category nur für Seefracht-Charge-Types anbieten.
:::

# Quellen

- SAP Learning S4TM3, Unit 2 "Maintaining Scale and Calculation Bases", gelesen am 11.12.2026.
- SAP Learning S48600, Unit 8 "Managing Charge Calculation Master Data", gelesen am 11.12.2026.
- U20 Mandant 510: Include `/SCMTMS/INCL_EEW_TC_SCALE_ITEM`, Klasse `/SCMTMS/CL_UI_VIEWEXIT_TCM`, Tabellen `/SCMTMS/C_SCBASE` und `/SCMTMS/C_CBASE`, geprüft am 11.12.2026.

## Karte
Frage: Was legt die Scale Base fest?
Antwort: Wie das System eine Scale interpretiert.
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Wo pflegt man Scale Bases im Customizing?
Antwort: Transportation Management > Basic Functions > Charge Calculation > Data Source Binding > Define Scale Bases
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Wie viele Scales braucht eine Rate Table mit den Dimensionen Zielzone, Abgangsort und Gewicht?
Antwort: Drei, je Dimension eine.
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Welche Struktur liefert das Field Assignment einer Scale Base?
Antwort: `/SCMTMS/S_TCSCALE_ITEM_DB`
Erklärung: Das Feld speichert die Werte der Scale.
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Welche Kennzeichen hat die Scale Base WEIGHT im Kursbeispiel?
Antwort: UoM Relevant, Dimension Mass, Rounding Rule, Numeric
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: In welchen drei Schritten legt man eine eigene Scale Base an?
Antwort:
1. Include `/SCMTMS/INCL_EEW_TC_SCALE_ITEM` erweitern
2. Scale Base in Define Scale Bases anlegen
3. UI `/SCMTMS/WDCC_TCM_SCALE_ITM` um eine Spalte erweitern
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Was ist eine Calculation Base?
Antwort: Die tatsächliche Basis oder der Faktor, mit dem das System die Kosten für eine Scale berechnet.
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Warum braucht man für Brutto- und Nettogewicht zwei Calculation Bases?
Antwort: Beide gehören zur Scale Base Weight, sind aber zwei verschiedene Kostenaspekte (z. B. W1 und W2).
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Was bestimmt die Calculation Base DESTLOC?
Antwort: Den Zielort der Freight Order (Scale Base Location).
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Woher nimmt TM die Werte der Calculation Base, wenn die Resolution Base im Calculation Sheet auf die Stage zeigt?
Antwort: Aus der jeweiligen Stage.
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Wo pflegt man Calculation Bases im Customizing?
Antwort: Transportation Management > Basic Functions > Charge Calculation > Data Source Binding > Define Calculation Bases
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Welcher Calculation Type gilt für Same-Scale-Bases und welcher für Mengenfelder von/bis?
Antwort: Same Scale: absolute; Mengenfelder: relative
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Was steuert das Feld TrM Category einer Calculation Base?
Antwort: In einer Rate Table sind nur Calculation Bases mit derselben Transportation Mode Category wie der Charge Type oder ohne Kategorie erlaubt.
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Was steuert das Feld Calculation Usage einer Calculation Base?
Antwort: Ob sie für manuelle Charges, für Rate Tables oder für beides genutzt wird; leer heißt keine Einschränkung.
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Bereich: SAP TM > Technik
Frage: In welchen Tabellen stehen Scale Bases und Calculation Bases?
Antwort:
- Scale Bases: `/SCMTMS/C_SCBASE`
- Calculation Bases: `/SCMTMS/C_CBASE`
Quelle: U20 Mandant 510

## Karte
Frage: Wie heißen in U20 die Calculation Bases für Brutto- und Nettogewicht?
Antwort: GROSS_WEIGHT und NET_WEIGHT (Scale Base WEIGHT, Calculation Type B = Relative)
Erklärung: W1 und W2 im Kurs sind nur Beispielnamen.
Quelle: U20 Mandant 510, Tabelle `/SCMTMS/C_CBASE`
