---
bereich: SAP TM > Prozess
lektion: P009 Geschäftspartner in TM
nummer: P009
stufe: 1
quellen: SAP Learning S48600 U2 L4 "Using Business Partner for Transportation Management"; SAP Learning S4TM2 U2 L1 "Business Partners"; U20 Mandant 510 (Tabellen TB003T, BUT000, BUT100)
---

# Lernziel

Nach dieser Lektion kannst du das Geschäftspartner-Konzept von S/4HANA erklären: Kategorien, Rollen und Partnerfunktionen, und welche Rollen in TM wichtig sind.

# Ein Stammsatz für Kunde und Lieferant

In S/4HANA werden Kunden und Lieferanten als **Geschäftspartner** (Business Partner, BP) gepflegt. In SAP ERP waren Debitor und Kreditor getrennte Stammsätze; jetzt pflegt man sie zentral an einer Stelle. Ein Geschäftspartner kann mehreren Buchungskreisen zugeordnet sein.

Gepflegt wird mit Transaktion `BP` oder mit der passenden Fiori-App.

# Kategorien

Jeder Geschäftspartner hat eine **Kategorie**:

| Kategorie | Beispiele |
|---|---|
| Person | ein Fahrer, ein Ansprechpartner |
| Organisation | eine Firma, eine Abteilung, ein Verein |
| Gruppe | eine Wohngemeinschaft, ein Ehepaar, ein Vorstand |

# Rollen

Die **allgemeinen Daten** (Name, Adresse) pflegt man einmal. Danach ordnet man **BP-Rollen** zu. Jede Rolle steht für einen Geschäftskontext und bringt eigene Felder mit. So entstehen keine doppelten Daten.

- Beim Anlegen bekommt jeder Partner automatisch die Rolle **Geschäftspartner allgemein** (`000000`).
- **Kunde**: Rollen `FLCU01` (Kunde, Felder auf Ebene Verkaufsorganisation) und `FLCU00` (Kunde Finanzbuchhaltung, Ebene Buchungskreis).
- **Lieferant**: Rollen `FLVN01` (Lieferant, Ebene Einkaufsorganisation) und `FLVN00` (Lieferant Finanzbuchhaltung, Ebene Buchungskreis).

```diagram
Geschäftspartner allgemein 000000 : Name, Adresse - einmal gepflegt
> plus Rollen
Kunde : FLCU01, FLCU00 | Lieferant : FLVN01, FLVN00 | Spediteur : CRM010 | Fahrer : TM0001
```

## Wichtige Rollen in TM

| Rolle | Text in U20 |
|---|---|
| `000000` | Geschäftspartner allgemein |
| `FLCU01` | Kunde |
| `FLCU00` | Kunde (Finanzbuchhaltung) |
| `FLVN01` | Lieferant |
| `FLVN00` | Lieferant (Finanzbuchhaltung) |
| `CRM010` | Spediteur (im Kurs: Carrier) |
| `TM0001` | Fahrer |
| `SLLCOF` | Zollstelle |
| `BUP004` | Organisationseinheit |

:::pitfall
Die Rolle `CRM010` heißt im englischen Kurs **Carrier**, in U20 auf Deutsch aber **Spediteur**. Gemeint ist der Frachtführer. Mehr dazu in P010.
:::

# Partnerfunktionen

Eine **Partnerfunktion** sagt, welche Aufgabe ein Partner **in einem Beleg** übernimmt. Beispiel: Ein Kunde bestellt (Auftraggeber), ein anderer bekommt die Ware (Warenempfänger). Ein Partner kann mehrere Funktionen haben - im einfachsten Fall ist derselbe Kunde Auftraggeber, Warenempfänger, Regulierer und Rechnungsempfänger.

Typische Partnerfunktionen im Transport: Empfänger, Rechnungsempfänger, Frachtführer, Versender, Auftraggeber, Fahrer, Regulierer, Spediteur.

:::important
**Rolle** = was ein Partner grundsätzlich ist (Stammdaten). **Partnerfunktion** = welche Aufgabe er in einem bestimmten Beleg hat.
:::

# Im System

In U20 (Mandant 510):

- `BP`: Partner `17386001` "US TM Carrier1" anzeigen. Er ist eine Organisation und hat die Rollen `CRM010`, `FLVN01` und `FLVN00`.
- `BP`: Partner `71` anzeigen - eine Person (Hans Meyer) mit der Rolle `TM0001` Fahrer.
- Im Feld **Anzeigen in BP-Rolle** zwischen den Rollen wechseln und vergleichen, welche Registerkarten erscheinen.

# Quiz

:::quiz
Frage: Welche Rolle bekommt jeder neue Geschäftspartner automatisch?
- [ ] `FLCU01` Kunde
- [x] `000000` Geschäftspartner allgemein
- [ ] `BUP004` Organisationseinheit
:::

:::quiz
Frage: Welche zwei Rollen ordnet man zu, um einen **Lieferanten** anzulegen?
- [ ] `FLCU01` und `FLCU00`
- [x] `FLVN01` und `FLVN00`
- [ ] `CRM010` und `TM0001`
:::

:::quiz
Frage: Was ist eine **Partnerfunktion**?
- [ ] eine BP-Rolle im Stammsatz
- [x] die Aufgabe, die ein Partner in einem Beleg übernimmt, z. B. Warenempfänger
- [ ] eine Kategorie wie Person oder Organisation
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Wir haben einen Kunden, der bei uns auch Leistungen einkauft und an den wir manchmal Ware liefern lassen. Brauchen wir dafür drei Stammsätze wie früher im ERP?"
:::

:::solution Musterantwort
1. **Nein, ein Geschäftspartner reicht.** In S/4HANA werden Kunde und Lieferant als ein BP gepflegt; die allgemeinen Daten stehen nur einmal im System.
2. **Rollen zuordnen:** für die Kundensicht `FLCU01` und `FLCU00`, für die Lieferantensicht `FLVN01` und `FLVN00`. Jede Rolle bringt ihre eigenen Felder (Verkaufsorganisation, Einkaufsorganisation, Buchungskreis).
3. **Partnerfunktionen im Beleg:** Ob er im Auftrag Auftraggeber, Warenempfänger oder Rechnungsempfänger ist, regelt die Partnerfunktion - derselbe Partner kann mehrere Funktionen haben.
4. **Pflege:** Transaktion `BP` oder die Fiori-App; der Partner kann mehreren Buchungskreisen zugeordnet werden.
:::

# Quellen

- [SAP Learning S48600 U2 L4: Using Business Partner for Transportation Management](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/using-business-partner-for-transportation-management_f49ecf0b-ff7b-474c-ba5b-8cc8ad969ce8)
- [SAP Learning S4TM2 U2 L1: Business Partners](https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/business-partners-1)
- U20 Mandant 510, gesehen am 03.12.2026: Rollentexte (`TB003T`), Partner `17386001` und `71` (`BUT000`, `BUT100`).

## Karte
Frage: Was hat sich bei Kunden- und Lieferantenstammdaten von SAP ERP zu S/4HANA geändert?
Antwort: Beide werden als **Geschäftspartner** zentral gepflegt; in SAP ERP waren Debitor und Kreditor getrennte Stammsätze.
Quelle: SAP Learning S4TM2 U2 L1

## Karte
Frage: Welche drei **Kategorien** von Geschäftspartnern gibt es?
Antwort: Person, Organisation, Gruppe.
Quelle: SAP Learning S48600 U2 L4

## Karte
Frage: Was ist eine **BP-Rolle**?
Antwort: Ein Geschäftskontext, in dem ein Partner auftreten kann. Jede Rolle bringt eigene Felder; die allgemeinen Daten werden nur einmal gepflegt.
Quelle: SAP Learning S4TM2 U2 L1

## Karte
Frage: Welche Rolle bekommt ein neuer Geschäftspartner automatisch?
Antwort: `000000` Geschäftspartner allgemein.
Quelle: SAP Learning S4TM2 U2 L1

## Karte
Frage: Welche Rollen braucht man für einen **Kunden**, und auf welcher Ebene pflegen sie Daten?
Antwort:
- `FLCU01` Kunde: Ebene Verkaufsorganisation
- `FLCU00` Kunde (Finanzbuchhaltung): Ebene Buchungskreis
Quelle: SAP Learning S48600 U2 L4

## Karte
Frage: Welche Rollen braucht man für einen **Lieferanten**, und auf welcher Ebene pflegen sie Daten?
Antwort:
- `FLVN01` Lieferant: Ebene Einkaufsorganisation
- `FLVN00` Lieferant (Finanzbuchhaltung): Ebene Buchungskreis
Quelle: SAP Learning S48600 U2 L4

## Karte
Frage: Was ist der Unterschied zwischen **BP-Rolle** und **Partnerfunktion**?
Antwort:
- BP-Rolle: was der Partner grundsätzlich ist (im Stammsatz)
- Partnerfunktion: welche Aufgabe er in einem bestimmten Beleg hat (z. B. Warenempfänger)
Quelle: SAP Learning S4TM2 U2 L1

## Karte
Frage: Kann ein Geschäftspartner in einem Beleg mehrere Partnerfunktionen haben?
Antwort: Ja. Derselbe Kunde kann z. B. Auftraggeber, Warenempfänger, Regulierer und Rechnungsempfänger sein.
Quelle: SAP Learning S4TM2 U2 L1

## Karte
Frage: Wie heißen die Rollen `CRM010` und `TM0001` in U20?
Antwort:
- `CRM010`: Spediteur (im englischen Kurs: Carrier)
- `TM0001`: Fahrer
Quelle: U20 Mandant 510, Tabelle `TB003T`

## Karte
Frage: Mit welcher Transaktion pflegt man Geschäftspartner?
Antwort: `BP` (Geschäftspartner bearbeiten) - oder mit der passenden Fiori-App.
Quelle: SAP Learning S4TM2 U2 L1
