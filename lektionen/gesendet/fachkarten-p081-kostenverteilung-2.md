---
bereich: SAP TM > Prozess
lektion: P081 Kostenverteilung 2, Kosten im Abrechnungsbeleg
nummer: P081
stufe: 3
quellen: S4TM3 U5 L1 (ab Customer-specific Cost Distribution Settings) und U5 L2, learning.sap.com "Exploring Charges and Settlement in SAP S/4HANA TM"
datum: 2026-12-11
---

# Lernziel

Du weißt, mit welchen BAdIs man die Kostenverteilung anpasst, wie die verteilten Kosten über **Settlement Management** gebucht werden (Belegart 1600, Use Case 30/31) und wo du die Buchungen prüfst. P080 hat Methoden, Profil und Freischaltung erklärt; hier geht es weiter.

# Eigene Logik: 4 BAdIs

Pfad: Transportation Management > Business Add-Ins (BAdIs) for Transportation Management > Basic Functions > Cost Distribution.

| BAdI | Zweck |
|---|---|
| `/SCMTMS/TCD_DISTRIB_RULE` | Verteilregel je Charge Type überschreiben, eigene Regel für ein Mengenfeld |
| `/SCMTMS/TCD_DIST_RULE_HIE_LVLS` | je Ebene der hierarchischen Verteilung eine eigene Regel |
| `/SCMTMS/TCD_UNALLOC_CE` | Kostenzeilen nicht verteilen (bleiben "unallocated") |
| `/SCMTMS/TCD_UPDATE_DI` | Verteilpositionen ausnehmen, Kosten gehen auf die übrigen (Methode `UNASSIGN_DI`) |

Das Profil gilt für alle Charge Types eines Belegs. Mit `/SCMTMS/TCD_DISTRIB_RULE` verteilst du z. B. eine einzelne Charge Type nach Bruttovolumen statt nach Bruttogewicht. `/SCMTMS/TCD_UNALLOC_CE` ruft das System vor der Verteillogik auf.

In U20 (Mandant 510) liegen alle vier BAdIs im Paket `/SCMTMS/CHARGE_DISTRIBUTION`.

:::important Name im System
Der Kurs nennt das vierte BAdI `/SCMTMS/TCD_UNASSIGN_DI`. In U20 heißt es `/SCMTMS/TCD_UPDATE_DI` (Kurztext "Verteilungspositionen aktualisieren"). Sein Interface `/SCMTMS/IF_TCD_UPDATE_DI` trägt den Text "Interface for BAdI: /SCMTMS/TCD_UNASSIGN_DI" und hat die Methode `UNASSIGN_DI` mit dem Changing-Parameter `CT_INVALID_DI_KEY` (Schlüsseltabelle `/BOBF/T_FRW_KEY`).
:::

# Von der Charge Type zur Buchung

1. **Charge Type -> MM-Konditionsart:** Customizing "Assign Transportation Charge Types to Condition Types" (TM > Settlement > Freight Settlement > Integration for Settlement Posting > Mapping for Cost Distribution). Nötig im Shipper-Szenario, wenn die FSD die Kosten bis zur Auftragsposition verteilt.
2. **Settlement Document Type 1600** "Cost Distribution": generische Belegart für die Frachtkostenbuchung, Storno mit **1601**. Im Abschnitt "Control of Account Determination" stehen Kalkulationsschema (MM-Kontenfindung) und Verrechnungskontierung.
3. **Settlement Process Type 1600** "Cost Distribution on G/L accounts - TM": für ausgehende Frachtkosten auf Sachkonten, mit Belegart 1600.
4. **Basic Settings for Creation of Settlement Management Documents:** je Referenzbeleg und Use Case, welche Beleg- und Prozessart gilt.

Belegarten und Prozessarten pflegst du unter Logistics - General > Settlement Management.

## Felder der Basic Settings

| Feld | Bedeutung |
|---|---|
| Reference Document Category | direkter S/4-Bezug der FO/FB, z. B. Kundenauftrag |
| Posting Type | Standard leer, für Sonderbuchungen |
| Use Case Type | 30 = auf Materialkonto, 31 = auf Sachkonto |
| Condition Application | Standard Purchase (MM-Kalkulationsschema) |
| Document Category | Invoice = Materialbewertung (eingehend), Settlement = Sachkonto (ausgehend) |
| Process Type / Document Type | welche Art bucht |

Beispiel: Anlieferung -> Use Case 30, Belegart 1600.

:::important
Ein eingetragenes Kalkulationsschema übersteuert die Schemafindung von Settlement Management. Grundeinstellungen in LO, MM und FI/CO müssen stehen; das geht nur zusammen mit der Finanzabteilung.
:::

# Rechenbeispiel aus dem Abrechnungsbeleg

Freight Order mit drei Charge Codes: Basic Freight 5000 USD, BAF 500 USD, CAF -125 USD. Drei Lieferungen mit 5000, 10000 und 7000 kg (zusammen 22000 kg). Jede Charge Type wird nach Gewicht verteilt: erst Anteil am Gesamtgewicht, dann Anteil x Kosten.

| Lieferung | Anteil | Basic Freight | BAF | CAF |
|---|---:|---:|---:|---:|
| 1 (5000 kg) | 22,7 % | 1135,00 | 113,50 | -28,38 |
| 2 (10000 kg) | 45,5 % | 2275,00 | 227,50 | -56,88 |
| 3 (7000 kg) | 31,8 % | 1590,00 | 159,00 | -39,75 |

# Buchungen prüfen

- **Gesamtkosten (6a):** Service Entry Sheet der Bestellung.
- **Verteilte Beträge (6b):** Settlement-Management-Beleg. Fiori: Settlement > Display Cost Distribution Documents, Backend `WLFLTM2`, FSD-ID eingeben, Beleg öffnen, Reiter Basic Data und Flexible Overview.
- **Ausgehend:** Beleg in FI, CO-Beleg (Kostenstelle) und Ergebnisrechnung; im CO-PA-Ergebnisobjekt siehst du die Kosten je Kundenauftragsposition und Kunde.
- **Eingehend:** Kosten gehen als Bezugsnebenkosten in die Materialbewertung; `MM03` > Sicht Accounting 1 > "Mat. Price Analysis".

:::quiz
Frage: Welcher Use Case Type bucht verteilte Frachtkosten auf das Materialkonto?
- [x] 30
- [ ] 31
- [ ] 1600
- [ ] 1601
Erklärung: 31 bucht auf ein Sachkonto, 1600/1601 sind Beleg- bzw. Prozessarten.
:::

:::quiz
Frage: Was passiert mit Kostenzeilen, die per `/SCMTMS/TCD_UNALLOC_CE` ausgenommen werden?
- [x] Sie werden nicht verteilt und bleiben "unallocated".
- [ ] Sie gehen auf die übrigen Kostenzeilen.
- [ ] Sie werden storniert.
:::

## Karte
Frage: Welches BAdI überschreibt die Verteilregel des Cost Distribution Profiles für eine einzelne Charge Type?
Antwort: `/SCMTMS/TCD_DISTRIB_RULE`
Erklärung: Das Profil gilt für alle Charge Types eines Belegs. Mit dem BAdI z. B. Bruttovolumen statt Bruttogewicht für eine Charge Type, oder eine eigene Regel für ein Mengenfeld.
Quelle: S4TM3 U5 L1 "Distributing Freight Costs", SAP Business Add-Ins for Cost Distribution

## Karte
Frage: Wofür ist das BAdI `/SCMTMS/TCD_DIST_RULE_HIE_LVLS`?
Antwort: Für eine eigene Verteilregel je Ebene der hierarchischen Kostenverteilung.
Erklärung: Beispiel Freight Order für einen Trailer: eine Regel für den Trailer, eine für die Packstücke, eine für die Produkte.
Quelle: S4TM3 U5 L1 "Distributing Freight Costs"

## Karte
Frage: Wofür ist das BAdI `/SCMTMS/TCD_UNALLOC_CE`?
Antwort: Kostenzeilen von der Kostenverteilung ausnehmen; sie bleiben "unallocated".
Erklärung: Das System ruft es vor der Verteillogik auf. Kurztext in U20: "Zuordnung von Kostenzeilen aufheben".
Quelle: S4TM3 U5 L1 "Distributing Freight Costs"; U20 Mandant 510 gesehen

## Karte
Frage: Welche 4 BAdIs zur Kostenverteilung gibt es in U20 im Paket `/SCMTMS/CHARGE_DISTRIBUTION`?
Antwort:
- `/SCMTMS/TCD_DISTRIB_RULE` Kostenverteilungsregel
- `/SCMTMS/TCD_DIST_RULE_HIE_LVLS` Regel je Hierarchieebene
- `/SCMTMS/TCD_UNALLOC_CE` Zuordnung von Kostenzeilen aufheben
- `/SCMTMS/TCD_UPDATE_DI` Verteilpositionen ausnehmen (Methode `UNASSIGN_DI`)
Erklärung: Der Kurs nennt das vierte BAdI `/SCMTMS/TCD_UNASSIGN_DI`; im System heißt es `/SCMTMS/TCD_UPDATE_DI`, Interface `/SCMTMS/IF_TCD_UPDATE_DI` ("Interface for BAdI: /SCMTMS/TCD_UNASSIGN_DI").
Quelle: U20 Mandant 510 gesehen (TADIR, ENHS); S4TM3 U5 L1

## Karte
Frage: Welche Customizing-Aktivität ordnet einer TM Charge Type eine MM-Konditionsart für die Kostenverteilung zu?
Antwort: "Assign Transportation Charge Types to Condition Types" (TM > Settlement > Freight Settlement > Integration for Settlement Posting > Mapping for Cost Distribution)
Erklärung: Nötig im Shipper-Szenario, wenn die FSD die Kosten bis zur Auftragsposition verteilt; S/4HANA nutzt die Zuordnung beim Settlement-Management-Beleg für die Buchung in Financials.
Quelle: S4TM3 U5 L1 "Distributing Freight Costs"

## Karte
Frage: Welche Settlement Document Types nutzt die TM-Kostenverteilung für Buchung und Storno?
Antwort:
- `1600` Cost Distribution: Buchung der Frachtkosten
- `1601`: Storno/Rücknahme
Erklärung: Pflege unter Logistics - General > Settlement Management > Settlement Documents > All Document Types. Im Abschnitt "Control of Account Determination" stehen Kalkulationsschema und Verrechnungskontierung. Texte in U20 (Tabelle `TMFKT`): 1600 "Cost Distribution - TM", 1601 "Cost Distribution Reversal -TM".
Quelle: S4TM3 U5 L1 "Distributing Freight Costs"; U20 Mandant 510 gesehen

## Karte
Frage: Wofür ist der Settlement Process Type `1600`?
Antwort: "Cost Distribution on G/L accounts - TM": Buchung ausgehender Frachtkosten auf Sachkonten, mit Belegart `1600`.
Quelle: S4TM3 U5 L1 "Distributing Freight Costs"

## Karte
Frage: Was bedeuten die Use Case Types 30 und 31 bei der Frachtkostenbuchung über Settlement Management?
Antwort:
- `30` Freight Cost Posting on Material Account (Materialbewertung)
- `31` Freight Cost Posting on G/L Account (Aufwandskonto)
Erklärung: Beispiel Anlieferung: Use Case 30 mit Belegart 1600. In U20 (Domäne `WLF_USE_CASE_TYPE`) heißen die Werte "Freight Cost Distribution on Material Account" bzw. "... on G/L Account".
Quelle: S4TM3 U5 L1 "Distributing Freight Costs"

## Karte
Frage: Welcher Wert im Feld Document Category der Basic Settings gehört zu eingehenden, welcher zu ausgehenden Frachtkosten?
Antwort:
- Invoice: Materialbewertung (eingehend)
- Settlement: Sachkonto (ausgehend)
Quelle: S4TM3 U5 L1 "Distributing Freight Costs", Basic Settings for Creation of Settlement Management Documents

## Karte
Frage: Was steuert die Aktivität "Basic Settings for Creation of Settlement Management Documents"?
Antwort: Welche Settlement-Belegart und Prozessart je Referenzbeleg (z. B. Kundenauftrag) und Use Case für die Buchung der verteilten Frachtkosten gilt.
Erklärung: Ein eingetragenes Kalkulationsschema übersteuert die Schemafindung. Manche Schlüssel setzt das BAdI "Determine Fields That Control Settlement Management Document Creation".
Quelle: S4TM3 U5 L1 "Distributing Freight Costs"

## Karte
Frage: Eine Freight Order hat Basic Freight 5000 USD; Lieferung 2 wiegt 10000 kg von 22000 kg. Welcher Betrag geht bei Verteilung nach Gewicht auf Lieferung 2?
Antwort: 2275,00 USD (45,5 %)
Erklärung: Erst Anteil am Gesamtgewicht (10000/22000 = 45,5 %), dann Anteil x Kosten. Jede Charge Type (auch BAF, CAF) wird so einzeln verteilt.
Quelle: S4TM3 U5 L2 "Understanding Freight Costs in Settlement Documents"

## Karte
Frage: Mit welcher Transaktion zeigst du die Cost Distribution Documents zu einem Freight Settlement Document an?
Antwort: `WLFLTM2`
Erklärung: Fiori: Settlement > Display Cost Distribution Documents. FSD-ID eingeben, im Bild "Overview of Freight Cost Allocation Documents" den Beleg öffnen; Reiter Basic Data und Flexible Overview. Text in U20: "Overview Freight Cost Distribution", Paket `WZRE_EXTERNAL_POSTING`.
Quelle: S4TM3 U5 L2 "Understanding Freight Costs in Settlement Documents"; U20 Mandant 510 gesehen

## Karte
Frage: Wo prüfst du Gesamtkosten und verteilte Kosten einer Frachtabrechnung?
Antwort:
- Gesamtkosten: Service Entry Sheet der Bestellung (6a)
- verteilte Beträge: Settlement-Management-Beleg (6b)
Quelle: S4TM3 U5 L2 "Understanding Freight Costs in Settlement Documents"

## Karte
Frage: Wo siehst du verteilte Frachtkosten eingehend und ausgehend?
Antwort:
- eingehend: Materialbewertung, `MM03` > Accounting 1 > "Mat. Price Analysis"
- ausgehend: CO-PA-Ergebnisobjekt je Kundenauftragsposition und Kunde
Erklärung: Ausgehend entstehen ein FI-Beleg (Sachkonto), ein CO-Beleg (Kostenstelle) und die Ergebnisrechnung.
Quelle: S4TM3 U5 L2 "Understanding Freight Costs in Settlement Documents"
