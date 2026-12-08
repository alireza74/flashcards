---
bereich: SAP TM > Prozess
lektion: P004 Belegkette vom Auftrag bis zur Frachtabrechnung
nummer: P004
stufe: 1
quellen: SAP-Hilfe "Integration with Transportation Management" (Delivery Management, S/4HANA 2025 FPS02); SAP-Hilfe "Freight Settlement Document" (S/4HANA 2025 FPS02); SAP Learning S4TM2 U1 L1; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du die Belegkette in TM vom Kundenauftrag bis zur Frachtrechnung aufzählen, die zwei Integrationsarten (lieferbasiert, auftragsbasiert) unterscheiden und erklären, was das Freight Settlement Document in MM auslöst.

# Die Kette im Überblick

```diagram
Kundenauftrag | Bestellung : SD oder MM
> lieferbasiert über die Lieferung, auftragsbasiert direkt
Freight Unit : Frachteinheit
> Planung
Freight Order : Frachtauftrag
> Kostenberechnung aus der Frachtvereinbarung
Freight Settlement Document : Frachtabrechnungsbeleg
> Buchen nach MM
Bestellung | Leistungserfassungsblatt : Rückstellung gebucht
> Rechnung des Frachtführers
Rechnungsprüfung in MM
```

# Zwei Arten der Integration

Wie Aufträge und Lieferungen nach TM kommen, kann man auf zwei Arten einrichten. Die Wahl bestimmt, **wann und wie Lieferungen entstehen**.

**Lieferbasiert** - die Lieferabwicklung steuert:

1. Kundenauftrag oder Bestellung anlegen.
2. Lieferung wie gewohnt anlegen.
3. Das System schickt die Lieferung an TM.
4. TM erzeugt Freight Units und plant.
5. TM führt aus und meldet Status an die Lieferabwicklung zurück.

**Auftragsbasiert** - die TM-Planung steuert:

1. Kundenauftrag oder Bestellung anlegen.
2. Das System schickt den Auftrag an TM.
3. TM erzeugt Freight Units und plant.
4. TM erzeugt die Lieferungen nach dem Planungsergebnis - Liefertermine und Gruppierung richten sich nach Ressourcen und Transportdauern.
5. Die Lieferinformationen gehen für die Ausführung an TM zurück.
6. TM gleicht die auftragsbasierte Planung mit den tatsächlichen Lieferungen ab.

In beiden Fällen kann man die Lieferungen danach in der Lieferabwicklung oder in TM ändern.

:::exam Lizenz
- Lieferbasierte Integration geht mit **Basic Shipping** oder **Advanced TM**.
- Auftragsbasierte Integration braucht eine Lizenz für **Advanced TM**.
:::

# Embedded oder Side-by-Side

| | Embedded | Side-by-Side |
|---|---|---|
| Wo läuft TM? | im selben S/4HANA-System | in einem eigenen System |
| Wie kommen Aufträge/Lieferungen hin? | direkt, ohne Replikation | per Webservice-Nachricht, Daten werden repliziert |
| Woraus entstehen Freight Units? | direkt aus Auftrag bzw. Lieferung | aus **OTR** bzw. **DTR** im TM-System |

:::pitfall OTR und DTR
Im **embedded** TM gibt es keine OTR und DTR: Aufträge und Lieferungen erzeugen die Freight Units direkt (laut SAP-Hilfe zu S/4HANA 2025 FPS02). OTR/DTR gehören zum Side-by-Side-Betrieb. Viele ältere Unterlagen zeigen OTR/DTR auch im embedded Ablauf.
:::

Ein Logistikdienstleister (LSP) arbeitet anders: Bei ihm sind **Forwarding Order** und **Forwarding Quotation** die Quelle für den Transportbedarf (kommt in P087).

# Das Freight Settlement Document

Die Frachtkosten berechnet TM an der Freight Order, der Service Order oder dem Freight Booking. Für die Folgeprozesse in Finanzen nutzt TM die Integration mit **MM**. Das Bindeglied ist das **Freight Settlement Document** (deutsch: Frachtabrechnungsbeleg):

- Beim **Buchen** entstehen in MM eine **Bestellung für Dienstleistungen** und ein **Leistungserfassungsblatt** (SES) mit den Werten aus den TM-Kostenzeilen.
- Das SES wird gleich mit bestätigt. Das erzeugt die Finanzbuchungen für die Frachtkosten (Rückstellung).
- Kommt die **Rechnung** des Frachtführers, prüft die Logistik-Rechnungsprüfung in MM sie gegen diese Daten. Beim Gutschriftsverfahren (Evaluated Receipt Settlement) beruht auch die automatisch erzeugte Rechnung darauf.
- **Einzel**-FSD: für genau eine Freight Order, Service Order oder ein Freight Booking. **Sammel**-FSD: für mehrere Freight Orders oder Freight Bookings.

Wichtige Lebenszyklus-Status:

| Status | Bedeutung |
|---|---|
| In Process | noch nicht bereit zum Buchen |
| Ready for Accruals | bereit, Rückstellungen in MM zu buchen |
| Posted | gebucht; Bestellung und SES in MM angelegt |
| Invoice Verified | mindestens eine Rechnung in MM gegen das FSD gebucht |

Ist das Buchen fehlgeschlagen, zeigt der **Bestätigungsstatus** die Art (z. B. "Purchase Order Creation Failed", "SES Creation Failed"), und die Registerkarte **Application Log** im FSD nennt die Fehlermeldungen.

# Im System

In U20 (Mandant 510) gibt es Freight Orders (Nummern ab `6100…`, Art `1000`) und Freight Settlement Documents (Nummern ab `81000…`).

- `/SCMTMS/WD12C` "Frachtauftrag anzeigen": eine Freight Order öffnen und ansehen.
- `/SCMTMS/WD22C` "Frachtabrechnungsbeleg anzeigen": ein FSD öffnen, die Registerkarten General Data, Business Partner, Charges, Orders, Document Flow und Application Log ansehen.
- Im Belegfluss des FSD: die MM-Belege Bestellung, SES und Rechnung.

# Quiz

:::quiz
Frage: Welche Integrationsart braucht eine Lizenz für **Advanced TM**?
- [ ] die lieferbasierte
- [x] die auftragsbasierte
- [ ] beide
:::

:::quiz
Frage: Was entsteht in MM, wenn ein Freight Settlement Document **gebucht** wird?
- [ ] eine Kundenfaktura
- [x] eine Bestellung für Dienstleistungen und ein Leistungserfassungsblatt
- [ ] ein Wareneingang
:::

:::quiz
Frage: Gibt es im **embedded** TM laut SAP-Hilfe 2025 OTR und DTR?
- [ ] ja, immer
- [x] nein, Aufträge und Lieferungen erzeugen die Freight Units direkt
- [ ] nur bei Bestellungen
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Unser Versand möchte weiter selbst bestimmen, wann Lieferungen angelegt werden. Der Disponent sagt aber, TM könne die Lieferungen besser selbst erzeugen. Was ist der Unterschied, und was bedeutet das für uns?"
:::

:::solution Musterantwort
1. **Lieferbasiert:** Der Versand legt Lieferungen wie bisher an, TM plant danach für diese Lieferungen. Geht mit Basic Shipping.
2. **Auftragsbasiert:** TM plant schon ab dem Auftrag und erzeugt die Lieferungen nach dem Planungsergebnis - mit Lieferterminen und Gruppierung nach Ressourcen und Transportdauern. Braucht Advanced TM.
3. **In beiden Fällen** lassen sich die Lieferungen danach in der Lieferabwicklung oder in TM ändern.
4. **Empfehlung:** Wenn der Versand die Lieferungen steuern soll und kein Advanced TM lizenziert ist: lieferbasiert. Wenn Transporte früh und gebündelt geplant werden sollen: auftragsbasiert, mit Lizenz.
:::

# Quellen

- [SAP-Hilfe: Integration with Transportation Management (Delivery Management, S/4HANA 2025 FPS02)](https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/c7894a248ca14f74aca67f97528e5ad7/8cf5c567e00b4266a55bf982405b4223.html)
- [SAP-Hilfe: Freight Settlement Document (S/4HANA 2025 FPS02)](https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/e3dc5400c1cc41d1bc0ae0e7fd9aa5a2/2f90ba3c7a8540e59f5ca0959d82e994.html)
- [SAP Learning S4TM2 U1 L1: End-to-End Transportation Process](https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/end-to-end-transportation-process)
- U20 Mandant 510, gesehen am 03.12.2026: Tabellen `/SCMTMS/D_TORROT`, `/SCMTMS/D_SF_ROT`; Transaktionen `/SCMTMS/WD12C`, `/SCMTMS/WD22C`.

## Karte
Frage: Welche 2 Arten gibt es, Aufträge und Lieferungen mit TM zu integrieren?
Antwort:
- lieferbasiert (delivery-based)
- auftragsbasiert (order-based)
Erklärung: Die Wahl bestimmt, wann und wie Lieferungen entstehen.
Quelle: SAP-Hilfe "Integration with Transportation Management" (S/4HANA 2025 FPS02)

## Karte
Frage: In welcher Reihenfolge entstehen die Belege bei der **lieferbasierten** Integration?
Antwort:
1. Kundenauftrag oder Bestellung
2. Lieferung (normale Lieferabwicklung)
3. Lieferung geht an TM
4. TM erzeugt Freight Units und plant
5. TM führt aus und meldet Status zurück
Quelle: SAP-Hilfe "Integration with Transportation Management" (S/4HANA 2025 FPS02)

## Karte
Frage: Was ist bei der **auftragsbasierten** Integration anders als bei der lieferbasierten?
Antwort: TM plant schon ab dem Auftrag und **erzeugt die Lieferungen** nach dem Planungsergebnis.
Erklärung: Liefertermine und Gruppierung richten sich nach Ressourcen und Transportdauern. Danach gleicht TM die Planung mit den tatsächlichen Lieferungen ab.
Quelle: SAP-Hilfe "Integration with Transportation Management" (S/4HANA 2025 FPS02)

## Karte
Frage: Welche Integrationsart geht mit **Basic Shipping**, welche braucht **Advanced TM**?
Antwort:
- lieferbasiert: Basic Shipping oder Advanced TM
- auftragsbasiert: nur mit Advanced-TM-Lizenz
Quelle: SAP-Hilfe "Integration with Transportation Management" (S/4HANA 2025 FPS02)

## Karte
Frage: Was ist der Unterschied zwischen **embedded** und **Side-by-Side** TM bei der Integration?
Antwort:
- embedded: TM im selben System, direkte Integration, keine Replikation
- Side-by-Side: TM in eigenem System, Aufträge/Lieferungen per Webservice-Nachricht, Daten werden repliziert
Quelle: SAP-Hilfe "Integration with Transportation Management" (S/4HANA 2025 FPS02)

## Karte
Frage: Entstehen im **embedded** TM aus Aufträgen und Lieferungen OTR oder DTR?
Antwort: Nein. Aufträge und Lieferungen erzeugen die Freight Units direkt, ohne TRQ, OTR oder DTR.
Erklärung: OTR/DTR gehören zum Side-by-Side-Betrieb. Stand SAP-Hilfe S/4HANA 2025 FPS02.
Quelle: SAP-Hilfe "Integration with Transportation Management" (S/4HANA 2025 FPS02)

## Karte
Frage: Was ist bei einem **Logistikdienstleister** (LSP) die Quelle für den Transportbedarf?
Antwort: Die **Forwarding Order** (Speditionsauftrag) und die **Forwarding Quotation** (Speditionsangebot).
Quelle: SAP Learning S4TM2 U1 L1

## Karte
Frage: Was ist ein **Freight Settlement Document** (FSD)?
Antwort: Der Beleg, mit dem TM die Frachtkosten-Rückstellungen bucht und der die Grundlage der Rechnungsprüfung in MM ist.
Erklärung: Für Freight Orders, Freight Bookings und Service Orders. Deutsch im System: Frachtabrechnungsbeleg.
Quelle: SAP-Hilfe "Freight Settlement Document" (S/4HANA 2025 FPS02)

## Karte
Frage: Welche 2 MM-Belege entstehen, wenn ein Freight Settlement Document gebucht wird?
Antwort:
- Bestellung für Dienstleistungen (PO)
- Leistungserfassungsblatt (Service Entry Sheet, SES)
Erklärung: Die Werte kommen aus den TM-Kostenzeilen. Das SES wird gleich bestätigt - das erzeugt die Finanzbuchungen für die Frachtkosten.
Quelle: SAP-Hilfe "Freight Settlement Document" (S/4HANA 2025 FPS02)

## Karte
Frage: Wogegen prüft die Logistik-Rechnungsprüfung in MM die Rechnung eines Frachtführers?
Antwort: Gegen die Daten, die aus dem Freight Settlement Document nach MM übertragen wurden.
Erklärung: Beim Gutschriftsverfahren (Evaluated Receipt Settlement) beruht auch die automatisch erzeugte Rechnung darauf.
Quelle: SAP-Hilfe "Freight Settlement Document" (S/4HANA 2025 FPS02)

## Karte
Frage: Was ist der Unterschied zwischen einem **Einzel**- und einem **Sammel**-Freight-Settlement-Document?
Antwort:
- Einzel: für genau eine Freight Order, Service Order oder ein Freight Booking
- Sammel: für mehrere Freight Orders oder Freight Bookings
Quelle: SAP-Hilfe "Freight Settlement Document" (S/4HANA 2025 FPS02)

## Karte
Frage: Was bedeuten die FSD-Lebenszyklus-Status **Posted** und **Invoice Verified**?
Antwort:
- Posted: gebucht, Bestellung und SES in MM angelegt
- Invoice Verified: mindestens eine Rechnung gegen das FSD in MM gebucht
Quelle: SAP-Hilfe "Freight Settlement Document" (S/4HANA 2025 FPS02)

## Karte
Frage: Wo sieht man, warum das Buchen eines Freight Settlement Documents nach MM fehlgeschlagen ist?
Antwort: Auf der Registerkarte **Application Log** im Freight Settlement Document.
Erklärung: Der Bestätigungsstatus zeigt die Art, z. B. "Purchase Order Creation Failed" oder "SES Creation Failed".
Quelle: SAP-Hilfe "Freight Settlement Document" (S/4HANA 2025 FPS02)

## Karte
Frage: Mit welchen Transaktionen zeigt man eine Freight Order und ein Freight Settlement Document an?
Antwort:
- `/SCMTMS/WD12C` Frachtauftrag anzeigen
- `/SCMTMS/WD22C` Frachtabrechnungsbeleg anzeigen
Quelle: U20 Mandant 510, Tabelle `TSTCT`
