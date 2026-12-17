---
bereich: SAP TM > Customizing
lektion: P090 Organisationszuordnung und Nummernkreise
nummer: P090
stufe: 3
quellen: SAP-Hilfe S/4HANA 2025 "Define Number Range Intervals for Freight Order Management", "Settings for the Forwarding Order", "Waybill Stock Definition"; Lektionen P007, P034, P069, P077, P087
datum: 2026-12-11
---

# Lernziel

Du weißt, wo die **Nummernkreise** der TM-Belege gepflegt werden und wie ein Beleg seine Nummer bekommt. Du kennst die **Waybill Stocks** für Frachtbriefnummern und siehst, wie Organisationseinheiten dabei und an anderen Stellen den Belegen zugeordnet werden.

# Nummernkreise der Belege

Ein Beleg bekommt beim Anlegen eine eindeutige Nummer aus dem **Intervall, das seiner Belegart zugeordnet ist**.

| Belege | Customizing (SPRO > Transportation Management) |
|---|---|
| Freight Unit, Freight Order, Freight Booking | Freight Order Management > Define Number Range Intervals for Freight Order Management |
| Forwarding Order | Forwarding Order Management > Define Number Range Intervals for Forwarding Order Management |
| Freight Settlement Document | Settlement > Freight Settlement > Define Number Range Intervals for Freight SDs |

So legst du ein Intervall an:

1. Schlüssel mit höchstens **zwei Zeichen** (alphanumerisch).
2. Unter- und Obergrenze eingeben. Intervalle dürfen sich **nicht überschneiden**.
3. Den Schlüssel in der **Belegart** eintragen (z. B. Define Freight Order Types).

**Einmal-Lokationen** (SAP-Hinweis **2981536**): Nummernkreisobjekt `/SCMTMS/OT` in `SNRO`, Standardintervall `01`. TM nimmt das Intervall, das nach der Nummer zuerst sortiert. Für einen eigenen Nummernkreis legt man darum z. B. Intervall `00` an. Intervalle werden nicht automatisch in einen Transportauftrag aufgenommen: manuell über Intervall > Transportieren.

# Waybill Stocks: Frachtbriefnummern

Neben der Belegnummer brauchen Transporte oft eine **Frachtbriefnummer** (House B/L, House Air Waybill, Master Air Waybill, Tracking-Nummer). Dafür gibt es **Waybill Stocks**, also Nummernvorräte. Gepflegt in der App **Waybill Number Stocks**, Voraussetzung sind Number Stock Types (Master Data > Waybill Stock > Define Waybill Number Stock Types).

| Vorrat | Hängt an |
|---|---|
| House Waybill | Sales Organization und Ordering Party |
| Master Waybill | Purchasing Organization und Carrier (MAWB mit Airline Code) |
| Tracking Number (Parcel) | Purchasing Organization und Carrier |

Bei House Waybills sucht das System den Vorrat in dieser Reihenfolge:

```diagram
Sales Organization + Ordering Party
> nichts gefunden
nur Ordering Party
> nichts gefunden
nur Sales Organization
> nichts gefunden
übergeordnete Organisation in PPOME
```

:::pitfall
Ein Speditionsauftrag mit Verkehrsart Luft braucht einen **Air Waybill Type**, bevor man eine Nummer ziehen kann.
:::

Master-Waybill-Nummern kann man an eine andere Purchasing Organization **delegieren**, z. B. von Berlin nach Frankfurt. In der Speditionsauftragsart lässt sich das Ziehen von HBL/HAWB-Nummern abschalten.

# Organisationszuordnung im Überblick

Wo Organisationseinheiten an Belege und Einstellungen kommen, aus früheren Lektionen:

| Was | Wie | Lektion |
|---|---|---|
| Organisationsmodell | `PPOCE` anlegen, `PPOME` ändern | P007, P080 |
| Organisationen der Freight Order | Bedingung, dann Org-Einheit des Nutzers, dann Default | P034 |
| Sales Organization im Speditionsauftrag | Vorschlag aus der Speditionsauftragsart | P089 |
| Kostenberechnung | Charges Profile an der Organisationseinheit | P069 |
| Forwarding House, Intracompany | `PPOME`, Tab Org. Data | P087 |
| Frachtbriefnummern | Waybill Stocks je Sales/Purchasing Organization | diese Lektion |

# Quiz

:::quiz
Frage: Woher bekommt eine neue Freight Order ihre Nummer?
- [ ] aus dem Nummernkreis der Purchasing Organization
- [x] aus dem Nummernkreisintervall, das ihrer Belegart zugeordnet ist
- [ ] aus dem Waybill Stock
:::

:::quiz
Frage: Für eine House Waybill gibt es keinen Vorrat zur Kombination Sales Organization und Ordering Party. Wo sucht das System als Nächstes?
- [ ] bei der Sales Organization
- [x] bei der Ordering Party
- [ ] bei der Purchasing Organization
:::

# Quellen

- SAP-Hilfe S/4HANA 2025 "Define Number Range Intervals for Freight Order Management"
- SAP-Hilfe S/4HANA 2025 "Settings for the Forwarding Order"
- SAP-Hilfe S/4HANA 2025 "Waybill Stock Definition"
- S48600 U3 L2 (Hinweis Einmal-Lokationen), S4TM3 U4 L2 (FSD)

## Karte
Frage: Für welche 3 Belege pflegt man die Nummernkreise in Define Number Range Intervals for Freight Order Management?
Antwort:
- Freight Unit
- Freight Order
- Freight Booking
Erklärung: Pfad: Transportation Management > Freight Order Management > Define Number Range Intervals for Freight Order Management.
Quelle: SAP-Hilfe "Define Number Range Intervals for Freight Order Management"

## Karte
Frage: Wie bestimmt TM, aus welchem Nummernkreis ein neuer Frachtbeleg seine Nummer bekommt?
Antwort: Aus dem Nummernkreisintervall, das der Belegart im Customizing zugeordnet ist.
Quelle: SAP-Hilfe "Define Number Range Intervals for Freight Order Management"

## Karte
Frage: Welche Regeln gelten beim Anlegen eines Nummernkreisintervalls für Frachtbelege?
Antwort:
- Schlüssel höchstens zwei Zeichen, alphanumerisch
- Unter- und Obergrenze angeben
- Intervalle dürfen sich nicht überschneiden
- danach den Schlüssel in der Belegart eintragen
Quelle: SAP-Hilfe "Define Number Range Intervals for Freight Order Management"

## Karte
Bereich: SAP TM > Technik
Frage: In welchem Feld steht der Nummernkreis einer Belegart in `/SCMTMS/C_TORTY` und in `/SCMTMS/C_TRQTY`?
Antwort:
- `/SCMTMS/C_TORTY`: `NR_RANGE` (z. B. FO-Art `1000` -> `FO`, FU-Art `ZFU1` -> `FU`, Booking-Art `BSEA` -> `BO`)
- `/SCMTMS/C_TRQTY`: `NRANGE_INTERVAL` (z. B. `FWDS` -> `04`)
Erklärung: Daneben `NR_RANGE_HBL` (HBL-Nummernkreis) in der TOR-Art und `NRANGE_INT_TEMPL` (Vorlagen) in der TRQ-Art.
Quelle: U20 Mandant 510 gesehen (DD03L, Tabelleninhalte)

## Karte
Frage: Wo pflegt man die Nummernkreise für Speditionsaufträge?
Antwort: SPRO: Transportation Management > Forwarding Order Management > Define Number Range Intervals for Forwarding Order Management
Quelle: SAP-Hilfe "Settings for the Forwarding Order"

## Karte
Frage: Wie bekommen Einmal-Lokationen einen eigenen Nummernkreis?
Antwort: In `SNRO`, Objekt `/SCMTMS/OT`, ein Intervall anlegen, das vor dem Standard `01` sortiert, z. B. `00`.
Erklärung: TM sortiert die Intervalle nach der Nummer und nimmt das erste. Das benutzte Standardintervall lässt sich meist nicht löschen. Intervalle manuell transportieren (Intervall > Transportieren).
Quelle: SAP-Hinweis 2981536 (KBA); Verweis aus S48600 U3 L2

## Karte
Frage: Welches Nummernkreisobjekt vergibt die Nummern von Einmal-Lokationen?
Antwort: `/SCMTMS/OT`
Quelle: SAP-Hinweis 2981536

## Karte
Frage: Was ist ein Waybill Stock in TM?
Antwort: Ein Nummernvorrat, aus dem Belege wie Speditionsauftrag, Freight Order, Freight Booking oder Freight Unit Frachtbriefnummern bekommen.
Erklärung: Pflege in der App Waybill Number Stocks; Voraussetzung: Define Waybill Number Stock Types (Master Data > Waybill Stock).
Quelle: SAP-Hilfe "Waybill Stock Definition"

## Karte
Frage: An welchen Organisationsdaten hängen die 3 Arten von Waybill Stocks?
Antwort:
- House Waybill: Sales Organization und Ordering Party
- Master Waybill: Purchasing Organization und Carrier
- Tracking Number (Parcel): Purchasing Organization und Carrier
Quelle: SAP-Hilfe "Waybill Stock Definition"

## Karte
Frage: In welcher Reihenfolge sucht TM den Vorrat für eine House-Waybill-Nummer?
Antwort:
1. Sales Organization + Ordering Party
2. Ordering Party
3. Sales Organization
Erklärung: Findet TM keinen Vorrat, sucht es in `PPOME` die übergeordneten Organisationen ab.
Quelle: SAP-Hilfe "Waybill Stock Definition"

## Karte
Frage: Was tut TM, wenn es für einen Beleg keinen passenden Waybill Stock findet?
Antwort: Es geht in `PPOME` die übergeordneten Organisationen durch, bis eine einen Vorrat hat, und nimmt die Nummer von dort.
Quelle: SAP-Hilfe "Waybill Stock Definition"

## Karte
Frage: Was braucht ein Luftfracht-Speditionsauftrag, bevor man eine Waybill-Nummer ziehen kann?
Antwort: Einen Air Waybill Type.
Quelle: SAP-Hilfe "Waybill Stock Definition"

## Karte
Frage: Was bedeutet es, eine Master-Waybill-Nummer an eine Purchasing Organization zu delegieren?
Antwort: Die Nummer wird einer anderen Purchasing Organization bereitgestellt; zieht diese eine Nummer, steht ihr die delegierte Nummer im Beleg zur Verfügung.
Erklärung: Beispiel: Berlin delegiert eine MAWB-Nummer an FRA001 in Frankfurt.
Quelle: SAP-Hilfe "Waybill Stock Definition"
