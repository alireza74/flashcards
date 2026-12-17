---
bereich: SAP TM > Prozess
lektion: P079 Frachtkosten korrigieren
nummer: P079
stufe: 3
quellen: SAP Learning S4TM3 U4 L4 "Correcting Freight Charges"
datum: 2026-12-11
---

# Lernziel

Nach dieser Lektion kannst du Credit Memo und Charge Correction Advice unterscheiden, den Ablauf "Reverse and Repost with new FSD" an einem Beispiel durchrechnen und typische Dispute-Fälle zwischen Shipper und Carrier einordnen.

# Zwei Korrekturbelege

Stellt sich nach dem Buchen eines FSD heraus, dass die Kosten anders sind, korrigiert ein **Charge-Correction-Beleg** die Differenz.

| Beleg | Einsatz |
|---|---|
| Credit Memo (CM) | alle Verkehrsarten außer Luft; Bezug FO, FB oder Service Order |
| Charge Correction Advice (CCA) | Luftfracht (Freight Booking) |

Beide sind **FSD-Arten** einer eigenen Kategorie, eingestellt in der FSD-Art. Deshalb brauchen sie dasselbe MM-Integrations-Customizing wie ein normales FSD.

# Credit Memo

Mit einem CM holst du dir eine Gutschrift vom Carrier, wenn zu viel bezahlt wurde. Typische Fälle:

- Carrier fordert mehr als geplant (über der Toleranz)
- du verlangst weniger, als der Carrier berechnet oder erwartet
- du erwartest eine Gutschrift für zu viel Gezahltes
- eine falsch berechnete Position wird storniert

Angelegt wird das CM über die Übersicht der FSDs, mit Bezug auf das FSD (bei Sammelabrechnung auf die FSD-Position). Das System zeigt den bereits abgerechneten Betrag.

:::important Voraussetzung
Ein CM geht nur für einen voll abgerechneten Beleg mit Status **Accruals Posted**.
:::

## Beispiel: Reverse and Repost with new FSD

```diagram
FO 2000 USD : FSD 1 + PO + SES 1, Completely Invoiced
> Rabatt: FO jetzt 1800 USD
FO Over Invoiced
> Credit Memo storniert FSD 1
CM nach MM : neue PO + SES 2 mit Retourenkennzeichen
> neues FSD über 1800 USD
FSD 2 nach MM : neue PO + SES 3, FO wieder Completely Invoiced
```

Ergebnis: die FO hängt an **2 FSDs, 1 CM und 3 SES**.

Im automatischen Change Process nutzt das System das bestehende FSD für das CM. So lassen sich auch große Änderungen verarbeiten, etwa ein geändertes Agreement oder Calculation Sheet oder eine neue bzw. gelöschte Kostenzeile.

## Customizing

TM > Settlement > Freight Settlement > **Define Credit Memo Reason Codes and Types for Freight SDs**:

- CM-Arten und Grundcodes
- **Influence Invoicing Status**: das CM bestimmt den Fakturierungsstatus der FO/FB/Service Order mit
- **Automatically Propose Credit Amount**: der Restgutschriftsbetrag wird ins CM übernommen

In MM prüfst du das CM mit `MIRO`: Gutschrift wählen, Freight Order eingeben, Betrag, buchen.

# Dispute Management

Freight Dispute Management klärt Abweichungen in **Logistikmengen** (Gewicht, Volumen, Strecke) und **Kosten** einer FO oder FB zwischen Carrier/LSP und Auftraggeber. Die erwarteten Kosten stehen in SAP Business Network for Logistics; dort prüft der Carrier und legt bei Bedarf einen Dispute an. Das geht auch zwischen LSP und Carrier oder Carrier und Subunternehmer.

| Fall | Beispiel |
|---|---|
| Automatische Toleranz-Annahme | 5500 statt 5000 kg, 500 -> 550 USD; Toleranz genehmigt automatisch |
| Ungeplante Kosten | Detention/Demurrage; Toleranz greift nicht, Workflow, Shipper genehmigt manuell |
| Geänderte Rate | Shipper schlägt neue Rate vor; Carrier nimmt an oder verhandelt weiter |
| Manuelle Kosten aus Agreement | 100 USD/h, 4 h = 400 USD; Dispute auf QTY, RATE oder beides, nicht Price per unit |
| Ablehnung | Carrier akzeptiert oder schlägt neuen Betrag vor |

:::quiz
Frage: Welcher Korrekturbeleg wird für eine Luftfracht-Freight-Booking verwendet?
- [ ] Credit Memo
- [x] Charge Correction Advice
- [ ] Carrier Invoice
:::

:::quiz
Frage: FO über 2000 USD ist abgerechnet, der Carrier gewährt 200 USD Rabatt. Wie viele SES hängen nach Reverse and Repost an der FO?
- [ ] 1
- [ ] 2
- [x] 3
Erklärung: SES aus FSD 1, Retouren-SES aus dem CM, SES aus dem neuen FSD.
:::

## Karte
Frage: Welche 2 Charge-Correction-Belege gibt es in TM?
Antwort:
- Credit Memo (CM)
- Charge Correction Advice (CCA)
Quelle: S4TM3 U4 L4

## Karte
Frage: Worin unterscheiden sich Credit Memo und Charge Correction Advice?
Antwort:
- Credit Memo: alle Verkehrsarten außer Luft
- Charge Correction Advice: Luftfracht (Freight Booking)
Erklärung: Beide sind FSD-Arten einer eigenen Kategorie.
Quelle: S4TM3 U4 L4

## Karte
Frage: Warum brauchen Credit Memo und CCA das MM-Integrations-Customizing?
Antwort: Weil beide FSD-Arten sind und wie ein FSD nach MM gebucht werden.
Quelle: S4TM3 U4 L4

## Karte
Frage: Was ist ein Credit Memo in der Frachtabrechnung?
Antwort: Eine Gutschrift vom Carrier, wenn für Transportleistungen zu viel bezahlt wurde; Bezug ist eine FO, FB oder Service Order.
Quelle: S4TM3 U4 L4

## Karte
Frage: In welchen 4 Fällen spricht man von einer Überberechnung durch den Carrier?
Antwort:
- Carrier fordert mehr als geplant (über Toleranz)
- man verlangt weniger, als der Carrier berechnet
- man erwartet Gutschrift für zu viel Gezahltes
- Storno einer falsch berechneten Position
Quelle: S4TM3 U4 L4

## Karte
Frage: Welche Voraussetzung muss ein Beleg erfüllen, damit man ein Credit Memo anlegen kann?
Antwort: Er muss voll abgerechnet sein und den Status Accruals Posted haben.
Quelle: S4TM3 U4 L4

## Karte
Frage: In welcher Reihenfolge läuft "Reverse and Repost with new FSD" ab, wenn eine abgerechnete FO billiger wird?
Antwort:
1. FO wird Over Invoiced
2. Credit Memo storniert das alte FSD, nach MM gebucht (neue PO, SES mit Retourenkennzeichen)
3. neues FSD über den neuen Betrag, nach MM gebucht (neue PO, SES)
4. FO wieder Completely Invoiced
Quelle: S4TM3 U4 L4

## Karte
Frage: Wie viele FSDs, CMs und SES hängen nach Reverse and Repost with new FSD an der Freight Order?
Antwort: 2 FSDs, 1 CM, 3 SES
Quelle: S4TM3 U4 L4

## Karte
Frage: Wo pflegt man Credit-Memo-Arten und Grundcodes für Freight SDs?
Antwort: TM > Settlement > Freight Settlement > Define Credit Memo Reason Codes and Types for Freight SDs
Quelle: S4TM3 U4 L4

## Karte
Frage: Was bewirken an der Credit-Memo-Art die Einstellungen Influence Invoicing Status und Automatically Propose Credit Amount?
Antwort:
- Influence Invoicing Status: CM bestimmt den Fakturierungsstatus der FO/FB/Service Order mit
- Automatically Propose Credit Amount: Restgutschriftsbetrag wird ins CM übernommen
Quelle: S4TM3 U4 L4

## Karte
Frage: Wie prüfst du ein Credit Memo in MM?
Antwort: In `MIRO` Gutschrift wählen, Freight Order eingeben, Betrag eingeben, buchen.
Quelle: S4TM3 U4 L4

## Karte
Frage: Worüber kann ein Carrier im Freight Dispute Management einen Dispute anlegen?
Antwort: Über Logistikmengen (Gewicht, Volumen, Strecke) oder über Kosten (z. B. USD oder Stunden).
Quelle: S4TM3 U4 L4

## Karte
Frage: Bei manuellen Kosten aus dem Agreement (z. B. 100 USD je Ladestunde): worauf darf der Carrier einen Dispute anlegen und worauf nicht?
Antwort: Auf QTY (Stunden), RATE (Gesamtbetrag) oder beides - nicht auf Price per unit.
Quelle: S4TM3 U4 L4
