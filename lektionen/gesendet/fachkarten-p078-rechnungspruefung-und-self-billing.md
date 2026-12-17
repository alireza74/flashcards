---
bereich: SAP TM > Prozess
lektion: P078 Rechnungsprüfung und Self-Billing
nummer: P078
stufe: 3
quellen: SAP Learning S4TM3 U4 L3 "Verifying Carrier Invoices and Self-Billing"; SAP Learning S48600 U8 L3 "Settling Freight Charges" (Dispute Management)
datum: 2026-12-11
---

# Lernziel

Nach dieser Lektion kannst du die Prüfung der Carrier-Rechnung in MM beschreiben, Self-Billing (ERS) und seine Voraussetzungen erklären und sagen, wann eine Carrier Invoice mit Dispute Case gebucht werden kann.

# Rechnungsprüfung in MM

Grundlage sind PO und SES aus dem gebuchten FSD. Die Rechnung erfasst du mit `MIRO`. Suchen kannst du über die TM-Freight-Order, den Carrier, Bill of Lading, Air Waybill, Flug- oder Voyage-Nummer.

- Reiter **TM Reference** in `MIRO`, gesteuert durch den Benutzerparameter `TM_INVOICE_CLERK`: leer = TM Reference und PO Reference, X = nur TM Reference.
- Über die Details der Rechnungsposition springst du in die TM-Freight-Order.
- Ist die Rechnung geprüft, schreibt TM Rechnungs-ID und Ist-Beträge ins FSD; Lifecycle Status **Invoice Verified**. Ab dann ist die Rechnung nicht mehr stornierbar.
- Ein externes TM erfährt das per Enterprise Service Supplier Invoice Notification (InvoiceNotification_Out); bei TM als interner Komponente geht es online.

Die Zahlung bucht FI wie bei jeder anderen Rechnung.

# Self-Billing (ERS)

**Evaluated Receipt Settlement** = Abrechnung ohne Rechnung des Carriers: das System erzeugt und bucht die Rechnung selbst. Üblich bei langfristiger Partnerschaft mit einem Carrier, der viele Aufträge zuverlässig fährt; spart Verwaltungsaufwand.

:::important Voraussetzung am Carrier
Der Carrier muss für ERS freigeschaltet sein: `BP`, Rolle FLVN01 MM Vendor, Purchasing, Reiter Purchasing Data, Flag ERS. Das Flag kommt aus den MM-Einstellungen des BP und lässt sich nicht in TM setzen.
:::

Im selben Reiter (Additional Control Data) erlaubt **Auto GRSet. Ret.** die Gutschrift per ERS. Dann kann ein FSD mit Status Invoice Verified per **Reverse Document** storniert werden; es entsteht ein neues SES mit Retourenkennzeichen.

# Carrier Invoice und Dispute Case

Schickt der Carrier eine Rechnung per Enterprise Services, entsteht in TM eine **Carrier Invoice**. Weicht sie von den erwarteten Kosten ab, legt TM automatisch einen **Dispute Case** an; jede Einzelabweichung ist ein Dispute Item.

```diagram
Carrier sendet Rechnung : Enterprise Services
> TM legt an
Carrier Invoice
> Werte weichen ab
Dispute Case : Dispute Items
> genehmigen | ablehnen
FO-Kosten aktualisiert | Carrier Invoice Rejected, Dispute geschlossen
```

- **Genehmigen**: TM aktualisiert die FO mit Kosteninformationen (Rate, Menge) - nicht mit Logistikdaten wie Bruttogewicht, Volumen, Strecke.
- **Ablehnen**: Carrier Invoice wird Rejected, ein offener Dispute Case wird geschlossen; Grund als Notiz.

## Wann wird die Carrier Invoice nach MM gebucht?

Hintergrundfunktion **Posting of Carrier Invoices** legt in MM die Eingangsrechnung an, nur wenn:

1. kein Dispute Case besteht oder er Resolved ist
2. die Carrier Invoice nicht Rejected ist
3. alle zugehörigen FOs Completely Invoiced sind
4. alle zugehörigen FSDs Accruals Posted sind
5. Block Status Not Blocked ist
6. Consistency Status Consistent ist

Danach steht die Carrier Invoice auf **Accepted**.

# SAP Business Network for Logistics

Über das Cloud-Portal (eigene Lizenz) legt der Carrier die Rechnung direkt an; sie wird mit dem FO-Betrag abgeglichen. Toleranzen (Betrag oder Prozent) entscheiden, ab wann ein Dispute entsteht; Genehmiger werden per E-Mail informiert. Nach Einigung storniert eine Gutschrift die ganze Erstrechnung, der Carrier reicht eine neue ein.

:::quiz
Frage: Wo wird festgelegt, ob ein Carrier für Self-Billing (ERS) freigeschaltet ist?
- [ ] Im Settlement Profile in TM
- [x] Im Geschäftspartner (`BP`), Rolle FLVN01, Purchasing Data
- [ ] In der Freight Settlement Document Type
Erklärung: Das ERS-Flag kommt aus den MM-Einstellungen des BP und lässt sich nicht in TM setzen.
:::

:::quiz
Frage: Ein Dispute Case wird genehmigt. Was aktualisiert TM in der Freight Order?
- [x] Kosteninformation wie Rate und Menge
- [ ] Bruttogewicht und Gesamtstrecke
- [ ] Die Stages der Freight Order
:::

## Karte
Frage: Mit welchen Bezügen kann man in MM eine Carrier-Rechnung zu TM-Belegen prüfen? (6)
Antwort:
- Freight Order
- Carrier
- Bill of Lading
- Air Waybill
- Flugnummer
- Voyage-Nummer
Quelle: S4TM3 U4 L3

## Karte
Frage: Welchen Lifecycle Status bekommt das FSD, wenn MM die Rechnung erfolgreich geprüft hat?
Antwort: Invoice Verified
Erklärung: TM schreibt Rechnungs-ID und Ist-Beträge ins FSD; danach ist die Rechnung nicht mehr stornierbar.
Quelle: S4TM3 U4 L3

## Karte
Frage: Was bewirken die Werte leer und X im Benutzerparameter `TM_INVOICE_CLERK` in `MIRO`?
Antwort:
- leer: Reiter TM Reference und PO Reference
- X: nur Reiter TM Reference
Quelle: S4TM3 U4 L3

## Karte
Frage: Wie erfährt ein externes TM-System, dass in MM eine Rechnung erfasst wurde?
Antwort: Über den Enterprise Service Supplier Invoice Notification (InvoiceNotification_Out).
Erklärung: Ist TM eine interne Komponente, wird das FSD online aktualisiert.
Quelle: S4TM3 U4 L3

## Karte
Frage: Was ist Evaluated Receipt Settlement (ERS) in der Frachtabrechnung?
Antwort: Self-Billing: das System erzeugt und bucht die Rechnung selbst, ohne Rechnung des Carriers.
Erklärung: Üblich bei langfristiger Partnerschaft mit einem zuverlässigen Carrier; spart Verwaltungsaufwand.
Quelle: S4TM3 U4 L3

## Karte
Frage: Wo prüfst du, ob ein Carrier für ERS freigeschaltet ist?
Antwort: `BP`, Rolle FLVN01 MM Vendor, Purchasing, Reiter Purchasing Data, Flag ERS.
Erklärung: Das Flag lässt sich nicht in TM setzen.
Quelle: S4TM3 U4 L3

## Karte
Frage: Wofür ist das Flag "Auto GRSet. Ret." am Carrier?
Antwort: Automatische ERS für Retourenpositionen: erlaubt die Gutschrift per ERS, z. B. Reverse Document an einem FSD mit Status Invoice Verified.
Erklärung: Dabei entsteht ein neues SES mit Retourenkennzeichen.
Quelle: S4TM3 U4 L3

## Karte
Frage: Was legt TM an, wenn eine per Enterprise Services gesendete Carrier-Rechnung von den erwarteten Kosten abweicht?
Antwort: Einen Dispute Case, verknüpft mit der Carrier Invoice; jede Einzelabweichung ist ein Dispute Item.
Quelle: S48600 U8 L3

## Karte
Frage: Was aktualisiert TM, wenn ein Dispute Case genehmigt wird, und was nicht?
Antwort:
- ja: Kosteninformation der FO (Rate, Menge)
- nein: Logistikdaten (Bruttogewicht, Volumen, Gesamtstrecke)
Quelle: S48600 U8 L3

## Karte
Frage: Was passiert, wenn du eine Carrier Invoice mit offenem Dispute Case ablehnst?
Antwort: Der Dispute Case wird geschlossen, die Carrier Invoice bekommt den Status Rejected.
Erklärung: Den Grund kann man als Notiz hinterlegen.
Quelle: S48600 U8 L3

## Karte
Frage: Unter welchen 6 Bedingungen bucht "Posting of Carrier Invoices" eine Carrier Invoice nach MM?
Antwort:
1. kein Dispute Case oder Status Resolved
2. Carrier Invoice nicht Rejected
3. alle FOs Completely Invoiced
4. alle FSDs Accruals Posted
5. Block Status Not Blocked
6. Consistency Status Consistent
Quelle: S48600 U8 L3

## Karte
Frage: Welchen Lifecycle Status bekommt eine Carrier Invoice, wenn sie erfolgreich nach MM gebucht ist?
Antwort: Accepted
Quelle: S48600 U8 L3

## Karte
Frage: Wie entscheidet SAP Business Network for Logistics, ob eine Carrier-Rechnung einen Dispute auslöst?
Antwort: Über konfigurierte Toleranzen (Betrag oder Prozent); darüber entsteht ein Dispute und die Genehmiger werden per E-Mail informiert.
Quelle: S4TM3 U4 L3
