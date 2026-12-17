---
bereich: SAP TM > Prozess
lektion: P088 Szenario-Training 6: Abrechnung, Einkauf, LSP
nummer: P088
stufe: 3
quellen: Lektionen P075-P087 (Musterantworten und Karten) mit deren Quellen; keine neuen Fakten
datum: 2026-12-11
---

# Lernziel

Nach diesem Training kannst du Kundenfragen beantworten, bei denen Frachtabrechnung, MM-Integration, Korrekturen, Kostenverteilung, Weiterberechnung an SD, strategischer Frachteinkauf und Embedded LSP zusammenspielen. Genau so fragt die Szenario-Prüfung.

# So arbeitest du

Lies jede Kundenfrage und antworte zuerst selbst in 3-5 Punkten. Erst dann die Musterantwort öffnen. Jeder Punkt nennt in Klammern die Lektion, aus der er stammt. Wo du danebenlagst, diese Lektion wiederholen.

Faustregel: **Welcher Beleg rechnet ab (FSD, Credit Memo, Settlement-Beleg)? Welches Profil steuert es? Was passiert in MM, SD oder Settlement Management? Wer korrigiert wie? Welcher Vertrag liegt dahinter?**

# Szenario 1: Frachtabrechnung neu einrichten

:::exam Kundenfrage
"Unsere neue Einkaufsorganisation soll Freight Orders abrechnen und nach MM buchen. Die FSDs sollen nachts automatisch entstehen. In der Rechnungsprüfung soll der Sachbearbeiter die TM-Freight-Order als Bezug sehen."
:::

:::solution Musterantwort
1. **TM-Customizing:** Settlement Profile anlegen, dem Charges Profile und der Org-Einheit zuordnen, Nummernkreise und FSD-Arten anlegen, FSD-Art den FO-/FB-Arten zuordnen (P077).
2. **MM-Integration:** Einkaufsorganisation mappen (`PPOME`, Reiter Org. Data, Feld BSG Org. Unit), FSD-Art auf Bestellart und Werk, Charge Types auf MM-Leistungsstamm, automatische Sachkontenfindung (P077).
3. **Nachtlauf:** Report `/SCMTMS/SFIR_CREATE_BATCH` legt FSDs an, `/SCMTMS/SFIR_TRANSFER_BATCH` bucht sie nach MM (P076).
4. **Rechnungsprüfung:** Benutzerparameter `TM_INVOICE_CLERK`; dann zeigt `MIRO` den Reiter TM Ref. (P077, P078)
:::

# Szenario 2: Die Buchung hängt

:::exam Kundenfrage
"Ein FSD steht seit gestern auf Posting Started und Not Confirmed. Bei einem anderen FSD ist die SES-Anlage gescheitert, weil im MM-Customizing etwas fehlte. Das haben wir inzwischen nachgepflegt."
:::

:::solution Musterantwort
1. **Status:** Die bgRFC-Unit ist angelegt, aber nicht ausgeführt; nach Ausführung und Refresh stünde Accruals Posted und Confirmed (P077).
2. **Überwachen:** bgRFC-Units in `SBGRFCMON` (P077).
3. **Ursache:** Reiter Application Log am FSD; der Langtext der Meldung beschreibt die Lösung (P077).
4. **Neu verarbeiten:** fehlgeschlagene FSDs nur über den Report `/SCMTMS/SFIR_TRANSFER_BATCH` (P077).
:::

# Szenario 3: Self-Billing und Abweichungen

:::exam Kundenfrage
"Mit unserer Hausspedition wollen wir ohne deren Rechnung abrechnen, auch Gutschriften. Andere Carrier schicken Rechnungen elektronisch; weichen sie ab, wollen wir das prüfen und notfalls ablehnen."
:::

:::solution Musterantwort
1. **Self-Billing (ERS):** im `BP`, Rolle FLVN01 MM Vendor, Reiter Purchasing Data, Flag ERS (P078).
2. **Gutschriften per ERS:** Flag Auto GRSet. Ret. am Carrier (P078).
3. **Abweichung:** TM legt einen Dispute Case an, je Einzelabweichung ein Dispute Item; im Business Network for Logistics entscheiden Toleranzen (Betrag oder Prozent) (P078).
4. **Ablehnen:** Dispute Case wird geschlossen, die Carrier Invoice bekommt Status Rejected (P078).
:::

# Szenario 4: Nachträglicher Rabatt

:::exam Kundenfrage
"Eine Freight Order über 2000 USD ist abgerechnet und gebucht. Jetzt gewährt der Carrier 200 USD Rabatt. Bei einer anderen Freight Order soll eine Kostenposition ganz wegfallen. Und was nehmen wir bei Luftfracht-Bookings?"
:::

:::solution Musterantwort
1. **Ablauf Reverse and Repost with new FSD:** FO wird Over Invoiced, Credit Memo storniert das alte FSD, neues FSD über 1800 USD, FO wieder Completely Invoiced (P079).
2. **Ergebnis an der FO:** 2 FSDs, 1 Credit Memo, 3 SES (P079).
3. **Position entfernen:** Zu einer abgerechneten FO kann man Kosten nur hinzufügen, nicht entfernen, darum Gutschrift (Credit Memo); Voraussetzung: voll abgerechnet, Status Accruals Posted (P076, P079).
4. **Luftfracht:** Charge Correction Advice statt Credit Memo (P079).
:::

# Szenario 5: Frachtkosten verteilen und weiterberechnen

:::exam Kundenfrage
"Die Kosten einer Sammel-Freight-Order sollen auf die Lieferpositionen verteilt werden. Bei Umlagerungen soll der Materialwert steigen, bei Kundenauslieferungen wollen wir die Kosten in CO-PA und dem Kunden in der Faktura berechnen."
:::

:::solution Musterantwort
1. **Ebene:** im Shipper-Szenario ERP Item (Auftrags-/Lieferposition) (P080).
2. **Customizing:** Verteilungsmethode, Verteilungsprofil, ins Charges Profile, Kostenverteilung in FSD-, FO- und FB-Art freischalten (P080).
3. **Buchung:** Gesamtkosten nach MM, verteilte Kosten an Settlement Management, weiter an Materialbewertung oder CO-PA; Anzeige mit `WLFLTM2` (P080, P081).
4. **SD-Faktura:** Kopiersteuerung Lieferung -> Faktura mit Preisquelle `I`, Konditionsart mit Funktion `FCTM` im Kalkulationsschema (P082).
5. **Voraussetzungen SD:** genau eine Freight Order je Lieferung, nur eine Währung (P082).
:::

# Szenario 6: Jahresausschreibung

:::exam Kundenfrage
"Wir schreiben unsere Straßentransporte für nächstes Jahr aus. Die bisherigen Carrier sollen dabei sein. Kein Carrier soll mehr als 40 % bekommen, schlechte Pünktlichkeit soll sich auswirken. Die Carrier sollen sehen, welchen Preis wir höchstens akzeptieren."
:::

:::solution Musterantwort
1. **Master RFQ:** App Create Freight Agreement RFQ Master; aus bestehenden Freight Agreements angelegt, sind deren Carrier Incumbent (P084).
2. **Genehmigung:** Leiter der Einkaufsorganisation, danach Einzel-RFQs je Carrier; ohne Prüfung Create & Publish in der RFQ-Art (P084, P085).
3. **Höchstpreis:** Target Rate je Kostenzeile mit Toleranz, Publish Target Rate (P086).
4. **Höchstens 40 %:** Target Share Strategy mit Condition Maximum business share; Run Optimizer, Simulate Estimate Spend (P086).
5. **Pünktlichkeit:** Bonus-Malus, Kennzahlen aus SAP BW, Kennzeichen in Define Target Share Strategies (P086).
6. **Vergabe:** Accept Preferred Strategy (Status Awarded), dann Create/Update Agreement (P085, P086).
:::

# Szenario 7: Logistik im Konzern

:::exam Kundenfrage
"Unser Werk C1 organisiert auch die Transporte der Schwestergesellschaften C2 und C3. C1 bezahlt den Spediteur und will die Kosten an C2 und C3 weitergeben. C2 liegt im selben Buchungskreis wie C1, C3 in einem anderen."
:::

:::solution Musterantwort
1. **Rolle:** C1 ist Forwarding House; in `PPOME` an der Purchasing Organization Org. Unit Function = Forwarding House (P087).
2. **Vertrag:** Internal Agreement (Contract Management > Create Internal Agreement) (P087, P068).
3. **Belegart:** Forwarding Settlement Document Type für die interne Abrechnung (P087).
4. **Buchungskreise:** C3 bekommt standardmäßig einen Intercompany-Beleg; für C2 das Kennzeichen Intracompany Settlement in `PPOME` (P087).
5. **Zeitpunkt:** interne Abrechnung ab Freight-Order-Status In Execution (P087).
:::

# Quiz

:::quiz
Frage: Eine abgerechnete Freight Order wird durch Rabatt billiger. Was hängt nach Reverse and Repost with new FSD an ihr?
- [ ] 1 FSD, 1 SES
- [ ] 2 FSDs, 2 SES
- [x] 2 FSDs, 1 Credit Memo, 3 SES
:::

:::quiz
Frage: Kein Carrier soll in der Ausschreibung mehr als 40 % bekommen. Wo stellst du das ein?
- [ ] in der Target Rate
- [x] in einer Condition der Target Share Strategy
- [ ] im Settlement Profile
:::

# Quellen

- Lektionen P075 bis P087 und deren Quellen (S48600 U8, S4TM3 U4 bis U7)

## Karte
Frage: Welche 3 Org-Zuordnungen braucht eine neue Einkaufsorganisation für die Frachtabrechnung mit MM?
Antwort:
- Settlement Profile ins Charges Profile
- Charges Profile an die Einkaufsorganisation
- in `PPOME` Feld BSG Org. Unit = MM-Einkaufsorganisation
Quelle: P077 (S4TM3 U4 L2)

## Karte
Frage: Welche 2 Reports nimmt man, um FSDs nachts automatisch anzulegen und nach MM zu buchen?
Antwort:
- `/SCMTMS/SFIR_CREATE_BATCH` anlegen
- `/SCMTMS/SFIR_TRANSFER_BATCH` buchen
Quelle: P076 (S48600 U8 L3, S4TM3 U4 L1)

## Karte
Frage: Ein FSD hängt auf Posting Started und Not Confirmed. In welcher Reihenfolge gehst du vor?
Antwort:
1. bgRFC-Unit in `SBGRFCMON` prüfen
2. Reiter Application Log am FSD lesen
3. Ursache beheben
4. mit `/SCMTMS/SFIR_TRANSFER_BATCH` neu verarbeiten
Quelle: P077 (S4TM3 U4 L2)

## Karte
Frage: Was richtet man ein, damit ein Carrier ohne eigene Rechnung abgerechnet wird, auch bei Gutschriften?
Antwort: Im `BP` (Rolle FLVN01, Purchasing Data) Flag ERS; für Gutschriften zusätzlich Auto GRSet. Ret.
Quelle: P078 (S4TM3 U4 L3)

## Karte
Frage: Ein Carrier gewährt nachträglich Rabatt auf eine abgerechnete Freight Order. Welcher Ablauf läuft automatisch?
Antwort: Reverse and Repost with new FSD: FO wird Over Invoiced, Credit Memo storniert das alte FSD, neues FSD über den neuen Betrag.
Quelle: P079 (S4TM3 U4 L4)

## Karte
Frage: Eine Kostenposition einer abgerechneten Freight Order soll wegfallen; bei einem Luftfracht-Booking ebenso. Welche Belege nimmst du?
Antwort:
- Freight Order: Credit Memo (Voraussetzung Accruals Posted)
- Luftfracht-Booking: Charge Correction Advice
Quelle: P076, P079 (S4TM3 U4 L1, U4 L4)

## Karte
Frage: Frachtkosten sollen bei Umlagerungen den Materialwert erhöhen und bei Kundenauslieferungen in CO-PA landen. Welcher Weg nimmt die verteilten Kosten?
Antwort: FSD-Buchung: Gesamtkosten nach MM, verteilte Kosten an LO Settlement Management, von dort Materialbewertung bzw. CO-PA.
Erklärung: Anzeige der Verteilungsbelege mit `WLFLTM2`.
Quelle: P080, P081 (S4TM3 U5 L1-L2)

## Karte
Frage: Die TM-Frachtkosten erscheinen nicht in der SD-Faktura. Welche 4 Punkte prüfst du?
Antwort:
- Kopiersteuerung Lieferung -> Faktura mit Preisquelle `I`
- Konditionsart mit Funktion `FCTM` im Kalkulationsschema
- genau eine Freight Order je Lieferung
- Freight Order in nur einer Währung
Quelle: P082 (S4TM3 U5 L3)

## Karte
Frage: In einer Ausschreibung sollen die Carrier den Höchstpreis sehen, und keiner soll mehr als 40 % bekommen. Was stellst du ein?
Antwort:
- Target Rate je Kostenzeile mit Publish Target Rate
- Target Share Strategy mit Condition Maximum business share
Quelle: P086 (S4TM3 U6 L4)

## Karte
Frage: Wie kommt man im Master RFQ von der Bewertung zu Freight Agreements?
Antwort:
1. Run Optimizer und Simulate Estimate Spend
2. Accept Preferred Strategy (Status Awarded)
3. Create/Update Agreement
Quelle: P085, P086 (S4TM3 U6 L3-L4)

## Karte
Frage: Werk C1 transportiert für C2 (gleicher Buchungskreis) und C3 (anderer Buchungskreis). Welche Abrechnungsbelege entstehen, und was ist für C2 nötig?
Antwort: Für C3 standardmäßig Intercompany; für C2 Intracompany, dafür Kennzeichen Intracompany Settlement in `PPOME`.
Erklärung: C1 ist Forwarding House; interne Abrechnung ab Freight-Order-Status In Execution.
Quelle: P087 (S4TM3 U7 L1)

## Karte
Frage: Welchen Vertrag braucht die interne Abrechnung zwischen Konzerngesellschaften, und wo legt man ihn an?
Antwort: Internal Agreement; Fiori Contract Management > Create Internal Agreement.
Quelle: P068, P087 (S4TM3 U2 L6, U7 L1)
