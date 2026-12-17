---
bereich: SAP TM > Prozess
lektion: P069 Customizing der Kostenberechnung
nummer: P069
stufe: 3
quellen: SAP Learning S4TM3 U3 L1 "Configuring Charge Calculation"
---

# Lernziel

Nach dieser Lektion kannst du erklären, was im Calculation Profile und im Charges Profile steht, wie das Calculation Profile an Organisation und Business Partner kommt und welche Einstellungen der Freight Order Type für die Kostenberechnung braucht.

# Calculation Profile

Das **Calculation Profile** ist die zentrale Stelle für die Einstellungen der Transportkostenberechnung. Beispiele:

| Einstellung | Beispiel |
|---|---|
| **Datumsart** als Basis für Rate, Wechselkurs und Gültigkeit der Vereinbarung | Auftragsdatum, Rechnungsdatum, erwartetes Ende des Hauptlaufs |
| **Berechnungsebene** | Kopf, Position oder Stage |
| **Findungsregel** für Vereinbarung und Calculation Sheet | Standard oder Regel (P070, P071) |
| **Through Rate** | eine Rate für mehrere Stages einer Route |
| **Dimensional Weight Profile** | Default für die Org-Einheit und Condition zur Findung |
| **Datenquelle** für Berechnung und Rechnung | Actual Route, Ordered Route oder beides |

Customizing: Transportation Management → Basic Functions → Charge Calculation → Basic Settings → **Define Calculation Profiles**.

# Charges Profile

Das **Charges Profile** bündelt die allgemeinen Einstellungen für die Kosten:

- Calculation Profile
- Freight Settlement Profile
- Cost Distribution Profile
- Hauswährung der Belege

Man ordnet es der **Purchasing Organization** zu (Organisationsmodell, Transaktion `PPOCE`) und schaltet damit die Kostenberechnung für diese Organisation ein. Das Calculation Profile im Charges Profile gilt dadurch automatisch für die Org-Einheit.

Customizing: Transportation Management → Basic Functions → Charge Calculation → Basic Settings → **Define Charges Profiles**.

```diagram
Calculation Profile
> zugeordnet im Customizing Define Charges Profiles
Charges Profile : mit Freight Settlement Profile, Cost Distribution Profile, Hauswährung
> zugeordnet in PPOCE
Purchasing Organization
> Kostenberechnung in Freight Order und Freight Booking
Charges im Beleg
```

- Für die Einkaufsseite (Freight Order, Freight Booking) braucht die Purchasing Organization ein **Purchasing Calculation Profile**.
- Ein **Forwarding House** braucht ein Sales- **und** ein Purchase-Calculation-Profile; je nach Szenario kann es dasselbe Profil sein.

# Calculation Profile am Business Partner

Ein Calculation Profile kann auch an diesen BP-Rollen hängen:

- Sold-to Party
- Ship-to Party
- Carrier
- Vendor

Pflege im Fiori Launchpad unter Master Data → Define Business Partner, Reiter **Vendor/Transportation Purch. Org. Data** der BP-Rolle, oder mit Transaktion `BP`.

:::pitfall
Hängt ein Calculation Profile an der Org-Einheit **und** an der BP-Rolle, gilt nur das der BP-Rolle. Nur an der Org-Einheit geht, nur am Business Partner nicht.
:::

# Einstellungen im Freight Order Type

Customizing: Transportation Management → Freight Order Management → Freight Order → **Define Freight Order Types**.

| Einstellung | Wirkung |
|---|---|
| **Enable Charge Calculation** | muss gesetzt sein, damit TM Kosten berechnet; manuelle Frachtkosten gehen auch ohne |
| **Calculate Charge After Each Save** | Sicherungsstrategie: Berechnung nach jedem Sichern; fehlt ein Pflicht-Charge-Type oder ist er nicht ermittelbar, kann die Freight Order nicht gesichert werden |

In der Freight Order gibt es weitere Einstellungen wie Track Changes und Default Charges View (gruppiert oder ungruppiert). Dieselben Einstellungen gibt es in Freight Booking Types und Service Order Types.

# Quiz

:::quiz
Frage: Wie bekommt eine Purchasing Organization ihr Calculation Profile im Standardweg?
- [ ] direkt im Freight Order Type
- [x] über das Charges Profile, das der Purchasing Organization in `PPOCE` zugeordnet ist
- [ ] über die Freight Agreement
:::

:::quiz
Frage: Ein Calculation Profile hängt an der Purchasing Organization und an der Rolle Carrier des Business Partners. Welches gilt?
- [ ] das der Purchasing Organization
- [x] das der BP-Rolle
- [ ] beide werden kombiniert
:::

:::quiz
Frage: Was passiert mit Calculate Charge After Each Save, wenn ein Pflicht-Charge-Type fehlt?
- [ ] Die Position wird mit 0 berechnet.
- [ ] Es kommt nur eine Warnung.
- [x] Die Freight Order kann nicht gesichert werden.
:::

# Szenario-Übung

:::exam Kundenfrage
"Unsere neue Einkaufsorganisation soll Frachtkosten in Freight Orders berechnen. Gültig soll die Rate zum erwarteten Ende des Hauptlaufs sein. Für einen bestimmten Carrier brauchen wir aber andere Einstellungen. Und eine Freight Order ohne Grundfracht soll gar nicht gesichert werden können."
:::

:::solution Musterantwort
1. **Calculation Profile** anlegen (Define Calculation Profiles), Datumsart erwartetes Ende des Hauptlaufs.
2. **Charges Profile** anlegen (Define Charges Profiles) mit diesem Calculation Profile und der Purchasing Organization in `PPOCE` zuordnen.
3. **Carrier:** eigenes Calculation Profile an der BP-Rolle Carrier (Reiter Vendor/Transportation Purch. Org. Data); es hat Vorrang vor dem der Org-Einheit.
4. **Freight Order Type:** Enable Charge Calculation und Calculate Charge After Each Save; Grundfracht im Kalkulationsblatt als Mandatory (P067) - fehlt sie, kann nicht gesichert werden.
:::

# Quellen

- SAP Learning, Kurs S4TM3, Unit 3, Lektion "Configuring Charge Calculation", gelesen am 11.12.2026.

## Karte
Frage: Was ist das Calculation Profile in SAP TM?
Antwort: Die zentrale Stelle für die Einstellungen der Transportkostenberechnung.
Erklärung: Z. B. Datumsart, Berechnungsebene, Findungsregel für Vereinbarung und Calculation Sheet, Through Rate, Datenquelle.
Quelle: SAP Learning S4TM3 U3 L1

## Karte
Frage: Welche Einstellungen stehen im Calculation Profile? (die wichtigsten)
Antwort:
- Datumsart für Rate, Wechselkurs und Gültigkeit der Vereinbarung
- Berechnungsebene (Kopf, Position, Stage)
- Findungsregel für Vereinbarung und Calculation Sheet
- Through Rate
- Default Dimensional Weight Profile
- Datenquelle (Actual Route, Ordered Route, beides)
Quelle: SAP Learning S4TM3 U3 L1

## Karte
Frage: Wo pflegt man Calculation Profiles im Customizing?
Antwort: Transportation Management → Basic Functions → Charge Calculation → Basic Settings → Define Calculation Profiles
Quelle: SAP Learning S4TM3 U3 L1

## Karte
Frage: Was ist eine Through Rate im Calculation Profile?
Antwort: Eine einzige Rate für mehrere Stages einer Transportroute.
Quelle: SAP Learning S4TM3 U3 L1

## Karte
Frage: Welche 4 Dinge bündelt das Charges Profile?
Antwort:
- Calculation Profile
- Freight Settlement Profile
- Cost Distribution Profile
- Hauswährung der Belege
Quelle: SAP Learning S4TM3 U3 L1

## Karte
Frage: Wie schaltet man die Kostenberechnung für eine Purchasing Organization ein?
Antwort: Man ordnet ihr ein Charges Profile zu (Organisationsmodell, Transaktion `PPOCE`).
Erklärung: Das Calculation Profile im Charges Profile gilt dann automatisch für diese Org-Einheit.
Quelle: SAP Learning S4TM3 U3 L1

## Karte
Frage: Wo legt man Charges Profiles im Customizing an?
Antwort: Transportation Management → Basic Functions → Charge Calculation → Basic Settings → Define Charges Profiles
Quelle: SAP Learning S4TM3 U3 L1

## Karte
Frage: Welche Calculation Profiles braucht ein Forwarding House?
Antwort: Ein Sales- und ein Purchase-Calculation-Profile; je nach Szenario kann es dasselbe Profil sein.
Quelle: SAP Learning S4TM3 U3 L1

## Karte
Frage: An welchen 4 BP-Rollen kann man ein Calculation Profile zuordnen?
Antwort:
- Sold-to Party
- Ship-to Party
- Carrier
- Vendor
Erklärung: Reiter Vendor/Transportation Purch. Org. Data der BP-Rolle (App Define Business Partner oder Transaktion `BP`).
Quelle: SAP Learning S4TM3 U3 L1

## Karte
Frage: Welches Calculation Profile gilt, wenn eines an der Org-Einheit und eines an der BP-Rolle hängt?
Antwort: Nur das der BP-Rolle.
Erklärung: Nur an der Org-Einheit ist erlaubt, nur am Business Partner nicht.
Quelle: SAP Learning S4TM3 U3 L1

## Karte
Frage: Was bewirkt Enable Charge Calculation im Freight Order Type?
Antwort: Nur wenn es gesetzt ist, berechnet TM Kosten; manuelle Frachtkosten sind auch ohne möglich.
Quelle: SAP Learning S4TM3 U3 L1

## Karte
Frage: Was bewirkt die Sicherungsstrategie Calculate Charge After Each Save im Freight Order Type?
Antwort: TM berechnet die Kosten nach jedem Sichern; fehlt ein Pflicht-Charge-Type oder ist er nicht ermittelbar, kann die Freight Order nicht gesichert werden.
Quelle: SAP Learning S4TM3 U3 L1

## Karte
Frage: Wo stellt man Enable Charge Calculation für Freight Orders ein?
Antwort: Transportation Management → Freight Order Management → Freight Order → Define Freight Order Types
Erklärung: Dieselben Einstellungen gibt es in Freight Booking Types und Service Order Types.
Quelle: SAP Learning S4TM3 U3 L1

## Karte
Frage: In welchen Tabellen stehen Calculation Profile und Charges Profile?
Antwort:
- Calculation Profile: `/SCMTMS/C_CAPR`
- Charges Profile: `/SCMTMS/C_FASETP`
Erklärung: Das Charges Profile hat u. a. die Felder `CALC_PROFILE`, `PURCH_CALC_PROF`, `FCP`, `PURCH_FCP`, `DISTR_PROFILE`, `LOCAL_CURRENCY`.
Quelle: U20 Mandant 510 gesehen (DD03L)

## Karte
Frage: Welche 3 Werte hat die Berechnungsebene (`CALC_LEVEL`) im Calculation Profile?
Antwort:
- 1 Kopfebene
- 2 Positionsebene
- 3 Abschnittsebene
Quelle: U20 Mandant 510 gesehen (Domäne `/SCMTMS/CALC_LEVEL`)

## Karte
Frage: Welches Feld im Freight Order Type schaltet die Kostenberechnung ein?
Antwort: `ENABLE_CHARGE_CALC` in `/SCMTMS/C_TORTY` (X = relevant für Kostenberechnung)
Quelle: U20 Mandant 510 gesehen (DD03L, DD07T)

## Karte
Frage: Welche Sicherungsstrategie steht hinter Calculate Charge After Each Save, und welche Methode ruft sie auf?
Antwort: Strategie `CALC_CHARG` (Service `TOR_SAVE`) mit der Methode `CALCCHARG`.
Erklärung: Strategietext "Kosten jedesmal nach dem Sichern berechnen"; am Freight Order Type im Feld `SAVE_STRAT` eingetragen.
Quelle: U20 Mandant 510 gesehen (`/SCTM/STRATHDT`, `/SCTM/STRATM`)
