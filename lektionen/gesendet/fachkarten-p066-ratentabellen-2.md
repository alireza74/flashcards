---
bereich: SAP TM > Prozess
lektion: P066 Ratentabellen 2
nummer: P066
stufe: 3
quellen: SAP Learning S4TM3 U2 L4 "Maintaining Rate Tables"
---

# Lernziel

Nach dieser Lektion kannst du erklären, wie TM mit generischen Raten umgeht (No Value Allowed), wie der Genehmigungsworkflow für Raten abläuft, welche Wege es gibt, Ratentabellen in Masse anzulegen und zu ändern, und wofür die SMC3-Integration da ist. Aufbau und Pflege einer einzelnen Ratentabelle kennst du aus P065.

# Mehrere Skalen und generische Raten

Stammdaten werden oft schichtweise gepflegt. Beispiel: Ein Logistikdienstleister (LSP) beginnt auf einer neuen Trade Lane. Für manche Carrier hat er eigene Raten, für andere nur carrier-neutrale Raten, manchmal sind die Ratendaten unvollständig.

Dann lädt man **generische Raten** hoch, also Einträge ohne Wert in einer Skala. Carrier-spezifische und carrier-neutrale Raten stehen in **derselben** Ratentabelle. Fehlt eine Rate für den Carrier, nimmt TM üblicherweise die carrier-neutrale Rate.

Beispiele aus dem Kurs (Skalen: Quellzone, Zielzone, Carrier):

| Fall | Was ist gepflegt? | Welche Rate wird genommen? |
|---|---|---|
| 1 | weder Zielzone noch Carrier | generischer Eintrag für Zone 1 |
| 2 | kein Carrier | Eintrag für Quell- und Zielzone |
| 3 | alle drei Skalen | der vollständig passende Eintrag |

Das Flag **No Value Allowed** erlaubt solche Raten, die über mehrere Dimensionen generisch sind. Die Priorität läuft von der **letzten** Dimensionsskala zur **ersten**. Die Funktion gibt es nur für "same-scale".

# Genehmigungsworkflow

Neue oder geänderte Raten müssen manchmal von einem Senior Rate Administrator genehmigt werden, bevor sie gelten.

```diagram
Rate Administrator pflegt Raten
> fordert Genehmigung an statt freizugeben
Gültigkeitsintervall : Status Awaiting Approval
> SAP Business Workflow
Manager erhält Genehmigungsaufgabe
> genehmigt
Gültigkeitsintervall freigegeben und nutzbar
```

- Der Workflow wird **je Ratentabellentyp** aktiviert.
- Voraussetzung: das **Organisationsmodell** ist gepflegt.

# Excel-Integration

Große Ratentabellen, mit oder ohne Skalenpositionen, kann man in Microsoft Excel pflegen und hochladen. Alternativ legt man in TM eine leere Referenz-Ratentabelle mit Gültigkeiten an, lädt sie herunter, pflegt sie in Excel und lädt sie wieder hoch.

Vier Download-Optionen:

| Option | Skalenbereiche dabei? |
|---|---|
| Raten aller Gültigkeiten | nein |
| Raten einer Gültigkeit mit ausgewählten Skalenbereichen | ja |
| Raten mehrerer Gültigkeiten | nein |
| Raten der aktuellen Gültigkeit | ja |

Nicht-numerische Skalenpositionen sind in der Excel-Datei sichtbar. Nach dem Upload zeigt TM eine Liste der angelegten und der nicht angelegten Ratentabellen.

## Massenanlage

Mit dem Report **`/SCMTMS/TCC_RATE_MASS_CREATE`** legt man viele Ratentabellen auf einmal an: Excel-Vorlage herunterladen, je Zeile die neue Ratentabelle beschreiben, hochladen. Je Zeile gibt man an:

- wie der Name entsteht: vom System, aus dem Namen der Vorlage oder ein eigener Name (dann hängt das System eine Nummer an, damit nichts doppelt ist)
- das **Rate Table Template** (Pflicht)
- die Anzahl der Ratentabellen (ohne Angabe: eine)

# SMC3-Integration

In den USA verwaltet man LTL-Raten oft mit **RateWare von SMC3** nach Industriestandard. Statt alle Raten in die TM-Datenbank zu kopieren (hoher Pflegeaufwand), bindet man das externe System an. SMC3-Basisraten lassen sich mit Kosten aus TM kombinieren, z. B. Mindestkosten, Zuschläge und carrier-spezifische Rabatte.

- Technik: Web Services; die Konfiguration beschreibt **SAP Note 1636870**.
- Im Kalkulationsblatt bekommt die Kostenposition eine Berechnungsmethode; Standard ist **`CALL_SMC3`**.
- View-Cluster **`/SCMTMS/VC_SMC3`**: Grundkonfiguration und Zuordnung der SMC3-Parameter zu TM-Berechnungsbasen.
- Sollen Raten aus einem bestimmten SMC3-Vertrag kommen, steht die SMC3-Contract-ID im Feld **External Ref. Number** im Kopf der Freight Agreement.

# Massenpflege von Raten

Raten lassen sich um einen **Prozentsatz** oder einen **Betrag** erhöhen oder senken.

- Man gibt einen Skalenbereich an (z. B. Quellort), damit nur diese Raten geändert werden. Erlaubt sind nur Skalenbereiche, die es in einer bestehenden Gültigkeit schon gibt.
- Je Berechnungsart der Skalenposition (absolut, relativ oder beides) kann man unterschiedlich ändern.
- Man ändert eine, mehrere oder alle Gültigkeiten oder legt eine neue Gültigkeit an, innerhalb oder außerhalb der bestehenden Zeiträume.
- Für eine neue Gültigkeit übernimmt TM standardmäßig Raten, Berechnungsregeln und Skalenpositionen der **letzten** Gültigkeit. Der Status **Released** kann dabei automatisch gesetzt werden.

Drei Wege zur Massenpflege: in der Ratentabellenpflege, in der Query des **Master Data Cockpit** und per Batch-Report **`/SCMTMS/RATE_MASS_UPDATE`** (eine oder mehrere Ratentabellen gleichzeitig).

Das Master Data Cockpit findet man im Fiori Launchpad unter Charge Management → Charge Management-Worklist → Master Data Cockpit. Es zeigt Ratentabellen von Forwarding, Freight und Internal Agreements; man wählt die Query der Vereinbarungsart und sucht z. B. nach Purchasing Org und Carrier. Mit **Update Rates/Calculation Sheet Amounts** öffnet sich die Funktion Update Rates (Ratentabelle der markierten Zeile schon in den Kriterien); sind zusätzlich Zeilen nur mit Kalkulationsblatt markiert, erscheinen Update Rates und Update Calculation Sheet Amounts auf einem Bild.

## Beispiel

Gültigkeit 01.01.2021 bis 31.12.2021: NYC→PHI 100 USD, NYC→CHI 120 USD, NYC→SFO 340 USD.

Update Rates: neue Gültigkeit 01.12.2021 bis 31.12.2021, Quellort NYC, Zielorte PHI und CHI, +10 %.

| Gültigkeit | NYC→PHI | NYC→CHI | NYC→SFO |
|---|---|---|---|
| 01.01.2021 bis 01.11.2021 (alt, verkürzt) | 100 | 120 | 340 |
| 01.12.2021 bis 31.12.2021 (neu) | 110 | 132 | 340 |

NYC→SFO bleibt bei 340, weil SFO nicht in den Kriterien war.

:::pitfall
Massenpflege ändert nur Skalenbereiche, die in einer bestehenden Gültigkeit schon vorkommen. Neue Orte oder Zonen kommen so nicht in die Ratentabelle.
:::

# Quiz

:::quiz
Frage: In welcher Reihenfolge wertet TM das Flag No Value Allowed über die Dimensionen aus?
- [ ] von der ersten zur letzten Dimensionsskala
- [x] von der letzten zur ersten Dimensionsskala
- [ ] nach der Priorität der Skala im Customizing
Erklärung: Laut Kurs hat die letzte Dimensionsskala Vorrang, dann geht es zur ersten.
:::

:::quiz
Frage: Welchen Status bekommt ein Gültigkeitsintervall, wenn der Rate Administrator eine Genehmigung anfordert?
- [ ] Released
- [ ] In Process
- [x] Awaiting Approval
Erklärung: Erst nach der Genehmigung durch den Manager wird das Intervall freigegeben.
:::

:::quiz
Frage: Welcher Report legt viele Ratentabellen aus einer Excel-Vorlage an?
- [x] `/SCMTMS/TCC_RATE_MASS_CREATE`
- [ ] `/SCMTMS/RATE_MASS_UPDATE`
- [ ] `/SCMTMS/VC_SMC3`
Erklärung: `/SCMTMS/RATE_MASS_UPDATE` ändert bestehende Raten, `/SCMTMS/VC_SMC3` ist ein View-Cluster für SMC3.
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir sind ein Logistikdienstleister in den USA. Für LTL nutzen wir RateWare, alle anderen Raten pflegen wir in TM. Zum 1. Dezember erhöht ein Carrier seine Raten ab New York nach Philadelphia und Chicago um 10 %. Neue Raten sollen erst nach Freigabe durch die Teamleitung gelten, und für neue Trade Lanes haben wir oft nur Raten ohne Carrier."
:::

:::solution Musterantwort
1. **LTL:** SMC3 anbinden (Web Services, SAP Note 1636870), an der Kostenposition Berechnungsmethode `CALL_SMC3`, Konfiguration im View-Cluster `/SCMTMS/VC_SMC3`; Contract-ID in External Ref. Number der Freight Agreement. Zuschläge und Rabatte bleiben in TM.
2. **Erhöhung:** Update Rates (Ratentabellenpflege, Master Data Cockpit oder `/SCMTMS/RATE_MASS_UPDATE`) mit neuer Gültigkeit ab 01.12., Quellort NYC, Zielorte PHI und CHI, +10 %; die alte Gültigkeit wird verkürzt, andere Ziele bleiben unverändert.
3. **Freigabe:** Approval Workflow je Ratentabellentyp aktivieren; Status Awaiting Approval, Genehmigung per SAP Business Workflow; Organisationsmodell nötig.
4. **Raten ohne Carrier:** generische Einträge mit No Value Allowed in derselben Ratentabelle; fehlt die Carrier-Rate, greift die carrier-neutrale.
:::

# Quellen

- SAP Learning, Kurs S4TM3, Unit 2, Lektion "Maintaining Rate Tables" (zweiter Teil ab "Multiple Scales within a Rate Table"), gelesen am 11.12.2026.

## Karte
Frage: Wofür ist das Flag No Value Allowed in einer Ratentabelle?
Antwort: Es erlaubt Raten, die über mehrere Dimensionen generisch sind, also Einträge ohne Wert in einer Skala (z. B. ohne Carrier).
Erklärung: Fehlt eine carrier-spezifische Rate, wird üblicherweise die carrier-neutrale Rate derselben Ratentabelle genommen. Verfügbar nur für "same-scale".
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: In welcher Reihenfolge gilt das Flag No Value Allowed über die Dimensionen einer Ratentabelle?
Antwort: Von der letzten Dimensionsskala zur ersten.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Wie läuft der Approval Workflow für Raten ab?
Antwort:
1. Rate Administrator fordert Genehmigung an statt freizugeben
2. Gültigkeitsintervall bekommt Status Awaiting Approval
3. SAP Business Workflow schickt dem Manager eine Genehmigungsaufgabe
4. Nach Genehmigung wird das Gültigkeitsintervall freigegeben
Erklärung: Aktivierung je Ratentabellentyp; Voraussetzung ist ein gepflegtes Organisationsmodell.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Auf welcher Ebene wird der Approval Workflow für Ratentabellen aktiviert, und was muss gepflegt sein?
Antwort: Je Ratentabellentyp; das Organisationsmodell muss gepflegt sein.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Welche 4 Download-Optionen gibt es für eine Ratentabelle nach Excel?
Antwort:
- Raten aller Gültigkeiten (ohne Skalenbereiche)
- Raten einer Gültigkeit mit ausgewählten Skalenbereichen
- Raten mehrerer Gültigkeiten (ohne Skalenbereiche)
- Raten der aktuellen Gültigkeit mit Skalenbereichen
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Mit welchem Report legt man viele Ratentabellen aus einer Excel-Vorlage an?
Antwort: `/SCMTMS/TCC_RATE_MASS_CREATE`
Erklärung: Der Report lädt die Excel-Vorlage herunter und die ausgefüllten Daten wieder hoch; je Zeile ist ein Rate Table Template Pflicht.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Was gibt man je Zeile der Excel-Vorlage für die Massenanlage von Ratentabellen an?
Antwort:
- Art der Namensbildung (System, Name der Vorlage oder eigener Name)
- Rate Table Template (Pflicht)
- Anzahl der Ratentabellen (ohne Angabe: eine)
Erklärung: Bei eigenem Namen hängt das System eine Nummer an, damit kein Name doppelt ist.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Mit welchem Programm ändert man die Raten einer oder mehrerer Ratentabellen gleichzeitig per Batch?
Antwort: `/SCMTMS/RATE_MASS_UPDATE`
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Welche 3 Wege der Massenpflege von Raten gibt es?
Antwort:
- in der Ratentabellenpflege
- in der Query des Master Data Cockpit
- per Batch-Report `/SCMTMS/RATE_MASS_UPDATE`
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Welche Daten übernimmt TM bei der Massenpflege standardmäßig in eine neue Gültigkeit?
Antwort: Raten, Berechnungsregeln und Skalenpositionen der letzten Gültigkeit.
Erklärung: Der Status Released kann dabei automatisch gesetzt werden.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Welche Skalenbereiche kann man bei der Massenpflege von Raten angeben?
Antwort: Nur Skalenbereiche, die in einer bestehenden Gültigkeit einer bestehenden Rate schon vorkommen.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Welche Berechnungsmethode ruft bei der Kostenberechnung SMC3 RateWare auf?
Antwort: `CALL_SMC3`
Erklärung: Sie wird im Kalkulationsblatt der Kostenposition zugeordnet; Grundkonfiguration im View-Cluster `/SCMTMS/VC_SMC3`, technische Einrichtung laut SAP Note 1636870.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Wofür ist der View-Cluster `/SCMTMS/VC_SMC3`?
Antwort: Grundkonfiguration der SMC3-Integration und Zuordnung der SMC3-Parameter zu TM-Berechnungsbasen.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Wo steht die SMC3-Contract-ID, wenn Raten aus einem bestimmten SMC3-Vertrag berechnet werden sollen?
Antwort: Im Feld External Ref. Number im Kopf der Freight Agreement.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Welche 3 Tabellen enthält der View-Cluster `/SCMTMS/VC_SMC3`?
Antwort:
- `/SCMTMS/C_SMC3PA` Allgemeine Parameter für SMC3-Aufruf
- `/SCMTMS/C_SMC3CH` Mapping-Tabelle für SMC3-Kostenarten
- `/SCMTMS/C_SMC3AC` Zusätzliches für SMC3
Quelle: U20 Mandant 510 gesehen (VCLSTRUC, DD02T)

## Karte
Frage: Welche Klasse steht hinter der Berechnungsmethode `CALL_SMC3`?
Antwort: `/SCMTMS/CL_TCC_GET_RATE_SMC3` (Berechnungsmethodentyp 6)
Erklärung: Zuordnung Berechnungsmethode zu Klasse in Tabelle `/SCMTMS/C_CALMCL`.
Quelle: U20 Mandant 510 gesehen (`/SCMTMS/C_CALMCL`)
