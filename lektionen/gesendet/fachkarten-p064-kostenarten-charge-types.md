---
bereich: SAP TM > Prozess
lektion: P064 Kostenarten (Charge Types)
nummer: P064
stufe: 3
quellen: SAP Learning S4TM3 U2 L3 "Configuring Charge Types"; S48600 U8 L1; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du Charge Type, Charge Category und Charge Subcategory unterscheiden, die Einstellungen eines Charge Types erklären und sagen, worauf sie in SD und MM abgebildet werden.

# Was ein Charge Type ist

Ein **Charge Type** klassifiziert eine Kostenzeile, z. B. als Grundfracht, Zuschlag oder Rabatt. Er bestimmt wesentlich, wie TM die Kosten dieser Zeile berechnet. Beispiele aus dem Kurs: Haul (Haulage), BAF (Bunker Adjustment Factor), FSC (Fuel Surcharge).

Ein Charge Type kann einen positiven oder negativen Wert ergeben und ein Betrag oder ein Prozentwert sein. Man ordnet ihn Calculation Sheets und Rate Tables zu.

# Category und Subcategory

| Ebene | Zweck | Codeliste als Beispiel |
|---|---|---|
| **Charge Category** | Charge Types gruppieren | UN/EDIFACT 5237 |
| **Charge Subcategory** | feiner gruppieren als die Category | UN/EDIFACT Recommendation 23 "Freight Cost Code (FCC)" |
| **Charge Type** | die einzelne Kostenart | |

Alle drei sind im Customizing frei definierbar. Category und Subcategory ordnet man im Customizing des Charge Types zu.

Customizing unter Transportation Management > Basic Functions > Charge Calculation > Basic Settings:

- **Define Charge Categories**
- **Define Charge Subcategories**
- **Define Charge Types**

# Einstellungen am Charge Type

- positiver oder negativer Wert
- absoluter Wert oder Prozentwert, oder bei jeder Zuordnung neu festlegen
- Charge Category und Subcategory
- Kennzeichen **Steuer**
- Rundung: ob und wie
- **Default Calculation Base**, damit man sie nicht in jeder Zeile des Calculation Sheets eingeben muss
- **Leading Charge Type**: muss einen Wert haben, sonst kann TM die Kosten nicht berechnen
- **inaktiv**: kann für keine neuen Calculation Sheets oder Rate Tables mehr genutzt werden
- **Transportation Mode Category**: im Calculation Sheet nur Charge Types mit derselben Kategorie wie das Agreement oder ohne Kategorie
- Beschreibung in mehreren Sprachen
- weitere Werte für Luftfracht und für Forwarding-Charges

In U20 stehen die Charge Types in der Tabelle `/SCMTMS/C_TCET` (Charge Element Type), Categories in `/SCMTMS/C_TCCAT`, Subcategories in `/SCMTMS/C_TCCLS`. Vorzeichen und Wertart sind Kennzeichen:

| Feld | Werte |
|---|---|
| SIGN_INDICATOR | `+` positiv, `-` negativ, leer = positiv oder negativ |
| VALUE_INDICATOR | A absolut, P Prozent, leer = absolut oder Prozent |

Beispiele: BAF mit `+` und A, CAF mit `+` und P.

# Abbildung in S/4HANA

| TM | wird abgebildet auf | Verwendung |
|---|---|---|
| Charge Type, Category, Subcategory | Konditionsarten in SD | Kundenfakturierung |
| Charge Type, Category, Subcategory | Leistungen (Service Activities) in MM | Frachtführerrechnung |

:::important Für die Abrechnung
Über Category und Subcategory findet TM bei der Fakturierung die SD-Konditionsart und bei der Frachtabrechnung den MM-Leistungsstamm bzw. die Leistungsnummer.
:::

# Quiz

:::quiz
Frage: Was passiert mit einem inaktiven Charge Type?
- [ ] Er wird aus allen Calculation Sheets gelöscht
- [x] Er kann für keine neuen Calculation Sheets oder Rate Tables genutzt werden
- [ ] Er ergibt immer den Wert null
:::

:::quiz
Frage: Worauf werden Charge Types für die Frachtführerrechnung in S/4HANA abgebildet?
- [ ] auf SD-Konditionsarten
- [x] auf Leistungen (Service Activities) in MM
- [ ] auf Sachkonten direkt
:::

:::quiz
Frage: Was bedeutet Leading Charge Type?
- [x] Er muss einen Wert haben, damit TM die Kosten berechnen kann
- [ ] Er steht immer in der ersten Zeile
- [ ] Er gilt für alle Verkehrsträger
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir wollen Grundfracht, Treibstoffzuschlag und Rabatte getrennt sehen, Zuschläge auch prozentual. Die Kosten sollen später automatisch auf die richtige MM-Leistung laufen. Ein alter Zuschlag soll nicht mehr in neuen Verträgen auftauchen."
:::

:::solution Musterantwort
1. **Charge Types** in Define Charge Types: Grundfracht (z. B. Haul), Treibstoffzuschlag (z. B. FSC) als absolut oder Prozent, Rabatt mit negativem Wert.
2. **Gruppieren:** Charge Categories (z. B. nach UN/EDIFACT 5237) und Subcategories (z. B. Freight Cost Code) anlegen und am Charge Type zuordnen.
3. **Abrechnung:** Category und Subcategory steuern die Findung der MM-Leistung in der Frachtabrechnung (in SD die Konditionsart).
4. **Alter Zuschlag:** Charge Type inaktiv setzen, dann nicht mehr in neuen Calculation Sheets oder Rate Tables.
5. **Weniger Pflege:** Default Calculation Base am Charge Type.
:::

# Quellen

- SAP Learning S4TM3, Unit 2 "Configuring Charge Types", gelesen am 11.12.2026.
- SAP Learning S48600, Unit 8 "Managing Charge Calculation Master Data", gelesen am 11.12.2026.
- U20 Mandant 510: `/SCMTMS/C_TCET`, Domänen `/SCMTMS/SIGN_INDICATOR` und `/SCMTMS/VALUE_INDICATOR`, geprüft am 11.12.2026.

## Karte
Frage: Was ist ein Charge Type?
Antwort: Die Klassifizierung einer Kostenzeile, z. B. Grundfracht, Zuschlag oder Rabatt; sie bestimmt, wie TM die Kosten der Zeile berechnet.
Quelle: SAP Learning S4TM3 U2 L3

## Karte
Frage: Welche Werte kann ein Charge Type ergeben?
Antwort: Positiv oder negativ, als Betrag oder Prozentwert.
Quelle: SAP Learning S4TM3 U2 L3

## Karte
Frage: Wozu dienen Charge Categories und Charge Subcategories?
Antwort: Charge Types gruppieren; Subcategories feiner als Categories.
Quelle: SAP Learning S4TM3 U2 L3

## Karte
Frage: Welche Codelisten nennt der Kurs als Vorlage für Charge Categories und Subcategories?
Antwort:
- Categories: UN/EDIFACT 5237
- Subcategories: UN/EDIFACT Recommendation 23 "Freight Cost Code (FCC)"
Quelle: SAP Learning S4TM3 U2 L3

## Karte
Frage: Wo definiert man Charge Types im Customizing?
Antwort: Transportation Management > Basic Functions > Charge Calculation > Basic Settings > Define Charge Types
Erklärung: Daneben Define Charge Categories und Define Charge Subcategories.
Quelle: SAP Learning S4TM3 U2 L3

## Karte
Frage: Wozu nutzt man Charge Category und Subcategory in der Abrechnung?
Antwort: Zur Findung der SD-Konditionsart bei der Fakturierung und des MM-Leistungsstamms bzw. der Leistungsnummer bei der Frachtabrechnung.
Quelle: SAP Learning S4TM3 U2 L3

## Karte
Frage: Was bewirkt eine Default Calculation Base am Charge Type?
Antwort: Man muss die Calculation Base nicht in jeder Zeile des Calculation Sheets eingeben.
Quelle: SAP Learning S4TM3 U2 L3

## Karte
Frage: Was ist ein Leading Charge Type?
Antwort: Ein Charge Type, der einen Wert haben muss, damit TM die Kosten berechnen kann.
Quelle: SAP Learning S4TM3 U2 L3

## Karte
Frage: Was bewirkt das Kennzeichen inaktiv am Charge Type?
Antwort: Er kann für keine neuen Calculation Sheets oder Rate Tables genutzt werden.
Quelle: SAP Learning S4TM3 U2 L3

## Karte
Frage: Was steuert die Transportation Mode Category am Charge Type?
Antwort: Im Calculation Sheet sind nur Charge Types mit derselben Kategorie wie das Agreement oder ohne Kategorie erlaubt.
Quelle: SAP Learning S4TM3 U2 L3

## Karte
Frage: Worauf werden Charge Types, Categories und Subcategories in S/4HANA abgebildet?
Antwort:
- SD: Konditionsarten (Kundenfakturierung)
- MM: Leistungen / Service Activities (Frachtführerrechnung)
Quelle: SAP Learning S4TM3 U2 L3

## Karte
Frage: Welche Einstellungen hat ein Charge Type außer Vorzeichen und absolut/Prozent (5 Beispiele)?
Antwort:
- Category und Subcategory
- Steuer-Kennzeichen
- Rundung
- Default Calculation Base
- Leading, inaktiv
Erklärung: Dazu Transportation Mode Category, Beschreibung mehrsprachig, Werte für Luftfracht und Forwarding-Charges.
Quelle: SAP Learning S4TM3 U2 L3

## Karte
Bereich: SAP TM > Technik
Frage: In welcher Tabelle stehen die Charge Types?
Antwort: `/SCMTMS/C_TCET` (Charge Element Type)
Erklärung: Categories in `/SCMTMS/C_TCCAT`, Subcategories in `/SCMTMS/C_TCCLS`.
Quelle: U20 Mandant 510

## Karte
Frage: Welche Werte haben SIGN_INDICATOR und VALUE_INDICATOR am Charge Type?
Antwort:
- SIGN_INDICATOR: `+` positiv, `-` negativ, leer beides
- VALUE_INDICATOR: A absolut, P Prozent, leer beides
Quelle: U20 Mandant 510, Domänen `/SCMTMS/SIGN_INDICATOR`, `/SCMTMS/VALUE_INDICATOR`
