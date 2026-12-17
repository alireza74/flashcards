---
bereich: SAP TM > Prozess
lektion: P095 Fallstudie Inbound (Einkauf)
nummer: P095
stufe: 3
quellen: Lektionen P016-P081 (Lektionstexte, Musterantworten und Karten) mit deren Quellen; keine neuen Fakten
---

# Lernziel

Du gehst einen Inbound-Prozess von Anfang bis Ende durch: von der Bestellung über Freight Unit und Abholtour bis zur Anlieferung, zum Wareneingang, zur Frachtabrechnung und zu den Frachtkosten im Materialwert. Jeder Schritt ist eine Kundenfrage, wie in der Szenario-Prüfung.

# So arbeitest du

Lies jede Kundenfrage und antworte zuerst selbst in 3-5 Punkten. Erst dann die Musterantwort öffnen. Jeder Punkt nennt in Klammern die Lektion, aus der er stammt. Wo du danebenlagst, diese Lektion wiederholen.

# Der Fall

Ein Werk mit **Embedded TM** bestellt Rohmaterial bei mehreren Lieferanten. Das Werk organisiert den Transport selbst: Spediteure holen per **Lkw** bei den Lieferanten ab und bringen die Ware ins Werk. Die Frachtkosten sollen in den Materialwert einfließen.

```diagram
Bestellung : MM
> Freight Unit Building
Freight Unit
> Planung: Abholung bei Lieferanten
Freight Order : Lkw, Ziel Werk
> Anlieferung, Ankunft
Wareneingang
> Kostenberechnung, Abrechnung
Freight Settlement Document : PO, SES
> Kostenverteilung
Materialbewertung
```

Unterschied zum Outbound (P094): Auslöser ist die **Bestellung** statt des Kundenauftrags, das Ziel ist für alle Abholungen dasselbe Werk, und die Frachtkosten gehen nicht an den Kunden, sondern in den **Materialwert**.

# Szenario 1: Von der Bestellung zur Freight Unit

:::exam Kundenfrage
"Unsere Bestellungen für Rohmaterial sollen in TM geplant werden, aber nur die einer bestimmten Bestellart und Einkaufsorganisation. Die Anlieferungen sollen später auch in TM sichtbar sein. Was richten wir ein?"
:::

:::solution Musterantwort
1. **Steuerschlüssel:** bestimmt, welche Belege einer Belegkette nach TM gehen; Felder `PUR_TO_TM_IND` (Einkaufsbeleg) und `ID_TO_TM_IND` (Anlieferung) (P022).
2. **Zuordnen:** "Activate Integration of Purchasing Documents" nach Belegart, Einkaufsorganisation und Einkäufergruppe (P022).
3. **Vererbung:** Die Bestellung bekommt den Steuerschlüssel (`TM_CONTROL_KEY`), alle relevanten Folgebelege erben ihn (P022).
4. **Freight Units:** entstehen, sobald für die Bestellung Transportrelevanz festgestellt ist; die FU fasst Positionen aus Ursprungsbelegen wie der Bestellung für die Planung zusammen (P024, P025).
5. **Side-by-Side** wäre die Bestellung ein OTR, die Anlieferung ein DTR (P023).
:::

# Szenario 2: Abholtour und Betriebszeiten

:::exam Kundenfrage
"Ein Lkw soll bei mehreren Lieferanten abholen und alles in unser Werk bringen. Unser Wareneingang arbeitet nur in festen Schichten. Welche Einstellungen brauchen wir?"
:::

:::solution Musterantwort
1. **Stufenfolge:** Freight-Order-Art mit Stufenfolge "sternförmig nach FU-Stufen (umgekehrt)": gleiches Ziel, verschiedene Starts (P034).
2. **Schichten:** Kalenderressource am Werk als "Betriebszeiten Eingang"; nur in diesen Zeiten kann entladen werden (P016).
3. **Verfügbarkeit** der Kalenderressource über Kapazitätsvarianten und Schichtfolgen (P016).
4. **Terminierung:** Lade- und Entladedauern im Planungsprofil (P036).
:::

# Szenario 3: Anlieferung und Wareneingang

:::exam Kundenfrage
"Wir wollen, dass die Anlieferungen aus der Planung entstehen. Der Wareneingang soll automatisch gebucht werden, wenn der Lkw im Werk ankommt. Die Lieferanten schicken Lieferscheine als PDF, und unsere Torarbeiter sollen Ankunft und Entladen in einer App erfassen."
:::

:::solution Musterantwort
1. **Anlieferungen aus TM:** TM schlägt vor, LE legt Aus- oder Anlieferungen an; LE darf weiter splitten, ändert aber die Termine von TM nicht (P029).
2. **Grenze:** TM kann nur Auslieferungen aktualisieren, keine Anlieferungen (P051).
3. **Wareneingang:** Ereignis Arrival at Destination am Freight Order Type; nur für die FO der letzten Stage (P055).
4. **PDF-Lieferscheine:** Intelligent Goods Receipt (S/4HANA Cloud Private Edition): PDF an die Consignment Order, Extract Attachment Data (P055).
5. **Torarbeiter:** App Load or Unload Freight Orders im ASR-Prozess: Tor-Ankunft und -Abfahrt, entladen, WE buchen, für EWM- und IM-Lieferungen (P055); Lieferavis per DESADV auf Basis der Consignment Order (P054).
:::

# Szenario 4: Abrechnung mit dem Spediteur

:::exam Kundenfrage
"Die Frachtkosten sollen schon in der Freight Order berechnet werden. Bezahlt wird der Spediteur über MM, die Rechnung soll gegen die TM-Daten geprüft werden."
:::

:::solution Musterantwort
1. **Kosten in der FO:** Kostenberechnung an der Freight-Order-Art aktivieren, Charges Profile der Einkaufsorganisation zuordnen (`PPOME`), Calculation Profile pflegen (P075).
2. **FSD:** übernimmt die Kosten aus der Freight Order; beim Buchen entstehen in MM Bestellung (PO) und Leistungserfassungsblatt (SES) (P076).
3. **Rechnungsprüfung:** `MIRO` prüft die Carrier-Rechnung gegen die FSD-Daten (P076).
4. **MM-Integration:** MM-Einkaufsorganisation in `PPOME` (Feld BSG Org. Unit); Charge Types auf MM-Leistungsstamm und Kontierungstyp mappen (P077).
:::

# Szenario 5: Frachtkosten in den Materialwert

:::exam Kundenfrage
"Die Frachtkosten für das Rohmaterial sollen den Materialwert erhöhen. Wann wirkt sich das aus, und wo sehen wir die verteilten Beträge?"
:::

:::solution Musterantwort
1. **Ziel:** Materialbewertung ist eines der drei Ziele für verteilte Frachtkosten (Anlieferung, Umlagerung) (P080).
2. **Buchung:** verteilt wird in FO, Freight Booking oder FSD, gebucht mit dem FSD; Gesamtkosten gehen nach MM (PO und SES), die verteilten Kosten an LO Settlement Management (P080).
3. **Settlement Management:** Use Case Type `30` Freight Cost Posting on Material Account; Document Category Invoice = Materialbewertung (P081).
4. **Zeitpunkt:** bei gleitendem Durchschnittspreis beim Wareneingang, bei Standardpreis erst beim nächsten Bewertungslauf (P080).
5. **Anzeigen:** Cost Distribution Documents mit `WLFLTM2`; im Material `MM03` > Accounting 1 > "Mat. Price Analysis" (P081).
:::

:::pitfall
Settlement-Management-Belege aus der Kostenverteilung buchen keine Forderungen oder Verbindlichkeiten, nur Anpassungsbuchungen auf Aufwands- oder Materialkonten (P080). Bezahlt wird der Spediteur über PO, SES und Rechnung (P076).
:::

:::quiz
Frage: Welche Customizing-Aktivität ordnet Bestellungen einem TM-Steuerschlüssel zu?
- [ ] Activate Integration of Sales Documents
- [x] Activate Integration of Purchasing Documents
- [ ] Activate Integration of Delivery Documents
Erklärung: Zuordnung nach Belegart, Einkaufsorganisation und Einkäufergruppe (P022).
:::

:::quiz
Frage: Bei welchem Ereignis wird im Inbound der Wareneingang an die Freight Order gekoppelt?
- [ ] Loading End
- [ ] Departure
- [x] Arrival at Destination
- [ ] Unloading Start
Erklärung: Nur für die FO der letzten Stage (P055).
:::

## Karte
Frage: In welcher Reihenfolge laufen die Belege im Inbound-Prozess mit TM (Lkw, Bestellung)?
Antwort:
1. Bestellung
2. Freight Unit
3. Freight Order
4. Anlieferung, Wareneingang
5. Freight Settlement Document (PO, SES)
6. Kostenverteilung in den Materialwert
Quelle: P022, P055, P076, P080 (S48600 U5 L1, S48600 U7 L3, S48600 U8 L3, S4TM3 U5 L1)

## Karte
Frage: Nach welchen 3 Merkmalen ordnet "Activate Integration of Purchasing Documents" den Steuerschlüssel zu?
Antwort:
- Belegart
- Einkaufsorganisation
- Einkäufergruppe
Quelle: P022 (S48600 U5 L1, S4TM2 U3 L1)

## Karte
Frage: Welche Felder des TM-Steuerschlüssels übertragen Einkaufsbeleg und Anlieferung nach TM?
Antwort:
- `PUR_TO_TM_IND` Einkaufsbeleg
- `ID_TO_TM_IND` Anlieferung
Quelle: P022 (S48600 U5 L1, U20 Mandant 510)

## Karte
Frage: Welche Stufenfolge der Freight-Order-Art passt zu einer Abholtour bei mehreren Lieferanten mit Ziel Werk?
Antwort: Sternförmig nach FU-Stufen (umgekehrt): gleiches Ziel, verschiedene Starts.
Quelle: P034 (S4TM2 U4 L1)

## Karte
Frage: Wie legt man fest, dass im Werk nur in den Wareneingangsschichten entladen wird?
Antwort: Kalenderressource am Werk als "Betriebszeiten Eingang" zuordnen.
Erklärung: Verfügbarkeit über Kapazitätsvarianten und Schichtfolgen.
Quelle: P016 (S48600 U4 L1, S4TM2 U2 L3)

## Karte
Frage: Was kann TM an Anlieferungen nicht, was es an Auslieferungen kann?
Antwort: Sie aktualisieren - TM kann nur Auslieferungen aktualisieren.
Quelle: P051 (S48600 U7 L1)

## Karte
Frage: Welches Ereignis bucht im ASR-Prozess den Wareneingang, und für welche Freight Order gilt es?
Antwort: Arrival at Destination; nur für die FO der letzten Stage.
Quelle: P055 (S48600 U7 L3)

## Karte
Frage: Wie kommen PDF-Lieferscheine der Lieferanten in den Inbound-Prozess?
Antwort: Intelligent Goods Receipt: PDF an die Consignment Order hängen, Extract Attachment Data.
Erklärung: Verfügbar in S/4HANA Cloud Private Edition.
Quelle: P055 (S48600 U7 L3)

## Karte
Frage: Welcher Use Case Type bucht verteilte Frachtkosten auf das Materialkonto?
Antwort: `30` Freight Cost Posting on Material Account
Erklärung: `31` bucht auf ein Sachkonto (Aufwand).
Quelle: P081 (S4TM3 U5 L1)

## Karte
Frage: Wann erhöhen verteilte Frachtkosten den Materialwert bei gleitendem Durchschnittspreis und wann bei Standardpreis?
Antwort:
- gleitender Durchschnittspreis: beim Wareneingang
- Standardpreis: erst beim nächsten Bewertungslauf
Quelle: P080 (S48600 U8 L4, S4TM3 U5 L1)

## Karte
Frage: Wohin gehen beim Buchen eines FSD mit Kostenverteilung die Gesamtkosten und wohin die verteilten Kosten?
Antwort:
- Gesamtkosten: nach MM (PO und SES)
- verteilte Kosten: an Settlement Management, weiter an CO/CO-PA oder Materialbewertung
Quelle: P080 (S4TM3 U5 L1)

## Karte
Frage: Wo siehst du eingehende Frachtkosten im Materialstamm?
Antwort: `MM03` > Sicht Accounting 1 > "Mat. Price Analysis"
Erklärung: Sie gehen als Bezugsnebenkosten in die Materialbewertung.
Quelle: P081 (S4TM3 U5 L2)
