---
bereich: SAP TM > Prozess
lektion: P075 Kosten im Frachtbeleg berechnen
nummer: P075
stufe: 3
quellen: SAP Learning S48600 U8 L2 "Calculating Charges in Freight Documents"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du erklären, welche Einstellungen nötig sind, damit TM in einer Freight Order Kosten berechnet (Charges Profile, Calculation Profile, Belegart), und in welchen Schritten die Berechnung abläuft.

# Voraussetzungen

Grundlage jeder Kostenberechnung im Einkauf ist die **Freight Agreement** (P068). Damit TM in einem Frachtbeleg rechnet, müssen drei Dinge zusammenpassen:

| Einstellung | Wo | Wirkung |
|---|---|---|
| **Charges Profile** | an der Einkaufsorganisation (`PPOME`) | bündelt allgemeine Einstellungen, z. B. welches Calculation Profile gilt |
| **Calculation Profile** | Customizing Define Calculation Profiles | zentrale Einstellungen der Berechnung |
| **Belegart** | Customizing der Frachtbelegart | Kostenberechnung muss dort aktiviert sein |

Customizing-Pfad Calculation Profile: Transportation Management -> Basic Functions -> Charge Calculation -> Basic Settings for Charge Calculation -> **Define Calculation Profiles**.

# Das Calculation Profile

Im Calculation Profile legt man u. a. fest:

- **Datumsart** als Basis für Rate, Wechselkurs, Gültigkeit der Vereinbarung und Berechnung (z. B. Auftragsdatum, Rechnungsdatum, erwartetes Ende des Hauptlaufs)
- **Ebene** der Berechnung: Kopf, Position oder Stufe
- **Findungsregel** für Vereinbarung und Kalkulationsblatt (P071)
- Standard-**Dimensional Weight Profile** der Org-Einheit und die Condition zu dessen Findung

In U20 (Mandant 510) liegen die Profile in der Tabelle `/SCMTMS/C_CAPR`. Die Ebene ist ein Code (Domäne `/SCMTMS/CALC_LEVEL`):

| Code | Bedeutung |
|---|---|
| `1` | Calculation at Header Level |
| `2` | Calculation at Item Level |
| `3` | Calculation at Stage Level |

Weitere Felder der Tabelle sind u. a. `CALC_DATE_TYPE`, `COMMERCIAL_STAGE` (Through Rate, P072), `DEF_DIMWT_PROF`, `DEF_DIMWT_COND` (Condition Type `TCM_DMTPRF`), `EXCH_RATE_TYPE` und `MULTIPLE_AGREEMENT`. Details zu Tabellen und Feldern: P069 (dort auch Charges Profile `/SCMTMS/C_FASETP` und `ENABLE_CHARGE_CALC` in `/SCMTMS/C_TORTY`). In 510 gibt es die Profile `1909_01` (Datumsart `ORD_DATE`), `WB_CA_PROF` (`AES_DATE`), `YRF_US1` (`EET_DATE`) und `ZTCH`, alle mit Kopfebene `1`.

Die Datumsart ist ein Code (Domäne `/SCMTMS/CALC_DATE_TYPE`), Auswahl:

| Code | Bedeutung |
|---|---|
| (leer) | System Date |
| `ORD_DATE` | Order Date |
| `INV_DATE` | Invoice Date |
| `EEM_DATE` | Expected End Date of Main Carriage |
| `EET_DATE` | Expected End Date of Complete Carriage |
| `AES_DATE` | Start Date of Order |

Die Findungsregeln aus P071 stehen in zwei Feldern: `RULE184` = Agreement Determination Rule - BRFplus Standalone, `RULE185` = Calculation Sheet Determination Rule - BRFplus Standalone.

# Vereinbarung finden (Kurzfassung)

Die Vereinbarung findet TM über Organisation, Geschäftspartner, Gültigkeit und Preconditions. Passen mehrere, helfen ein **Leading Charge Type** (Customizing der Kostenart: die erste Vereinbarung, in der er berechnet werden kann, gewinnt) oder die **Priorität**. Legt keine Regel eindeutig fest, welche Vereinbarung gilt, kann man sie **manuell** auswählen oder über das Calculation Profile automatisch die minimale oder maximale Vereinbarungsposition nehmen lassen. Details: P070 und P071.

# Ablauf in der Freight Order

```diagram
Daten sammeln : FO, FB, Service Order, Stage, Item, Container, Customizing, BRF+, Stammdaten, BAdIs
Freight Agreement finden
Kalkulationsblatt der Vereinbarung finden
Werte je Charge Type berechnen
Protokoll des Laufs
Ergebnis in der Freight Order
```

Die Daten kommen also nicht nur aus dem Beleg selbst, sondern auch aus Konfigurationsobjekten, BRF+-Conditions, Stammdaten und BAdI-Implementierungen. Im Kurs zeigt eine Simulation, wie man Kosten in der Freight Order berechnet, manuelle Kosten hinzufügt und das Ergebnis analysiert.

:::pitfall
Rechnet eine Freight Order keine Kosten, zuerst die Kette prüfen: Kostenberechnung in der Belegart aktiv? Charges Profile an der Einkaufsorganisation? Passende Freight Agreement gefunden?
:::

# Im System

- Charges Profile an der Einkaufsorganisation: `PPOME`
- Customizing: Transportation Management -> Basic Functions -> Charge Calculation -> Basic Settings for Charge Calculation -> Define Calculation Profiles
- Tabelle `/SCMTMS/C_CAPR`, Domäne `/SCMTMS/CALC_LEVEL` (U20 Mandant 510)

# Quiz

:::quiz
Frage: Wo ordnet man das Charges Profile zu?
- [ ] In der Freight-Order-Art
- [x] An der Einkaufsorganisation (`PPOME`)
- [ ] In der Freight Agreement
:::

:::quiz
Frage: Was ist der zweite Schritt der Kostenberechnung in der Freight Order, nach dem Datensammeln?
- [ ] Kalkulationsblatt finden
- [x] Freight Agreement finden
- [ ] Protokoll schreiben
:::

:::quiz
Frage: Welcher Code im Feld `CALC_LEVEL` des Calculation Profile steht für Stufenebene?
- [ ] `1`
- [ ] `2`
- [x] `3`
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir haben unsere Frachtvereinbarungen angelegt, aber in den Freight Orders erscheinen keine Kosten. Was müssen wir einrichten, und wie geht TM bei der Berechnung vor?"
:::

:::solution Musterantwort
1. **Belegart:** Kostenberechnung in der Customizing-Aktivität der Freight-Order-Art aktivieren.
2. **Charges Profile:** der Einkaufsorganisation zuordnen (`PPOME`); es verweist auf das Calculation Profile.
3. **Calculation Profile:** Datumsart, Berechnungsebene (Kopf, Position, Stufe), ggf. Findungsregel und Dimensional Weight Profile (Define Calculation Profiles).
4. **Ablauf:** Daten sammeln -> Freight Agreement finden (Organisation, Partner, Gültigkeit, Preconditions; bei mehreren Leading Charge Type oder Priorität) -> Kalkulationsblatt -> Werte je Charge Type -> Protokoll -> Ergebnis in der FO.
:::

# Quellen

- SAP Learning, Kurs S48600, Unit 8, Lektion "Calculating Charges in Freight Documents", gelesen am 11.12.2026.
- U20 Mandant 510: Tabelle `/SCMTMS/C_CAPR`, Struktur `/SCMTMS/S_TCC_CALC_PROFILE`, Domänen `/SCMTMS/CALC_LEVEL` und `/SCMTMS/CALC_DATE_TYPE`, Datenelemente `/SCMTMS/FAG_RULE184_FDT`, `/SCMTMS/TARIFF_RULE185_FDT`, gesehen am 11.12.2026.

## Karte
Frage: Welche 3 Einstellungen müssen passen, damit TM in einer Freight Order Kosten berechnet?
Antwort:
- Kostenberechnung in der Belegart aktiviert
- Charges Profile an der Einkaufsorganisation
- Calculation Profile
Quelle: SAP Learning S48600 U8 L2

## Karte
Frage: Wo ordnet man das Charges Profile zu, und was enthält es?
Antwort: An der Einkaufsorganisation (`PPOME`); es bündelt allgemeine Einstellungen der Kostenberechnung, z. B. das Calculation Profile.
Quelle: SAP Learning S48600 U8 L2

## Karte
Frage: Wo pflegt man Calculation Profiles im Customizing?
Antwort: Transportation Management -> Basic Functions -> Charge Calculation -> Basic Settings for Charge Calculation -> Define Calculation Profiles
Quelle: SAP Learning S48600 U8 L2

## Karte
Frage: Was legt man im Calculation Profile fest (4 Beispiele)?
Antwort:
- Datumsart für Rate, Wechselkurs, Gültigkeit, Berechnung
- Ebene der Berechnung (Kopf, Position, Stufe)
- Findungsregel für Vereinbarung und Kalkulationsblatt
- Standard-Dimensional-Weight-Profile und dessen Findungs-Condition
Quelle: SAP Learning S48600 U8 L2

## Karte
Frage: In welcher Reihenfolge läuft die Kostenberechnung in der Freight Order?
Antwort:
1. Daten sammeln
2. Freight Agreement finden
3. Kalkulationsblatt in der Vereinbarung finden
4. Werte je Charge Type berechnen
5. Protokoll des Laufs
6. Ergebnis in der Freight Order anzeigen
Quelle: SAP Learning S48600 U8 L2

## Karte
Frage: Woher sammelt TM die Daten für die Kostenberechnung in der Freight Order?
Antwort:
- Transaktions-BOs (FO, FB, Service Order, Stage, Item, Container)
- Konfigurationsobjekte
- BRF+-Conditions
- Stammdaten
- BAdI-Implementierungen
Quelle: SAP Learning S48600 U8 L2

## Karte
Frage: Was ist ein Leading Charge Type bei der Vereinbarungsfindung?
Antwort: Eine im Customizing der Kostenart festgelegte Kostenart: von mehreren passenden Vereinbarungen nimmt TM die erste, in der sie berechnet werden kann.
Quelle: SAP Learning S48600 U8 L2

## Karte
Frage: Was kann man tun, wenn keine Regel eindeutig festlegt, welche Vereinbarung gilt?
Antwort: Die Vereinbarung manuell auswählen, oder über das Calculation Profile automatisch die minimale oder maximale Vereinbarungsposition nehmen lassen.
Quelle: SAP Learning S48600 U8 L2

## Karte
Frage: Was ist Grundlage der Kostenberechnung in Freight Orders?
Antwort: Die Freight Agreement (FA).
Quelle: SAP Learning S48600 U8 L2

## Karte
Frage: Welcher Code der Datumsart im Calculation Profile steht für das erwartete Ende des Hauptlaufs?
Antwort: `EEM_DATE`
Erklärung: Weitere: leer System Date, `ORD_DATE` Order Date, `INV_DATE` Invoice Date, `EET_DATE` Expected End Date of Complete Carriage.
Quelle: U20 Mandant 510 gesehen, Domäne `/SCMTMS/CALC_DATE_TYPE`

## Karte
Frage: In welchen Feldern des Calculation Profile stehen die BRFplus-Findungsregeln für Vereinbarung und Kalkulationsblatt?
Antwort:
- `RULE184`: Agreement Determination Rule - BRFplus Standalone
- `RULE185`: Calculation Sheet Determination Rule - BRFplus Standalone
Quelle: U20 Mandant 510 gesehen, Tabelle `/SCMTMS/C_CAPR`
