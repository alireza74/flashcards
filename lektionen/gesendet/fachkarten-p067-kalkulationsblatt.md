---
bereich: SAP TM > Prozess
lektion: P067 Kalkulationsblatt
nummer: P067
stufe: 3
quellen: SAP Learning S4TM3 U2 L5 "Defining Calculation Sheets"
---

# Lernziel

Nach dieser Lektion kannst du erklären, was ein Kalkulationsblatt (Calculation Sheet) ist, die vier Instruction Types unterscheiden, die wichtigen Felder einer Kalkulationsblattposition nennen und die passende Resolution Base wählen.

# Was ist ein Kalkulationsblatt?

Das **Calculation Sheet** ist eine **hierarchische Tabelle** zur Berechnung von Transportkosten. Es legt fest,

- welche Charge Types für einen Beleg erlaubt sind,
- in welcher Reihenfolge TM sie berechnet,
- und wie jede Kostenart berechnet wird.

Es dient beiden Seiten: Kunden Transportleistungen berechnen und Carrier für vergebene Transporte bezahlen. Aus dem Berechnungsschema entstehen im Beleg Kostenpositionen, Zwischensummen und Summen.

Ein Kalkulationsblatt hat drei Teile:

| Teil | Inhalt |
|---|---|
| **General Data** | Charge Usage: gilt das Blatt für Kunden, für Dienstleister oder beide? |
| **Hierarchy Items** | Instruction, Charge Type und Anweisung, wie die Kostenart berechnet wird |
| **Preconditions and General Terms** | Vorbedingungen bei der Zuordnung zur Freight Agreement, Zahlungsbedingungen u. a. |

# Instruction Types

Jede Zeile im Bildbereich **Items** hat einen Instruction Type:

| Instruction Type | Wirkung |
|---|---|
| **Sum** | Summe aller Zeilen darunter. Die erste Summenzeile ist Pflicht, nicht löschbar, hat keinen Charge Type; nur die Rundungsregel ist pflegbar. |
| **Subtotal** | Zwischensumme der Zeilen von einer Reference-From- bis zu einer Reference-To-Zeile |
| **Standard** | ergibt direkt eine Kostenposition, wenn die Zeile auf einen Charge Type verweist |
| **Compare High/Low Value** | vergleicht zwei oder mehr Zeilen zusammen mit dem Attribut Operation; bei High bleibt die teuerste, die billigeren werden deaktiviert |

Ein Charge Type kann positiv (Zuschlag) oder negativ (Rabatt) ausfallen. Eine **Prozent**-Position muss auf eine Position oder Zwischensumme mit absolutem Wert verweisen, sonst entsteht kein Betrag.

:::important
Je Kalkulationsblattposition kann man eine Ratentabelle anlegen. Die Anweisungen zur Kostenart heißen deshalb auch **Rate Table Details**.
:::

# Details einer Position

Der Detailbereich hat die Reiter Rate, Basic Data, Classification, Preconditions und Notes.

## Reiter Rate

| Feld | Bedeutung |
|---|---|
| **Amount** | gepflegt: Position ist immer genau dieser Betrag, keine Berechnung |
| **Rate Table Determination Rule** | ermittelt die Ratentabelle per Condition oder BAdI |
| **Rate Table** | fest vorgegebene Ratentabelle für die Position |
| **Calculation Rule** | Wert, mit dem die Einzelrate multipliziert wird |
| **Index Table** | z. B. für den Treibstoffzuschlag |

## Reiter Basic Data

| Feld | Bedeutung |
|---|---|
| **Charge Type** | z. B. Haulage, Ocean Freight, Fuel Surcharge |
| **Manual Charge Item** | TM berechnet nicht, sondern erwartet einen manuellen Betrag |
| **External Calculation Flag** | externe Charge Engine, z. B. SMC3 (P066) |
| **Logistical Data Specification** | z. B. Stage Category, Shipping Type, Dangerous Goods |
| **Resolution Base** | welche logistischen Daten die Rate bestimmen; optional mit Grouping Rule |
| **Rounding Profile** | ob und wie gerundet wird |
| **Adjustment Profile** | Berechnungsbasen anpassen, z. B. Bruttogewicht auf frachtpflichtiges Gewicht |
| **Dimensional Weight Profile** | Faktor für Volumengewicht, z. B. imperial 166 oder 194, auch metrisch |
| **Calculation Method Type / Calculation Method** | Sonder-Berechnung, z. B. Break-Weight |

## Reiter Classification

- **Mandatory**: kann TM die Position nicht berechnen, gibt es eine Warnung; bei der Rechnungserstellung vor der Übergabe an S/4HANA MM einen Fehler.
- **Tax**: die Kosten sind eine Steuer.
- **Statistical Charge**: nur zur Information, wird dem Kunden nicht berechnet.

## Reiter Preconditions und Notes

Im Feld **Precondition Rule** steht eine Regel, die anhand der logistischen Daten prüft, ob die Position verarbeitet wird. Unter Notes stehen Notizen nach Texttyp.

# Resolution Base

Die Resolution Base sagt, auf welcher Ebene des Belegs die Daten für die Rate gelesen werden. Mit Grouping Rule werden ausgewählte Daten (z. B. Stages) gruppiert; die Gruppe ist dann Basis einer neuen Kostenposition.

| Resolution Base | Wann? |
|---|---|
| **Root** | Kopf des Belegs (Freight Order, Booking, Forwarding Order), z. B. Rate nach Bruttogewicht des Auftrags |
| **Stage** | Stage-Attribute, z. B. Entfernung vom Versender zum Ladehafen |
| **Container** | Attribute auf Container-Ebene, z. B. Equipment Type 22GP |
| **Product** | Produktmenge, -gewicht, -volumen |
| **Package** | Berechnung je Packstück |

Weitere Werte laut Kurs: Booking, Main Item.

:::pitfall
Steht eine Information nur auf Container-Ebene (z. B. Equipment Type), braucht die Position die Resolution Base **Container**. Sonst ist die Information für die Kostenberechnung nicht verfügbar.
:::

# Quiz

:::quiz
Frage: Was gilt für die erste Summenzeile eines Kalkulationsblatts?
- [ ] Sie braucht einen Charge Type.
- [x] Sie ist Pflicht, nicht löschbar, und nur die Rundungsregel ist pflegbar.
- [ ] Man kann sie durch eine Subtotal-Zeile ersetzen.
:::

:::quiz
Frage: Was bewirkt Compare High/Low Value mit Operation High?
- [ ] Alle Positionen werden addiert.
- [x] Die teuerste Position bleibt, die billigeren werden deaktiviert.
- [ ] Die Position mit dem niedrigsten Wert bleibt.
:::

:::quiz
Frage: Welche Resolution Base braucht man, um nach Equipment Type des Containers zu berechnen?
- [ ] Root
- [ ] Stage
- [x] Container
- [ ] Product
:::

# Szenario-Übung

:::exam Kundenfrage
"Unser Carrier berechnet eine Grundfracht nach Gewicht, einen Treibstoffzuschlag und eine Gebühr je Container-Typ. Gefahrgutzuschlag nur bei Gefahrgut. Die Mehrwertsteuer wollen wir sehen, aber nicht als Frachtkosten behandeln. Fehlt die Grundfracht, darf keine Rechnung entstehen."
:::

:::solution Musterantwort
1. **Kalkulationsblatt** mit Pflicht-Summenzeile oben, darunter Standard-Zeilen je Charge Type.
2. **Grundfracht:** Standard-Zeile, Rate Table nach Gewicht, Resolution Base Root (Bruttogewicht des Auftrags); Reiter Classification **Mandatory** - fehlt sie, gibt es bei der Rechnungserstellung einen Fehler.
3. **Treibstoffzuschlag:** Standard-Zeile mit Index Table.
4. **Container-Gebühr:** Resolution Base **Container**, sonst ist der Equipment Type nicht verfügbar.
5. **Gefahrgutzuschlag:** Logistical Data Specification Dangerous Goods oder Precondition Rule.
6. **Steuer:** Classification **Tax**.
:::

# Quellen

- SAP Learning, Kurs S4TM3, Unit 2, Lektion "Defining Calculation Sheets", gelesen am 11.12.2026.

## Karte
Frage: Was ist ein Calculation Sheet in SAP TM?
Antwort: Eine hierarchische Tabelle zur Berechnung von Transportkosten: welche Charge Types für einen Beleg erlaubt sind, in welcher Reihenfolge und wie sie berechnet werden.
Quelle: SAP Learning S4TM3 U2 L5

## Karte
Frage: Welche 3 Teile hat ein Calculation Sheet?
Antwort:
- General Data (Charge Usage)
- Hierarchy Items (Instruction, Charge Type, Berechnungsanweisung)
- Preconditions and General Terms
Quelle: SAP Learning S4TM3 U2 L5

## Karte
Frage: Welche 4 Instruction Types gibt es im Calculation Sheet?
Antwort:
- Sum
- Subtotal
- Standard
- Compare High/Low Value
Quelle: SAP Learning S4TM3 U2 L5

## Karte
Frage: Was gilt für die erste Sum-Zeile eines Calculation Sheet?
Antwort: Sie ist Pflicht, nicht löschbar, hat keinen Charge Type; nur die Rundungsregel ist pflegbar.
Erklärung: Sie bildet die Summe aller Zeilen darunter.
Quelle: SAP Learning S4TM3 U2 L5

## Karte
Frage: Was bewirkt der Instruction Type Compare High/Low Value?
Antwort: Er wählt aus zwei oder mehr Zeilen nach höchstem oder niedrigstem Wert (Attribut Operation); mit High bleibt die teuerste Position, die billigeren werden deaktiviert.
Quelle: SAP Learning S4TM3 U2 L5

## Karte
Frage: Was muss für eine Prozent-Position im Calculation Sheet gelten?
Antwort: Sie muss auf eine Position oder Zwischensumme mit absolutem Wert verweisen.
Quelle: SAP Learning S4TM3 U2 L5

## Karte
Frage: Was bewirkt das Feld Amount auf dem Reiter Rate einer Kalkulationsblattposition?
Antwort: Die Position wird nicht berechnet, sondern ist immer genau dieser Betrag.
Quelle: SAP Learning S4TM3 U2 L5

## Karte
Frage: Worin unterscheiden sich Rate Table und Rate Table Determination Rule an einer Kalkulationsblattposition?
Antwort:
- Rate Table: Ratentabelle fest vorgegeben
- Rate Table Determination Rule: Ratentabelle wird per Condition oder BAdI ermittelt
Quelle: SAP Learning S4TM3 U2 L5

## Karte
Frage: Was bedeutet Manual Charge Item an einer Kalkulationsblattposition?
Antwort: TM berechnet die Position nicht, sondern erwartet einen manuell eingegebenen Betrag.
Quelle: SAP Learning S4TM3 U2 L5

## Karte
Frage: Welche 3 Kennzeichen gibt es auf dem Reiter Classification einer Kalkulationsblattposition?
Antwort:
- Mandatory: nicht berechenbar -> Warnung, bei Rechnungserstellung Fehler
- Tax: Kosten sind eine Steuer
- Statistical Charge: nur informativ, nicht an den Kunden berechnet
Quelle: SAP Learning S4TM3 U2 L5

## Karte
Frage: Was legt die Resolution Base einer Kalkulationsblattposition fest?
Antwort: Aus welcher Ebene der logistischen Daten die Rate bestimmt wird, z. B. Root, Stage, Container, Product, Package.
Erklärung: Mit einer Grouping Rule lassen sich Daten (z. B. Stages) gruppieren; die Gruppe wird Basis einer neuen Kostenposition.
Quelle: SAP Learning S4TM3 U2 L5

## Karte
Frage: Welche Resolution Base braucht man für eine Rate nach Bruttogewicht des ganzen Auftrags, welche für eine Rate je Packstück?
Antwort: Root für das Bruttogewicht des Auftrags, Package für die Berechnung je Packstück.
Quelle: SAP Learning S4TM3 U2 L5

## Karte
Frage: Warum braucht eine Kostenposition nach Equipment Type die Resolution Base Container?
Antwort: Weil der Equipment Type auf Container-Ebene steht und sonst für die Kostenberechnung nicht verfügbar ist.
Quelle: SAP Learning S4TM3 U2 L5

## Karte
Frage: Wofür ist das Adjustment Profile an einer Kalkulationsblattposition?
Antwort: Es passt Berechnungsbasen an, z. B. das Bruttogewicht so, dass nur das frachtpflichtige Gewicht für den Zugriff auf die Ratentabelle zählt.
Quelle: SAP Learning S4TM3 U2 L5

## Karte
Frage: Welche Festwerte hat der Instruction Type einer Kalkulationsblattposition im System?
Antwort:
- `SUM` Summe
- `SUBTTL` Zwischensumme
- `STND` Standard
- `EVAL` Positionszeilenauswahl
- `COST` Kosten
Erklärung: Domäne `/SCMTMS/TCC_CLC_RES_INSTR`, Feld in der Vorlagenposition `/SCMTMS/C_TCCSIT`.
Quelle: U20 Mandant 510 gesehen (DD07T)
