---
bereich: SAP TM > Prozess
lektion: P070 Vereinbarungsfindung und Berechnungsregeln 1
nummer: P070
stufe: 3
quellen: SAP Learning S4TM3 U3 L2 "Determining Agreements and Charge Calculation Rules"
---

# Lernziel

Nach dieser Lektion kannst du den Ablauf der Kostenberechnung in der Freight Order und die Ermittlung des Frachtsatzes in Schritten beschreiben, die Zonenhierarchie bei der Ratensuche erklären und die Vorbedingungen in Vereinbarungspositionen und Kalkulationsblättern unterscheiden. Die eigentliche Vereinbarungsfindung (Priorität, manuelle Auswahl, Regeln) folgt in P071.

# Ablauf der Kostenberechnung

```diagram
Daten sammeln : Belege, Customizing, BRF+-Conditions, Stammdaten, BAdIs
Freight Agreement ermitteln
Werte je Charge Type im Calculation Sheet berechnen
Log des Berechnungslaufs halten
Ergebnis in der Freight Order anzeigen
```

Die Daten kommen aus den Transaktionsobjekten Freight Order, Freight Booking, Service Order, Stage, Item und Container sowie aus Konfiguration, BRF+-Conditions, Stammdaten und eventuellen BAdI-Implementierungen.

# Ermittlung des Frachtsatzes

Je Kalkulationsblattposition geht TM so vor:

1. Aus der Position: **Calculation Base** und **Rate Table** bestimmen.
2. Zu den Dimensionen (Skalen) der Ratentabelle die **logistischen Daten** holen.
3. Aus dem **Calculation Profile** die Basis für das Berechnungsdatum bestimmen (P069).
4. Den passenden **Ratentabellensatz** finden, dann die **Calculation Rule**.
5. Den Betrag berechnen.

## Zonenhierarchie

Die Transportzone wird flexibel abgeleitet. Raten muss man nicht für jeden Wert pflegen, sondern auf der passenden Ebene. Findet TM keine Rate, geht es in der **Zonenhierarchie nach oben**, bis eine Rate gefunden ist.

# Vorbedingungen in Vereinbarungspositionen

Die Positionen einer Vereinbarung sind ihre **Calculation Sheets**. Ob eine Position verwendet wird, steuern Vorbedingungen - auf zwei Wegen:

| Weg | Wie |
|---|---|
| **Built-in Preconditions** | vordefinierte Kriterien an der Position |
| **BRFplus Preconditions** | BRFplus-Condition oder BAdI mit Ergebnis true/false; bei true wird das Calculation Sheet berücksichtigt |

Built-in Preconditions an der Vereinbarungsposition:

- **Trade Lanes**: Quellort, Quellzone, Zielort, Zielzone, Mode of Transport, Means of Transport
- **Partners**: Business Partner
- **Item Precondition**: bis zu sieben vordefinierte Bedingungen

| Item Precondition | wählt einen bestimmten |
|---|---|
| `CONSL_TYPE` | Air Waybill Type |
| `CONT_BASIS` | Contract Basis |
| `MOT` | Transportation Mode |
| `MOVEM_TYPE` | Movement Type |
| `SERVICE_LV` | Service Level |
| `SHIPMENT` | Shipping Type |
| `STAGE_CAT` | Stage Category |

Die BRFplus-Vorbedingung ist eine Condition vom Condition Type **`TCM_PRECON`**. Man trägt sie im Feld **Precondition Rule** auf dem Reiter Precondition in den Positionsdetails der Vereinbarung ein.

# Vorbedingungen im Kalkulationsblatt

Auch einzelne **Kalkulationsblattpositionen** (Kostenzeilen) lassen sich ein- und ausschalten:

| Built-in | Kriterium |
|---|---|
| **Trade Lanes** | Quellort, Quellzone, Zielort, Zielzone, Mode of Transport, Means of Transport |
| **Service** | Service Level |
| **Business Partner** | Business Partner |

Oder eine **BRFplus-Condition bzw. ein BAdI** mit Ergebnis true/false, gepflegt an der Kostenposition auf dem Reiter Precondition.

:::important
Zwei Ebenen: Vorbedingungen an der **Vereinbarungsposition** entscheiden über ein ganzes Calculation Sheet, Vorbedingungen im **Calculation Sheet** über eine einzelne Kostenzeile.
:::

# Quiz

:::quiz
Frage: Was macht TM, wenn für eine Transportzone keine Rate gepflegt ist?
- [ ] Die Position wird mit 0 berechnet.
- [x] Es geht in der Zonenhierarchie nach oben, bis es eine Rate findet.
- [ ] Es nimmt die Rate der Zielzone.
:::

:::quiz
Frage: Welcher Condition Type wird für BRFplus-Vorbedingungen an Vereinbarungspositionen verwendet?
- [x] `TCM_PRECON`
- [ ] `TCM_FAGDET`
- [ ] `TCM_FAGDEX`
Erklärung: `TCM_FAGDET` und `TCM_FAGDEX` gehören zur Vereinbarungsfindung (P071).
:::

:::quiz
Frage: Welche Item Precondition wählt einen bestimmten Service Level?
- [ ] `MOT`
- [x] `SERVICE_LV`
- [ ] `STAGE_CAT`
:::

# Szenario-Übung

:::exam Kundenfrage
"In unserer Freight Agreement mit einem Carrier gibt es ein Kalkulationsblatt für Straße und eines für Schiene. Je nach Verkehrsträger soll nur das passende gelten. Innerhalb des Straßenblatts soll der Expresszuschlag nur beim Service Level Express berechnet werden. Raten haben wir nur für Regionen gepflegt, nicht für jede Postleitzahl."
:::

:::solution Musterantwort
1. **Blatt je Verkehrsträger:** Built-in Item Precondition `MOT` an der jeweiligen Vereinbarungsposition; alternativ Trade Lane mit Mode of Transport oder BRFplus-Condition (`TCM_PRECON`) im Feld Precondition Rule.
2. **Expresszuschlag:** Vorbedingung im Calculation Sheet an der Kostenzeile, Built-in **Service** (Service Level).
3. **Regionen:** Zonenhierarchie - TM sucht die Rate von der feinen Zone aufwärts, bis es eine gepflegte Rate findet.
:::

# Quellen

- SAP Learning, Kurs S4TM3, Unit 3, Lektion "Determining Agreements and Charge Calculation Rules" (erster Teil bis "BRFplus Preconditions in Calculation Sheets"), gelesen am 11.12.2026.

## Karte
Frage: In welchen 5 Schritten läuft die Kostenberechnung in der Freight Order ab?
Antwort:
1. Daten sammeln
2. Freight Agreement ermitteln
3. Werte je Charge Type im Calculation Sheet berechnen
4. Log des Laufs halten
5. Ergebnis in der Freight Order anzeigen
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Woher sammelt TM die Daten für die Kostenberechnung der Freight Order?
Antwort:
- Transaktionsobjekte (Freight Order, Freight Booking, Service Order, Stage, Item, Container)
- Konfigurationsobjekte
- BRF+-Conditions
- Stammdaten
- BAdI-Implementierungen
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: In welchen 5 Schritten ermittelt TM den Frachtsatz einer Kalkulationsblattposition?
Antwort:
1. Calculation Base und Rate Table aus der Position
2. logistische Daten zu den Skalen der Ratentabelle
3. Basis des Berechnungsdatums aus dem Calculation Profile
4. passender Ratentabellensatz, dann Calculation Rule
5. Betrag berechnen
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Wie nutzt TM die Zonenhierarchie bei der Ratensuche?
Antwort: Es geht in der Zonenhierarchie nach oben, bis es eine Rate findet; Raten müssen deshalb nur auf der passenden Ebene gepflegt sein.
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Welche 2 Arten von Vorbedingungen gibt es für Vereinbarungspositionen (Calculation Sheets in der Agreement)?
Antwort:
- Built-in Preconditions
- BRFplus Preconditions (BRFplus-Condition oder BAdI)
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Welche 3 Built-in Preconditions gibt es an Vereinbarungspositionen?
Antwort:
- Trade Lanes
- Partners
- Item Precondition
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Welche Kriterien hat die Built-in Precondition Trade Lanes?
Antwort: Quellort, Quellzone, Zielort, Zielzone, Mode of Transport, Means of Transport.
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Welche 7 Item Preconditions gibt es an Vereinbarungspositionen?
Antwort:
- `CONSL_TYPE` Air Waybill Type
- `CONT_BASIS` Contract Basis
- `MOT` Transportation Mode
- `MOVEM_TYPE` Movement Type
- `SERVICE_LV` Service Level
- `SHIPMENT` Shipping Type
- `STAGE_CAT` Stage Category
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Was wählt die Item Precondition `STAGE_CAT` aus?
Antwort: Eine bestimmte Stage Category.
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Welcher Condition Type wird für BRFplus-Vorbedingungen an Vereinbarungspositionen genutzt, und wo trägt man die Condition ein?
Antwort: `TCM_PRECON`; im Feld Precondition Rule auf dem Reiter Precondition der Positionsdetails der Vereinbarung.
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Was bewirkt das Ergebnis true einer BRFplus-Vorbedingung an einem Calculation Sheet?
Antwort: Das Calculation Sheet wird für die Kostenberechnung berücksichtigt (bei false nicht).
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Welche 3 Built-in Preconditions gibt es im Calculation Sheet für einzelne Kostenzeilen?
Antwort:
- Trade Lanes
- Service (Service Level)
- Business Partner
Erklärung: Alternativ BRFplus-Condition oder BAdI, gepflegt an der Kostenposition auf dem Reiter Precondition.
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Worin unterscheiden sich Vorbedingungen an der Vereinbarungsposition und im Calculation Sheet?
Antwort:
- an der Vereinbarungsposition: entscheiden über ein ganzes Calculation Sheet
- im Calculation Sheet: entscheiden über eine einzelne Kostenzeile
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Wie heißt der Condition Type `TCM_PRECON` im System?
Antwort: Vorbedingung Kostenberechnung
Erklärung: Weitere TCM-Condition-Types u. a. `TCM_FAGDET` (Frachtvereinbarung ermitteln), `TCM_TCCS_DET` (Kostenberechnungsschema ermitteln), `TCM_RATE` (Tarifpreistabelle ermitteln).
Quelle: U20 Mandant 510 gesehen (`/SCMTMS/C_CONDTT`)
