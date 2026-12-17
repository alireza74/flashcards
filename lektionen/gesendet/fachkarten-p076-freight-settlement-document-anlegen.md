---
bereich: SAP TM > Prozess
lektion: P076 Freight Settlement Document anlegen
nummer: P076
stufe: 3
quellen: SAP Learning S48600 U8 L3 "Settling Freight Charges"; SAP Learning S4TM3 U4 L1 "Creating Freight Settlement Documents"
datum: 2026-12-11
---

# Lernziel

Nach dieser Lektion kannst du erklären, was ein Freight Settlement Document (FSD) ist, was es enthält und auf welchen Wegen es angelegt wird.

# Was ist ein FSD?

Das **Freight Settlement Document (FSD)** übernimmt die in TM berechneten Transportkosten und wird nach **MM** gebucht. In MM entstehen dabei eine **Bestellung (PO)** und ein **Leistungserfassungsblatt (SES)**. Gegen diese Belege prüft MM später die Rechnung des Carriers (`MIRO`, Logistik-Rechnungsprüfung). Beim **Self-Billing (ERS)** erzeugt das System die Rechnung selbst aus den FSD-Daten.

Die Kosten berechnet TM an der Freight Order, Service Order oder Freight Booking. Die eigentliche Rechnungsprüfung findet in MM statt.

:::important PO und SES nur technisch
PO und SES dienen nur technisch dazu, die Rückstellungen zu buchen. Das SES ist die Liste der Leistungen eines Lieferanten zu einer PO, mit Beschreibung, Mengen und Werten.
:::

## Zwei Teile der Abrechnung

1. Kosten an die Finanzbuchhaltung übergeben: **Rückstellungen** buchen und einem CO-Objekt zuordnen. Voraussetzung: Leistungen erfasst und abgenommen (SES).
2. Abrechnung mit dem Carrier: **Verbindlichkeit** buchen, Rückstellungen auflösen. Voraussetzung: Rechnung (manuelle Rechnungsprüfung) oder Gutschrift (Gutschriftsverfahren).

```diagram
Freight Order / Freight Booking : Kosten berechnet
> Abrechnung anstoßen
Freight Settlement Document : Kosten kopiert oder neu berechnet
> buchen
MM: PO + SES | FI: Rückstellung
> Rechnung des Carriers oder ERS
Rechnungsprüfung MIRO
```

# Inhalt eines FSD

| Bereich | Inhalt |
|---|---|
| Allgemeine Daten | Belegart, Einkaufsorganisation, Zahlungsbedingungen, Belegwährung |
| Geschäftspartner | Rechnungssteller, Zahlungsempfänger, weitere; manuell oder automatisch ermittelt |
| Orders | die abgerechneten Belege oder Belegpositionen |
| Charges | je FSD-Position der Reiter Charges mit den abrechnungsrelevanten Kosten |

Die Kosten werden meist aus der FO/FB kopiert. Alternativ stößt das FSD eine neue Kostenberechnung auf Basis des Freight Agreements an. Kosten im FSD lassen sich manuell ändern.

# Wege zum FSD

- **Einzel-FSD** für eine FO, Service Order oder FB; **Sammel-FSD** für mehrere FOs/FBs - aus dem Arbeitsvorrat, der Belegübersicht oder der Freight Settlement Overview.
- **Direkt aus den Apps** für Freight Order und Freight Booking.
- **Teil-FSD** für bereits abgerechnete Belege.
- **Massenanlage im Batch**: `/SCMTMS/SFIR_CREATE_BATCH` (Anlegen), `/SCMTMS/SFIR_TRANSFER_BATCH` (Buchen nach MM).

Gebucht wird per Background RFC, im Side-by-Side-Fall über die Exchange Infrastructure.

:::pitfall Kosten nachträglich ändern
Zu einer abgerechneten FO kann man Kosten hinzufügen (Teil-FSD, Status wechselt von Completely Invoiced auf Partially Invoiced). Entfernen geht nicht - dafür braucht es eine Gutschrift (credit memo) auf Basis des FSD.
:::

# Woher kommen FSD-Art und Profil?

- Die **Belegart der FO/FB** bestimmt die **FSD-Art**.
- Die **Einkaufsorganisation** in der FO/FB bestimmt das **Settlement Profile**.

:::quiz
Frage: Welche Belege entstehen in MM, wenn ein FSD gebucht wird?
- [ ] Kundenauftrag und Faktura
- [x] Bestellung (PO) und Leistungserfassungsblatt (SES)
- [ ] Wareneingang und Materialbeleg
Erklärung: PO und SES dienen technisch zum Buchen der Rückstellungen und sind Grundlage der Rechnungsprüfung.
:::

:::quiz
Frage: Bei einer abgerechneten Freight Order muss eine Kostenposition entfallen. Was tust du?
- [ ] Teil-FSD anlegen
- [ ] Kosten im gebuchten FSD löschen
- [x] Gutschrift (credit memo) auf Basis des FSD
Erklärung: Kosten hinzufügen geht, entfernen nicht.
:::

## Karte
Frage: Was ist ein Freight Settlement Document (FSD)?
Antwort: Ein Beleg, der die Transportkosten aus TM übernimmt und nach MM gebucht wird; dort entstehen PO und SES, gegen die die Carrier-Rechnung geprüft wird.
Quelle: S48600 U8 L3, S4TM3 U4 L1

## Karte
Frage: Welche 2 Belege entstehen in MM beim Buchen eines FSD?
Antwort:
- Bestellung (PO)
- Leistungserfassungsblatt (SES)
Erklärung: Beide dienen nur technisch zum Buchen der Rückstellungen.
Quelle: S48600 U8 L3

## Karte
Frage: Mit welcher Transaktion prüft MM die Rechnung des Carriers gegen die FSD-Daten?
Antwort: `MIRO` (Logistik-Rechnungsprüfung)
Erklärung: Bei ERS (Self-Billing) entsteht die Rechnung automatisch aus den FSD-Daten.
Quelle: S4TM3 U4 L1

## Karte
Frage: Aus welchen 2 Teilen besteht die Frachtabrechnung in TM?
Antwort:
1. Kosten an FI übergeben: Rückstellungen buchen, CO-Objekt zuordnen
2. Abrechnung mit dem Carrier: Verbindlichkeit buchen, Rückstellungen auflösen
Erklärung: Für 1 müssen Leistungen erfasst und abgenommen sein (SES), für 2 braucht es eine Rechnung oder eine Gutschrift.
Quelle: S48600 U8 L3, S4TM3 U4 L1

## Karte
Frage: Welche 4 Bereiche enthält ein FSD?
Antwort:
- Allgemeine Daten (Belegart, Einkaufsorganisation, Zahlungsbedingungen, Währung)
- Geschäftspartner (Rechnungssteller, Zahlungsempfänger)
- Orders (abgerechnete Belege/Positionen)
- Charges (je Position die abrechnungsrelevanten Kosten)
Quelle: S48600 U8 L3, S4TM3 U4 L1

## Karte
Frage: Woher kommen die Kosten in einem FSD?
Antwort: Meist aus der Freight Order oder Freight Booking kopiert; alternativ neue Kostenberechnung auf Basis des Freight Agreements.
Erklärung: Im FSD lassen sich Kosten manuell ändern.
Quelle: S48600 U8 L3

## Karte
Frage: Worin unterscheiden sich Einzel-FSD und Sammel-FSD?
Antwort:
- Einzel-FSD: für genau eine FO, Service Order oder FB
- Sammel-FSD: für mehrere FOs oder FBs
Quelle: S48600 U8 L3, S4TM3 U4 L1

## Karte
Frage: Welche 4 Wege gibt es, ein FSD anzulegen?
Antwort:
- aus Arbeitsvorrat, Belegübersicht oder Freight Settlement Overview
- direkt aus den Apps Freight Order / Freight Booking
- Teil-FSD für bereits abgerechnete Belege
- Massenanlage im Batch-Report
Quelle: S4TM3 U4 L1

## Karte
Frage: Welcher Report legt FSDs im Hintergrund an?
Antwort: `/SCMTMS/SFIR_CREATE_BATCH`
Quelle: S4TM3 U4 L1

## Karte
Frage: Wofür ist der Report `/SCMTMS/SFIR_TRANSFER_BATCH`?
Antwort: FSDs nach MM buchen.
Quelle: S4TM3 U4 L1

## Karte
Frage: Was passiert mit dem Fakturierungsstatus einer Freight Order, wenn ein Teil-FSD angelegt wird?
Antwort: Er wechselt von Completely Invoiced auf Partially Invoiced, bevor das zusätzliche FSD entsteht.
Quelle: S4TM3 U4 L1

## Karte
Frage: Warum braucht man eine Gutschrift, wenn eine Kostenposition einer abgerechneten Freight Order wegfällt?
Antwort: Weil man zu einer abgerechneten FO Kosten nur hinzufügen, aber nicht entfernen kann.
Quelle: S48600 U8 L3, S4TM3 U4 L1

## Karte
Frage: Was bestimmt beim Anlegen eines FSD die FSD-Art und was das Settlement Profile?
Antwort:
- FSD-Art: Belegart der Freight Order / Freight Booking
- Settlement Profile: Einkaufsorganisation in der FO/FB
Quelle: S48600 U8 L3

## Karte
Frage: In welcher Tabelle liegen die Freight-Settlement-Document-Arten?
Antwort: `/SCMTMS/C_SFIR_T`
Erklärung: SFIR = Supplier Freight Invoice Request, der technische Name des FSD.
Quelle: U20 Mandant 510 gesehen
