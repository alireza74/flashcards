---
bereich: SAP TM > Prozess
lektion: P073 Sonderkosten 2
nummer: P073
stufe: 3
quellen: SAP Learning S4TM3 U3 L3 "Understanding Special Charges"
---

# Lernziel

Nach dieser Lektion kannst du erklären, was Calculation Methods sind, Clipping und Break-Weight an einem Beispiel durchrechnen und die drei Schritte für ereignisbasierte Kosten (Event-Based Charges) mit Berechnungsbasen, Event Profile und Kalkulationsblatt beschreiben.

# Calculation Methods

Eine **Calculation Method** berechnet Kosten nach einer bestimmten Logik, z. B. mit Break-Weight oder Deficit Weight. Man legt sie im Kalkulationsblatt **je Charge Type** fest; das System wendet sie bei der Berechnung dieser Kostenart an. Über Calculation Method Types lassen sich auch kundeneigene Logik oder Sonderformeln einbinden.

Übliche Methoden in der Transportbranche: Clipping, Break-Weight, Deficit Weight Rating, Most Expensive Main Carriage, interne Kostenberechnung, externe Systeme. Auch `FUEL_SURCHARGE` (P072) ist eine Calculation Method.

- Customizing: Transportation Management -> Basic Functions -> Charge Calculation -> Enhancements to Charge Calculation Engine -> **Define Calculation Methods**
- Kalkulationsblatt in Fiori: Charge Management -> **Create/Edit Calculation Sheet**

## In U20: Calculation Method Types und Klassen

Der Calculation Method Type ist ein einstelliger Code (Domäne `/SCMTMS/TCM_CALC_METHOD_CODE`, U20 Mandant 510):

| Code | Bedeutung |
|---|---|
| (leer) | Standard |
| `1` | Break-Weight |
| `2` | Clipping |
| `3` | Deficit Weight Rating |
| `5` | Other (Extension) |
| `6` | External System |
| `9` | Internal Charge Calculation |
| `A` | Air Freight: Standard Rating |
| `B` | Air Freight: Break-Weight Rating (SCR/GCR) |
| `C` | Fuel Surcharge Calculation |

Die Tabelle `/SCMTMS/C_CALMCL` ordnet Code und Methodenname einer Klasse zu, z. B. `2` -> `/SCMTMS/CL_TCC_CALC_CLIPPING`, `2` / `CLIPPING_V2` -> `/SCMTMS/CL_TCC_CALC_CLIP_V2`, `1` -> `/SCMTMS/CL_TCC_CALC_BRKWEIGHT`, `3` -> `/SCMTMS/CL_TCC_CALC_DWR`, leer -> `/SCMTMS/CL_TCC_CALC_STND`.

## Clipping

Auf dem Reiter **Basic Data** der Kostenzeile (z. B. Charge Type `BASE`) trägt man als Calculation Method Type **Clipping** ein und ordnet die Ratentabelle zu. Das System rechnet dann **Skalenstufe für Skalenstufe** durch und summiert die Ergebnisse. Eine Skalenposition muss einen **relativen** Berechnungstyp haben.

| Skalenstufe | Rate |
|---|---|
| bis 5 t | USD 50 absolut |
| bis 7 t | USD 14 je t |
| bis 10 t | USD 13 je t |
| bis 15 t | USD 12 je t |

Ladung 12 t:

| Teil | Rechnung | Betrag |
|---|---|---:|
| erste 5 t | absolut | USD 50 |
| 2 t (bis 7 t) | 2 * 14 | USD 28 |
| 3 t (bis 10 t) | 3 * 13 | USD 39 |
| 2 t (Rest bis 15 t) | 2 * 12 | USD 24 |
| **Summe** | | **USD 141** |

Ohne Clipping fallen die 12 t in die Stufe "bis 15 t": 12 * 12 = **USD 144**.

## Break-Weight

Bei Break-Weight vergleicht das System die **nächste** Rate mit der aktuellen und nimmt die **günstigere**.

# Ereignisbasierte Kosten

SAP Event Management (EM) und SAP Global Track and Trace (GTT) liefern mit TM Visibility-Szenarien für Freight Orders, Freight Bookings und Freight Units.

- **Expected Event:** vordefinierter Meilenstein mit Plandatum (z. B. Loading Begin, Loading End, Departure). Wird er gemeldet, entsteht das Istdatum: Regular, Early oder Late Event.
- **Unexpected Event:** nicht vorgesehen (Stau, Unfall), ohne Plandatum, nur mit Istdatum; kann mit einem Expected Event verknüpft werden.
- Ereignisse lassen sich über den Belegfluss weitergeben (Unloading Start der FO erzeugt Unloading Start der FU) und können die **Bezahlung des Carriers** über FO und FB beeinflussen.

```
Delay = Actual Date/Time - Planned Date/Time (oder Estimated Date/Time) - Grace Days
```

- **Actual** und **Planned** kommen aus SAP EM.
- **Estimated** gilt ohne EM-Integration: das Ereignis wird direkt in TM ohne Plandatum angelegt.
- **Grace Days** (Free Days) pflegt man in den Stammdaten des Charge Managements.

## Schritt 1: Berechnungsbasen

Customizing: Transportation Management -> Basic Functions -> Charge Calculation -> Data Source Binding -> **Define Calculation Bases**

| Calculation Base | Field Assignment | Helper Class |
|---|---|---|
| `ACTUAL_DATE` | `ACTUAL_DATE` | `/SCMTMS/CL_TCC_CB_CONV_TS` |
| `ESTD_DATE` | `ESTIMATED_DATE` | `/SCMTMS/CL_TCC_CB_CONV_TS` |
| `PLANNED_DATE` | `EXP_END_DATE` | `/SCMTMS/CL_TCC_CB_CONV_TS` |
| `DELAY` | - | `/SCMTMS/CL_TCC_CB_DELAY` |
| `GRACE_DAYS` | - | `/SCMTMS/CL_TCC_CB_REL_CBASE` |

Die drei Datumswerte kommen aus EM. `DELAY` und `GRACE_DAYS` kommen nicht aus EM, sind aber für den genauen Verzug nötig. Für `DELAY` muss die **Related Calculation Base** `GRACE_DAYS` gepflegt sein (Dialogstruktur Related Calculation Base).

:::important U20 Mandant 510
In der Tabelle `/SCMTMS/C_CBASE` sind `ACTUAL_DATE`, `ESTD_DATE`, `PLANNED_DATE` (Skalenbasis `DATE`) und `GRACE_DAYS` (Skalenbasis `DAYS`) wie im Kurs angelegt. `DELAY` fehlt, und die Tabelle der Related Calculation Bases `/SCMTMS/C_RCBASE` ist leer. Ereignisbasierte Kosten sind in 510 also nicht fertig eingerichtet. Die Hilfsklassen gibt es alle (Paket `/SCMTMS/FE_TCC_ENGINE`); Event Profiles stehen in `/SCMTMS/C_EVTPRF` (dort nur `TEST`).
:::

## Schritt 2: Event Profile

Customizing: Transportation Management -> Basic Functions -> Charge Calculation -> Basic Settings -> **Define Event Profiles**

- **Charge Type:** die Kostenart, die im Kalkulationsblatt verwendet wird
- **Event, Event Reason, Event Status:** auf welches Ereignis sich der Verzug bezieht
- **Referenced Event, Reference Event Reason, Referenced Event Status:** welcher von mehreren gemeldeten Delays zählt (z. B. bezogen auf Loading Begin oder Unloading End)
- **Business Document:** Forwarding Order Charge Calculation, Freight Order Charge Calculation, Forwarding Order Internal Charge Calculation, Freight Order Internal Charge Calculation

## Schritt 3: Event Profile der Belegart zuordnen

In Define Forwarding Order Types, Define Freight Booking Types oder Define Freight Order Types.

## Kalkulationsblatt

- Neue Zeile mit dem Charge Type aus dem Event Profile.
- Herkunft des Betrags: Festbetrag, Ratentabelle, Rate Table Determination Condition usw.
- Berechnungsbasis für den Verzug mit Hilfsklasse `/SCMTMS/CL_TCC_CB_DELAY`; Preiseinheit 1 und Mengeneinheit `DAY` heißt: Betrag mal Verzugstage.
- Reiter **Related Calculation Base:** `GRACE_DAYS`, Quantity (freie Tage, Stunden oder Minuten), Unit of Measure.

```diagram
Actual und Planned aus EM : Ereignis laut Event Profile
> Differenz
Verzug ohne Grace Days
> minus Grace Days
Berechnungsrelevanter Verzug
> mal Ratenbetrag
Kosten in FO oder FB
```

# Quiz

:::quiz
Frage: Ratenstufen bis 5 t USD 50 absolut, bis 7 t USD 14/t, bis 10 t USD 13/t, bis 15 t USD 12/t. Was kostet eine Ladung von 12 t mit Clipping?
- [x] USD 141
- [ ] USD 144
- [ ] USD 156
:::

:::quiz
Frage: Woher kommt das Datum für den Verzug, wenn TM nicht mit SAP EM integriert ist?
- [ ] Aus `PLANNED_DATE`
- [x] Aus dem Estimated Date/Time, das beim Anlegen des Ereignisses in TM eingegeben wird
- [ ] Aus den Grace Days
:::

:::quiz
Frage: Wo legt man fest, auf welches Ereignis sich die ereignisbasierten Kosten beziehen?
- [ ] In der Ratentabelle
- [x] Im Event Profile
- [ ] In der Freight Order selbst
:::

# Szenario-Übung

:::exam Kundenfrage
"Wenn der Carrier später als geplant liefert, wollen wir ihm pro Verzugstag einen Betrag abziehen, aber erst ab dem zweiten Tag. Die Ankunft melden die Carrier über SAP Event Management. Außerdem rechnet er Gewichtsstaffeln ab, bei denen jede Stufe einzeln berechnet und aufaddiert werden soll."
:::

:::solution Musterantwort
1. **Staffel stufenweise:** Calculation Method Type Clipping auf der Kostenzeile (z. B. `BASE`), Reiter Basic Data; eine Skalenposition mit relativem Berechnungstyp.
2. **Berechnungsbasen:** `ACTUAL_DATE`, `PLANNED_DATE`, `DELAY`, `GRACE_DAYS` (Define Calculation Bases); für `DELAY` Related Calculation Base `GRACE_DAYS`.
3. **Event Profile:** Charge Type für die Verzugskosten, Event (z. B. Ankunft) mit Reason/Status, ggf. Referenced Event; Business Document Freight Order Charge Calculation; Profil der Freight-Order-Art zuordnen.
4. **Kalkulationsblatt:** Zeile mit diesem Charge Type, Festbetrag, Preiseinheit 1, Einheit `DAY`; Reiter Related Calculation Base: `GRACE_DAYS` mit Quantity 1 Tag.
5. **Ergebnis:** Delay = Actual - Planned - Grace Days, mal Betrag je Tag.
:::

# Quellen

- SAP Learning, Kurs S4TM3, Unit 3, Lektion "Understanding Special Charges", Abschnitte Calculation Methods, Clipping, Event-Based Charges, gelesen am 11.12.2026.
- U20 Mandant 510: Domäne `/SCMTMS/TCM_CALC_METHOD_CODE`, Tabellen `/SCMTMS/C_CALMCL`, `/SCMTMS/C_CBASE`, `/SCMTMS/C_RCBASE`, `/SCMTMS/C_EVTPRF`, gesehen am 11.12.2026.

## Karte
Frage: Wo legt man fest, welche Calculation Method für eine Kostenart gilt?
Antwort: Im Kalkulationsblatt, je Charge Type.
Erklärung: Definiert werden die Methoden im Customizing unter Enhancements to Charge Calculation Engine -> Define Calculation Methods.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Was macht die Calculation Method Clipping?
Antwort: Rechnet die Menge Skalenstufe für Skalenstufe durch und summiert die Ergebnisse.
Erklärung: Eine Skalenposition muss einen relativen Berechnungstyp haben.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Warum ist 12 t mit Clipping günstiger als ohne (Stufen 5 t USD 50 abs., 7 t 14/t, 10 t 13/t, 15 t 12/t)?
Antwort: Mit Clipping 50 + 28 + 39 + 24 = USD 141; ohne Clipping 12 t * 12 = USD 144.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Was macht die Calculation Method Break-Weight?
Antwort: Sie vergleicht die nächste Rate mit der aktuellen und nimmt die günstigere.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Wie berechnet TM den Verzug für ereignisbasierte Kosten?
Antwort: Delay = Actual Date/Time - Planned Date/Time (oder Estimated Date/Time) - Grace Days
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Welche 5 Berechnungsbasen braucht man für ereignisbasierte Kosten?
Antwort:
- `ACTUAL_DATE`
- `PLANNED_DATE`
- `ESTD_DATE`
- `DELAY`
- `GRACE_DAYS`
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Welche Hilfsklasse gehört zur Berechnungsbasis `DELAY`?
Antwort: `/SCMTMS/CL_TCC_CB_DELAY`
Erklärung: `GRACE_DAYS` nutzt `/SCMTMS/CL_TCC_CB_REL_CBASE`, die Datumsbasen `/SCMTMS/CL_TCC_CB_CONV_TS`.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Welche Berechnungsbasis muss für `DELAY` als Related Calculation Base gepflegt sein?
Antwort: `GRACE_DAYS`
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Wo pflegt man Event Profiles für ereignisbasierte Kosten?
Antwort: Customizing: Transportation Management -> Basic Functions -> Charge Calculation -> Basic Settings -> Define Event Profiles
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Was legt man im Event Profile fest?
Antwort:
- Charge Type
- Event, Event Reason, Event Status
- Referenced Event, Reason, Status
- Business Document
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Welchen Belegarten kann man ein Event Profile zuordnen?
Antwort:
- Forwarding Order Type
- Freight Booking Type
- Freight Order Type
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Wie pflegt man die freien Tage für ereignisbasierte Kosten im Kalkulationsblatt?
Antwort: Reiter Related Calculation Base: `GRACE_DAYS` mit Quantity und Unit of Measure.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Woher kommt das Estimated Date/Time bei ereignisbasierten Kosten?
Antwort: Ohne EM-Integration wird das Ereignis direkt in TM ohne Plandatum angelegt; das dabei eingegebene geschätzte Datum gilt.
Quelle: SAP Learning S4TM3 U3 L3

## Karte
Frage: Welche Codes hat der Calculation Method Type für Break-Weight, Clipping und Fuel Surcharge?
Antwort:
- `1` Break-Weight
- `2` Clipping
- `C` Fuel Surcharge Calculation
Erklärung: Leer = Standard; weitere: `3` Deficit Weight Rating, `5` Other (Extension), `6` External System, `9` Internal Charge Calculation, `A`/`B` Air Freight.
Quelle: U20 Mandant 510 gesehen, Domäne `/SCMTMS/TCM_CALC_METHOD_CODE`

## Karte
Frage: In welcher Tabelle ist hinterlegt, welche Klasse eine Calculation Method rechnet?
Antwort: `/SCMTMS/C_CALMCL` (Code und Methodenname -> Klasse)
Erklärung: Z. B. `2` -> `/SCMTMS/CL_TCC_CALC_CLIPPING`, `1` -> `/SCMTMS/CL_TCC_CALC_BRKWEIGHT`.
Quelle: U20 Mandant 510 gesehen, Tabelle `/SCMTMS/C_CALMCL`
