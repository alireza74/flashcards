---
bereich: SAP TM > Prozess
lektion: P010 Frachtführer, Fahrer und Partnerfindung
nummer: P010
stufe: 1
quellen: SAP Learning S4TM2 U2 L1 "Business Partners"; SAP Learning S48600 U2 L4 "Using Business Partner for Transportation Management"; U20 Mandant 510 (Tabellen TB003, TB003T, BUT000, BUT100)
---

# Lernziel

Nach dieser Lektion kannst du erklären, wie ein Frachtführer und ein Fahrer als Geschäftspartner angelegt werden und wie TM Partner in Belegen automatisch findet.

# Der Frachtführer: Rolle `CRM010`

Der Frachtführer (Carrier) ist der Partner, der den Transport ausführt und von dem man Frachtleistungen einkauft. Er ist ein Geschäftspartner mit der Rolle **`CRM010`** (in U20 auf Deutsch: "Spediteur").

- `CRM010` enthält die Daten der Lieferantenrolle `FLVN01` und pflegt Daten auf Ebene der **Einkaufsorganisation**.
- Dazu kommen TM-eigene Angaben, unter anderem:
  - **SCAC-Code** (Standard Carrier Alpha Code)
  - **Airline-Codes** und **IATA Agent Code**
  - **Regulated Agent Code** und **CASS Account**
  - **Service Level Codes** und **Carrier Service Codes**

```diagram
Geschäftspartner : Organisation
> Rollen
Lieferant : FLVN01, FLVN00 | Spediteur : CRM010 mit SCAC, Airline-Codes, Service Levels
> wird verwendet in
Frachtauftrag | Frachtbuchung | Frachtabrechnung
```

## Beispiel in U20

Partner `17386001` "US TM Carrier1" ist eine Organisation mit den Rollen `CRM010`, `FLVN01` und `FLVN00`. Er ist also Frachtführer und zugleich Lieferant mit Daten auf Ebene Einkaufsorganisation und Buchungskreis.

# Der Fahrer: Rolle `TM0001`

Fahrer führen Fahrzeuge. Sie sind Geschäftspartner mit der Rolle **`TM0001`** (Fahrer). Pflegbar sind zum Beispiel:

- Heimatlokation
- Qualifikationen
- Schichtfolgen
- Gültigkeitszeitraum
- Abwesenheiten

In U20 ist Partner `71` (Hans Meyer) eine **Person** mit der Rolle `TM0001`.

# Partnerfindung

TM kann Partner in Belegen **automatisch ermitteln**. Das spart Eingaben und vermeidet Fehler. Dafür legt man im Customizing ein **Partnerfindungsprofil** an:

Transportation Management > Stammdaten > Geschäftspartner > Partnerfindungsprofile definieren (englisch: Master Data > Business Partners > Define Partner Determination Profiles)

Das Profil legt fest:

1. **welche Partnerfunktionen** im Beleg zur Verfügung stehen,
2. **was der Benutzer darf** - ändern, löschen, hinzufügen, oder ob eine Funktion gesperrt ist,
3. **wie der Partner gefunden wird**.

| Quelltyp | Wie TM den Partner findet | Beispiel aus dem Kurs |
|---|---|---|
| Partnerfunktion | kopiert den Partner aus einer anderen Funktion im Beleg | Rechnungssteller = Auftraggeber |
| BP-Beziehung | liest die Registerkarte Partnerfunktionen im Stammsatz des Quellpartners | Kunde APP_1 hat APP_INV als Rechnungssteller |
| Geschäftspartner | fester Partner aus dem Customizing | Rechnungssteller ist immer CSI_CARR1 |
| Beziehungskategorie | nutzt eine Beziehung aus Transaktion `BP` | - |

:::important
Beim Quelltyp "Geschäftspartner" darf man einen Partner eintragen, den es im Customizing-System gar nicht gibt. So kann man die Einstellung ins Produktivsystem transportieren, wo der Partner existiert.
:::

Das Profil wird der **Belegart** zugeordnet, zum Beispiel bei Speditionsaufträgen und -angeboten, Frachtaufträgen, Frachtbuchungen, Fracht- und Speditionsabrechnungen sowie Fracht-, Speditions- und internen Vereinbarungen.

# Im System

In U20 (Mandant 510):

- `BP`: Partner `17386001` öffnen, **Anzeigen in BP-Rolle** auf Spediteur (`CRM010`) stellen und die TM-Registerkarten ansehen (SCAC, Airline-Codes).
- `BP`: Partner `71` in der Rolle Fahrer (`TM0001`) öffnen - Qualifikationen und Abwesenheiten.
- `SPRO`: IMG-Aktivität "Partnerfindungsprofile definieren" (`/SCMTMS/VC_PR_SCH`). Daneben gibt es "Partnerfindungsprofile anhand von Incoterms zuordnen" (`/SCMTMS/C_INC_PR`).

# Quiz

:::quiz
Frage: Mit welcher BP-Rolle legt man einen **Frachtführer** an?
- [ ] `FLCU01`
- [x] `CRM010`
- [ ] `TM0001`
:::

:::quiz
Frage: Welche Angabe gehört zur Rolle `CRM010` und **nicht** zur normalen Lieferantenrolle?
- [ ] Bankverbindung
- [x] SCAC-Code
- [ ] Adresse
:::

:::quiz
Frage: Was legt ein **Partnerfindungsprofil** nicht fest?
- [ ] welche Partnerfunktionen im Beleg verfügbar sind
- [ ] ob der Benutzer eine Partnerfunktion ändern darf
- [x] welche BP-Rollen ein Partner im Stammsatz hat
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Bei jedem Frachtauftrag tippen unsere Disponenten den Rechnungssteller von Hand ein, obwohl es fast immer der Frachtführer selbst ist. Und in der Lkw-Planung sollen die Fahrer mit ihren Qualifikationen sichtbar sein. Was schlagen Sie vor?"
:::

:::solution Musterantwort
1. **Partnerfindungsprofil** im Customizing anlegen (TM > Stammdaten > Geschäftspartner > Partnerfindungsprofile definieren) und der Frachtauftragsart zuordnen.
2. Für die Partnerfunktion Rechnungssteller den **Quelltyp Partnerfunktion** wählen, Quelle = Frachtführer. Dann übernimmt TM den Frachtführer automatisch. Wenn ein Frachtführer abweichend abrechnet, geht es auch über die **BP-Beziehung** im Stammsatz.
3. Im Profil festlegen, ob die Disponenten das Ergebnis noch ändern dürfen.
4. **Fahrer** als Geschäftspartner (Person) mit Rolle `TM0001` anlegen und dort Qualifikationen, Schichtfolgen, Heimatlokation und Abwesenheiten pflegen.
5. Voraussetzung: Der Frachtführer ist als BP mit Rolle `CRM010` (plus Lieferantenrollen) angelegt.
:::

# Quellen

- [SAP Learning S4TM2 U2 L1: Business Partners](https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/business-partners-1)
- [SAP Learning S48600 U2 L4: Using Business Partner for Transportation Management](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/using-business-partner-for-transportation-management_f49ecf0b-ff7b-474c-ba5b-8cc8ad969ce8)
- U20 Mandant 510, gesehen am 03.12.2026: Rollen `CRM010`, `TM0001` (`TB003`, `TB003T`); Partner `17386001` und `71` (`BUT000`, `BUT100`); IMG-Aktivitäten `/SCMTMS/VC_PR_SCH` und `/SCMTMS/C_INC_PR` (`CUS_IMGACT`).

## Karte
Frage: Mit welcher BP-Rolle wird ein **Frachtführer** (Carrier) angelegt, und wie heißt sie in U20?
Antwort: `CRM010` - in U20 auf Deutsch "Spediteur".
Quelle: SAP Learning S48600 U2 L4; U20 Mandant 510, Tabelle `TB003T`

## Karte
Frage: Was enthält die Rolle `CRM010` zusätzlich zur Lieferantenrolle `FLVN01`?
Antwort: TM-eigene Angaben, z. B. SCAC-Code, Airline-Codes, IATA Agent Code, Regulated Agent Code, CASS Account, Service Level Codes, Carrier Service Codes.
Quelle: SAP Learning S48600 U2 L4

## Karte
Frage: Auf welcher Organisationsebene pflegt die Rolle `CRM010` ihre Daten?
Antwort: Auf Ebene der **Einkaufsorganisation** (wie die Lieferantenrolle `FLVN01`).
Quelle: SAP Learning S48600 U2 L4

## Karte
Frage: Welche Rolle hat ein **Fahrer**, und was kann man dort pflegen?
Antwort: Rolle `TM0001`. Pflegbar: Heimatlokation, Qualifikationen, Schichtfolgen, Gültigkeitszeitraum, Abwesenheiten.
Quelle: SAP Learning S4TM2 U2 L1

## Karte
Frage: Was legt ein **Partnerfindungsprofil** fest?
Antwort:
- welche Partnerfunktionen im Beleg verfügbar sind
- was der Benutzer darf (ändern, löschen, hinzufügen, gesperrt)
- wie TM den Partner zur Partnerfunktion findet
Quelle: SAP Learning S4TM2 U2 L1

## Karte
Frage: Wo definiert man Partnerfindungsprofile im Customizing?
Antwort: Transportation Management > Stammdaten > Geschäftspartner > Partnerfindungsprofile definieren.
Quelle: SAP Learning S4TM2 U2 L1

## Karte
Frage: Welche vier Quellen kann TM nutzen, um einen Partner zu einer Partnerfunktion zu finden?
Antwort:
- eine andere Partnerfunktion im Beleg
- die Partnerfunktionen im Stammsatz eines Quellpartners (BP-Beziehung)
- einen fest eingetragenen Geschäftspartner
- eine Beziehungskategorie aus Transaktion `BP`
Quelle: SAP Learning S4TM2 U2 L1

## Karte
Frage: Darf man im Partnerfindungsprofil einen Partner eintragen, den es im System nicht gibt?
Antwort: Ja. So kann man die Einstellung im Customizing-System pflegen und ins Produktivsystem transportieren, wo der Partner existiert.
Quelle: SAP Learning S4TM2 U2 L1

## Karte
Frage: Welchen Belegen kann man ein Partnerfindungsprofil zuordnen? (Nenne mindestens vier.)
Antwort: Speditionsauftrag, Speditionsangebot, Frachtauftrag, Frachtbuchung, Fracht- und Speditionsabrechnung, Fracht-, Speditions- und interne Vereinbarungen (u. a.).
Quelle: SAP Learning S4TM2 U2 L1

## Karte
Frage: Welche Rollen hat in U20 der Frachtführer `17386001` "US TM Carrier1"?
Antwort: `CRM010` (Spediteur), `FLVN01` (Lieferant), `FLVN00` (Lieferant Finanzbuchhaltung).
Quelle: U20 Mandant 510, Tabelle `BUT100`
