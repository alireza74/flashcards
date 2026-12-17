---
bereich: SAP TM > Prozess
lektion: P071 Vereinbarungsfindung und Berechnungsregeln 2
nummer: P071
stufe: 3
quellen: SAP Learning S4TM3 U3 L2 "Determining Agreements and Charge Calculation Rules"
---

# Lernziel

Nach dieser Lektion kannst du erklären, wie Charge Calculation Rules die Standardfindung von Vereinbarungen ersetzen oder einschränken, welche weiteren Aufgaben solche Regeln übernehmen (Kalkulationsblatt, Precondition, Gruppierung, Ratentabelle, Formel) und wie man Frachtkosten für eine Freight Order schätzt.

# Charge Calculation Rules für die Vereinbarungsfindung

Im ersten Teil (P070) findet das System die Vereinbarung über Organisation, Geschäftspartner, Gültigkeit und Preconditions. Mit **Charge Calculation Rules** kann man diese Logik ersetzen: Die Standardfindung über Einkaufsorganisation, Gültigkeit und Geschäftspartner wird dann ignoriert, stattdessen entscheidet eine **Condition** im jeweiligen Geschäftskontext.

| Condition Type | Bedeutung |
|---|---|
| `TCM_FAGDET` | Freight Agreement Determination (Standalone) |
| `TCM_FAGDEX` | Freight Agreement Exclusion |

In U20 (Mandant 510, Tabelle `/SCMTMS/C_CONDTY`) sieht man den Unterschied am Ergebnistyp: `TCM_FAGDET` liefert `/SCMTMS/FAG_ID`, also eine Vereinbarung; `TCM_FAGDEX` (wie `TCM_PRECON`) liefert `BOOLE_D`, also nur ja oder nein.

**Findung (`TCM_FAGDET`):** Die Condition wird einer Charge Calculation Rule (Agreement Determination Rules - Standalone) zugeordnet. Pflege im SAP Easy Access: Logistics -> Transportation Management -> Master Data -> **Maintain Charge Calculation Conditions**. Die Rule kann im **Calculation Profile** hinterlegt werden.

:::important Std Determ.
Ist die Checkbox `Std Determ.` gesetzt, nutzt das System die Standardfindung, wenn die Condition fehlschlägt oder kein Ergebnis liefert.
:::

**Ausschluss (`TCM_FAGDEX`):** Das System prüft die automatisch gefundenen Vereinbarungen einzeln per Condition oder BAdI, ob sie im Geschäftskontext noch gelten. Bleibt danach mehr als eine übrig, entscheidet die **Vereinbarungspriorität**. Die Exclusion-Condition pflegt man direkt in der Vereinbarung unter **General Data -> Details**.

```diagram
Vereinbarungen automatisch gefunden
> Exclusion-Condition je Vereinbarung
Nicht passende fallen weg
> mehr als eine übrig?
Vereinbarungspriorität entscheidet
```

# Weitere Charge Calculation Rules

| Regel | Wirkung |
|---|---|
| Kalkulationsblattfindung Standalone | Standardfindung aus, eine Condition bestimmt das Kalkulationsblatt; `Std Determ.` als Rückfall |
| Precondition Rule | BRFplus-Condition oder BAdI prüft, ob Kalkulationsblatt oder -position im Kontext gilt (wahr = wird berücksichtigt); Reiter Precondition |
| Grouping Rule für Resolution Bases | Datenquelle nach einem Attribut gruppieren |
| Rate Table Determination Rule | eine bestimmte Ratentabelle regelbasiert finden |
| Berechnung per Formel | Betrag direkt aus BAdI oder BRFplus, ohne Ratentabelle |

**Gruppierung:** Mit der Option **Condition** bestimmt BRFplus dynamisch das Attribut; mit **Group By** trägt man die Berechnungsbasis statisch ein. In beiden Fällen sortiert das System die Datenquelle (z. B. alle Shipment Items) nach dem Attribut, fasst gleiche Werte zusammen und behandelt sie beim Ratentabellenzugriff als **eine** Position.

**Ratentabellenfindung:** Option **Condition** - der Condition steht die ganze logistische Datenquelle zur Verfügung, zurück kommt nur eine gültige Ratentabelle. Option **Determin. By BAdI** - die Findung ist im BAdI codiert.

**Formel:** BAdI oder BRFplus liefern den Betrag der Kostenposition direkt. Mit BRFplus geht eine mathematische Formel oder eine andere BRFplus-Option. Dann steht im Bereich **Calculation Base** keine Information.

:::pitfall
Bei Berechnung per Formel gibt es keinen Ratentabellenzugriff und keine Angaben im Bereich Calculation Base. Wer dort nach der Herleitung sucht, findet nichts.
:::

# Frachtkosten schätzen

In SAP Fiori Launchpad kann man für eine Freight Order mit wenig logistischen Daten den Carrier auswählen und die Kosten schätzen: **Freight Order Management -> Estimate Freight Charges**. Pflichtangaben:

- Origin und Destination
- Purchasing Organization
- Carrier
- From- und To-Datum (bei Carrier Selection: Ranking der Carrier nach Gesamtkosten)
- Item

# Im System

- SAP Easy Access: Logistics -> Transportation Management -> Master Data -> Maintain Charge Calculation Conditions
- Customizing Calculation Profile: Transportation Management -> Basic Functions -> Charge Calculation -> Basic Settings -> Define Calculation Profiles
- Vereinbarung: General Data -> Details (Exclusion-Condition)
- Fiori: Freight Order Management -> Estimate Freight Charges
- Condition Types: Tabelle `/SCMTMS/C_CONDTY` (U20 Mandant 510 gesehen)

# Quiz

:::quiz
Frage: Die Findungs-Condition (`TCM_FAGDET`) liefert kein Ergebnis. Wann nutzt das System trotzdem die Standardfindung?
- [ ] Immer automatisch
- [x] Wenn die Checkbox `Std Determ.` gesetzt ist
- [ ] Wenn eine Exclusion-Condition gepflegt ist
:::

:::quiz
Frage: Nach der Exclusion bleiben zwei Vereinbarungen übrig. Was entscheidet?
- [ ] Die zuerst angelegte Vereinbarung
- [ ] Die günstigere Vereinbarung
- [x] Die Vereinbarungspriorität
:::

:::quiz
Frage: Woran erkennt man eine Kostenposition, die per BRFplus-Formel berechnet wurde?
- [x] Im Bereich Calculation Base steht keine Information
- [ ] Sie hat immer den Betrag null
- [ ] Sie zeigt die Ratentabelle `FORMULA`
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir haben mit demselben Carrier mehrere Frachtvereinbarungen. Für Gefahrgut-Transporte soll nie die Rahmenvereinbarung greifen, und für eine Sonderstrecke wollen wir die Vereinbarung nach eigener Logik bestimmen. Wenn diese Logik nichts findet, soll TM normal weitermachen. Außerdem will der Einkauf vorab grob sehen, was ein Transport kosten würde."
:::

:::solution Musterantwort
1. **Eigene Findung:** Charge Calculation Rule mit Condition Type `TCM_FAGDET` (Agreement Determination Rules - Standalone), gepflegt unter Maintain Charge Calculation Conditions, im Calculation Profile hinterlegt. Standardfindung über Einkaufsorganisation, Gültigkeit, Partner wird dann ignoriert.
2. **Rückfall:** Checkbox `Std Determ.` setzen - liefert die Condition nichts, gilt die Standardfindung.
3. **Ausschluss:** Exclusion-Condition `TCM_FAGDEX` in der Rahmenvereinbarung unter General Data -> Details; sie streicht die Vereinbarung im passenden Kontext. Bleiben mehrere übrig, zählt die Priorität.
4. **Schätzung:** Fiori-App Estimate Freight Charges mit Origin, Destination, Purchasing Organization, Carrier, Datum und Item; bei Carrier Selection Ranking nach Gesamtkosten.
:::

# Quellen

- SAP Learning, Kurs S4TM3, Unit 3, Lektion "Determining Agreements and Charge Calculation Rules", Abschnitte "Charge Calculation Rules", "Further Charge Calculation Rules", "Freight Order Charge Estimations", gelesen am 11.12.2026.
- U20 Mandant 510: Tabelle `/SCMTMS/C_CONDTY`, gesehen am 11.12.2026.

## Karte
Frage: Was passiert mit der Standardfindung der Vereinbarung, wenn eine Charge Calculation Rule zur Vereinbarungsfindung greift?
Antwort: Sie wird ignoriert; die Logik der Condition im Geschäftskontext bestimmt die Vereinbarung.
Erklärung: Standardfindung = Einkaufsorganisation, Gültigkeit, Geschäftspartner.
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Welche 2 Condition Types gibt es für die Vereinbarungsfindung in der Kostenberechnung?
Antwort:
- `TCM_FAGDET` Freight Agreement Determination
- `TCM_FAGDEX` Freight Agreement Exclusion
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Wofür ist der Condition Type `TCM_FAGDEX`?
Antwort: Freight Agreement Exclusion: automatisch gefundene Vereinbarungen einzeln prüfen und unpassende ausschließen.
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Wo pflegt man Charge Calculation Conditions im SAP Easy Access?
Antwort: Logistics -> Transportation Management -> Master Data -> Maintain Charge Calculation Conditions
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Was bewirkt die Checkbox `Std Determ.` bei einer Findungsregel?
Antwort: Schlägt die Condition fehl oder liefert kein Ergebnis, nutzt das System die Standardfindung.
Erklärung: Gilt für Vereinbarungsfindung und Kalkulationsblattfindung Standalone.
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Was entscheidet, wenn nach der Exclusion-Regel noch mehrere Vereinbarungen übrig sind?
Antwort: Die Vereinbarungspriorität.
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Wo pflegt man die Exclusion-Condition, wo die Findungsregel für Vereinbarungen?
Antwort:
- Exclusion: direkt in der Vereinbarung unter General Data -> Details
- Findungsregel: im Calculation Profile
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Welche 5 weiteren Aufgaben können Charge Calculation Rules neben der Vereinbarungsfindung übernehmen?
Antwort:
- Kalkulationsblattfindung Standalone
- Precondition Rule für Kalkulationsblatt und -position
- Grouping Rules für Resolution Bases
- Rate Table Determination Rules
- Kostenberechnung per Formel
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Worin unterscheiden sich bei Grouping Rules die Optionen Condition und Group By?
Antwort:
- Condition: BRFplus bestimmt das Gruppierungsattribut dynamisch
- Group By: Berechnungsbasis statisch direkt eingetragen
Erklärung: Beide fassen Positionen mit gleichem Attributwert zusammen und behandeln sie als eine Position.
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Welche 2 Optionen gibt es für Rate Table Determination Rules?
Antwort:
- Condition: regelbasiert, ganze logistische Datenquelle verfügbar, Rückgabe eine gültige Ratentabelle
- `Determin. By BAdI`: Findung im BAdI codiert
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Was ist die Kostenberechnung per Formel?
Antwort: BAdI oder BRFplus liefern den Betrag der Kostenposition direkt, ohne normalen Ratentabellenzugriff.
Erklärung: Mit BRFplus z. B. mathematische Formel; der Bereich Calculation Base bleibt dann leer.
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Wo schätzt man in Fiori die Frachtkosten für eine Freight Order?
Antwort: Freight Order Management -> Estimate Freight Charges
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Welche Angaben braucht die Kostenschätzung für eine Freight Order?
Antwort:
- Origin, Destination
- Purchasing Organization
- Carrier
- From- und To-Datum
- Item
Erklärung: Bei Carrier Selection bekommt man ein Ranking der Carrier nach Gesamtkosten.
Quelle: SAP Learning S4TM3 U3 L2

## Karte
Frage: Was liefern die Condition Types `TCM_FAGDET` und `TCM_FAGDEX` als Ergebnis?
Antwort:
- `TCM_FAGDET`: `/SCMTMS/FAG_ID` (eine Vereinbarung)
- `TCM_FAGDEX`: `BOOLE_D` (ja/nein)
Erklärung: Feld STRUCTURE_OUT in der Tabelle der Condition Types; `TCM_PRECON` liefert ebenfalls `BOOLE_D`.
Quelle: U20 Mandant 510 gesehen, Tabelle `/SCMTMS/C_CONDTY`
