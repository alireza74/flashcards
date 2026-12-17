---
bereich: SAP TM > Prozess
lektion: P080 Kostenverteilung 1
nummer: P080
stufe: 3
quellen: SAP Learning S48600 U8 L4 "Distributing Freight Costs" (Teil Cost Distribution); SAP Learning S4TM3 U5 L1 "Distributing Freight Costs" (bis Customizing Schritt 5)
datum: 2026-12-11
---

# Lernziel

Nach dieser Lektion kannst du erklären, wozu TM Frachtkosten verteilt, wie die verteilten Kosten über Settlement Management in S/4HANA gebucht werden, direkte und hierarchische Verteilung an einem Beispiel rechnen und die fünf Customizing-Schritte nennen.

# Wozu Kostenverteilung?

Wer echte Profitabilität will, muss Frachtkosten Kosten- oder Profit-Centern zuordnen. TM verteilt jede Kostenposition einer FO/FB auf die **Positionen der Lieferung**. Typische Ziele:

- **Anlieferung und Umlagerung**: Frachtkosten in die **Materialbewertung**
- **CO**: Kosten z. B. auf Profit Center, ohne Materialbewertung
- **Auslieferung an Kunden**: Kosten nach **CO-PA**, für die Ergebnisrechnung

Verteilt wird in der **FO, FB oder im FSD**; nach S/4HANA gebucht wird immer **mit dem FSD**.

| Szenario | Verteilungsebene |
|---|---|
| Shipper | ERP Item (Auftrags- oder Lieferposition) |
| LSP (kostenbasierte interne Abrechnung) | Forwarding Order |

# Zwei Schritte, zwei Systeme

1. **TM** verteilt die Frachtkosten nach einer Regel (z. B. Gewicht) auf die Lieferpositionen.
2. **S/4HANA** verarbeitet die verteilten Kosten: Materialbewertung oder Aufwand.

Für Schritt 2 nutzt TM **LO Settlement Management** als Buchungs-Engine. Die Settlement-Belegposition kennt Auftrag, Lieferung, Service-PO, FSD und FO. Settlement-Belege erzeugen **keine Forderungen oder Verbindlichkeiten**, nur Anpassungsbuchungen auf Aufwands- oder Materialkonten.

| Belegart | bucht auf |
|---|---|
| Settlement Document Generic | Materialbewertung |
| Settlement Process Type | Sachkonten |

# Ablauf

```diagram
Lieferung in LE
> TM erzeugt im Hintergrund
Freight Units
> planen
Freight Order / Freight Booking : Vergabe und Kostenberechnung
> abrechnen
FSD : Kosten verteilen nach Regel
> nach S/4HANA
MM: PO + SES | Settlement Management: CO, CO-PA, Materialbewertung
> Carrier-Rechnung
MIRO : Abweichung -> Adjustment-Beleg
```

Die Settlement-Buchungen siehst du mit `WLFLTM2` (oder Display Cost Distribution Documents), gesucht über die FSD-Nummer als Referenzbelegnummer.

:::exam Beispiel Materialbewertung
Fertigware wird vom Werk in ein externes Lager umgelagert. 120 USD Transportkosten erhöhen den Materialwert von 750 auf 870 USD. Bei **gleitendem Durchschnittspreis** steigt der Wert beim Wareneingang, bei **Standardpreis** erst mit dem nächsten Bewertungslauf.
:::

## Buchungsmuster

1. Gesamtkosten auf ein **Frachtverrechnungskonto** (Kontoschlüssel **GBB** am FSD, `OBYC`).
2. Vom Verrechnungskonto auf **Material- oder Aufwandskonto**: Anlieferung über VBD aus dem Kalkulationsschema (Bestandskonto BSX oder PRD je Material); Auslieferung beide Konten aus dem Kalkulationsschema.

# Direkt oder hierarchisch

**Direkt**: verteilt nach Regel und Ebene, egal wo das Produkt in der Verpackungshierarchie liegt.

:::exam Direkt, Bruttogewicht, 2000 USD
Produkt 30 = 1500 kg, Produkt 40 = 2500 kg, Produkt 70 = 500 kg.
Produkt 40: 2500 / 4500 x 2000 = **1111,11 USD**
:::

**Hierarchisch**: Schritt für Schritt über die Verpackungshierarchie (z. B. Container), mit Taragewicht.

:::exam Hierarchisch, Bruttogewicht, 2000 USD am Kopf
1. Container 10 = 7500 kg, Container 60 = 2500 kg -> Container 10: 7500 / 10000 x 2000 = 1500 USD
2. Paket 20 = 1750 kg, Paket 50 = 2750 kg -> Paket 50: 2750 / 4500 x 1500 = 916,67 USD
3. Paket 50 enthält nur Produkt 40 -> **916,67 USD**
:::

:::important Nur wer die Kosten verursacht
Ist die Calculation Resolution Base STAGE, wird je Stage gerechnet; die Kosten einer Stage gehen nur an die Produkte, die auf dieser Stage fahren.
:::

# Customizing (5 Schritte)

1. **Methoden** definieren (TM > Basic Functions > Cost Distribution > Define Cost Distribution Methods): Standard direkt und hierarchisch, eigene über eine Verteilungsklasse.
2. **Verteilungsprofil** (Define Cost Distribution Profiles): Methode, Regel, Ebene.
3. Profil dem **Charges Profile** zuordnen (Define Charges Profiles).
4. Charges Profile der **Einkaufsorganisation** zuordnen (`PPOME`).
5. Kostenverteilung in **FSD-Art, FO-Art und FB-Art** freischalten.

Regeln: Bruttogewicht, Nettogewicht, Bruttovolumen, Strecke x Gewicht, kundeneigen per BAdI.

:::quiz
Frage: Mit welchem Beleg werden verteilte Frachtkosten nach S/4HANA gebucht?
- [ ] Freight Order
- [x] Freight Settlement Document
- [ ] Freight Booking
Erklärung: Verteilt wird in FO, FB oder FSD, gebucht immer mit dem FSD.
:::

:::quiz
Frage: Was erzeugen Settlement-Management-Belege aus der Kostenverteilung nicht?
- [x] Forderungen oder Verbindlichkeiten
- [ ] Buchungen auf Materialkonten
- [ ] Buchungen auf Aufwands-Sachkonten
:::

## Karte
Frage: In welchen 3 Belegen kann TM Frachtkosten verteilen, und mit welchem werden sie nach S/4HANA gebucht?
Antwort: Verteilen in Freight Order, Freight Booking oder FSD; gebucht wird mit dem FSD.
Quelle: S4TM3 U5 L1

## Karte
Frage: Welche Verteilungsebene gilt im Shipper-Szenario und welche im LSP-Szenario?
Antwort:
- Shipper: ERP Item (Auftrags-/Lieferposition)
- LSP (kostenbasierte interne Abrechnung): Forwarding Order
Quelle: S4TM3 U5 L1

## Karte
Frage: Welche 3 Ziele für verteilte Frachtkosten unterstützt TM?
Antwort:
- Materialbewertung (Anlieferung, Umlagerung)
- CO, z. B. Profit Center, ohne Materialbewertung
- CO-PA für Kundenauslieferungen
Quelle: S48600 U8 L4, S4TM3 U5 L1

## Karte
Frage: Welche S/4HANA-Komponente bucht die von TM verteilten Frachtkosten?
Antwort: LO Settlement Management (Buchungs-Engine)
Quelle: S4TM3 U5 L1

## Karte
Frage: Worin unterscheiden sich die Belegarten Settlement Document Generic und Settlement Process Type bei der Frachtkostenbuchung?
Antwort:
- Settlement Document Generic: bucht in die Materialbewertung
- Settlement Process Type: bucht auf Sachkonten
Quelle: S4TM3 U5 L1

## Karte
Frage: Was buchen Settlement-Management-Belege aus der Kostenverteilung nicht?
Antwort: Keine Forderungen oder Verbindlichkeiten - nur Anpassungsbuchungen auf Aufwands- oder Materialkonten.
Quelle: S4TM3 U5 L1

## Karte
Frage: Wohin gehen beim Buchen eines FSD mit Kostenverteilung die Gesamtkosten und wohin die verteilten Kosten?
Antwort:
- Gesamtkosten: nach MM (PO und SES)
- verteilte Kosten: an Settlement Management, weiter an CO/CO-PA oder Materialbewertung
Quelle: S4TM3 U5 L1

## Karte
Frage: Mit welcher Transaktion zeigst du die gebuchten Kostenverteilungsbelege an?
Antwort: `WLFLTM2`
Erklärung: Suche über die FSD-Nummer als Referenzbelegnummer; alternativ Display Cost Distribution Documents.
Quelle: S48600 U8 L4, S4TM3 U5 L1

## Karte
Frage: Was passiert, wenn bei der Rechnungsprüfung in `MIRO` die Carrier-Rechnung von den geplanten Kosten abweicht und Kostenverteilung aktiv ist?
Antwort: Es entsteht ein Adjustment-Settlement-Beleg für die Differenz, mit derselben Aufteilungslogik wie der ursprüngliche Beleg.
Quelle: S4TM3 U5 L1

## Karte
Frage: Wann wirken verteilte Frachtkosten bei gleitendem Durchschnittspreis und wann bei Standardpreis auf den Materialwert?
Antwort:
- gleitender Durchschnittspreis: beim Wareneingang
- Standardpreis: erst beim nächsten Bewertungslauf
Quelle: S4TM3 U5 L1

## Karte
Frage: Auf welches Konto zeigt der Kontoschlüssel GBB am FSD bei der Frachtkostenbuchung?
Antwort: Auf das Frachtverrechnungskonto (Pflege in `OBYC`).
Erklärung: Von dort werden die Beträge auf Material- oder Aufwandskonto umgebucht.
Quelle: S4TM3 U5 L1

## Karte
Frage: Worin unterscheiden sich direkte und hierarchische Kostenverteilung?
Antwort:
- direkt: nach Regel und Ebene, ohne Rücksicht auf die Verpackungshierarchie
- hierarchisch: Schritt für Schritt über die Verpackungshierarchie (z. B. Container), mit Taragewicht
Quelle: S48600 U8 L4, S4TM3 U5 L1

## Karte
Frage: Direkte Verteilung nach Bruttogewicht, 2000 USD: Produkt 30 = 1500 kg, Produkt 40 = 2500 kg, Produkt 70 = 500 kg. Wie viel bekommt Produkt 40?
Antwort: 2500 / 4500 x 2000 = 1111,11 USD
Quelle: S4TM3 U5 L1

## Karte
Frage: Welche 5 Customizing-Schritte braucht die Kostenverteilung in TM?
Antwort:
1. Verteilungsmethoden definieren
2. Verteilungsprofil (Methode, Regel, Ebene)
3. Profil dem Charges Profile zuordnen
4. Charges Profile der Einkaufsorganisation zuordnen (`PPOME`)
5. Kostenverteilung in FSD-, FO- und FB-Art freischalten
Quelle: S4TM3 U5 L1
