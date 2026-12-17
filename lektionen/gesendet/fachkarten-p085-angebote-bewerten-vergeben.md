---
bereich: SAP TM > Prozess
lektion: P085 Angebote bewerten und vergeben
nummer: P085
stufe: 3
quellen: S4TM3 U6 L3 "Submitting and Evaluating Quotations and Award Process", learning.sap.com
datum: 2026-12-11
---

# Lernziel

Du weißt, wie aus dem Master RFQ Einzel-RFQs werden, wie Frachtführer antworten, wie du Antworten im **Comparison Cockpit** vergleichst und wie aus der Vergabe Freight Agreements entstehen. Dazu: Positionen per **RFQ Assignment** verteilen.

# Einzel-RFQs senden

Fiori: Contract Management > Create/Edit Freight Agreement RFQ Master.

1. Der Agent schickt den fertigen Master RFQ zur Genehmigung an den Supervisor der Einkaufsorganisation (Standard-Approval-Workflow, Aufgabe im SAP Inbox).
2. Nach der Genehmigung legt der Agent die **Einzel-RFQs** an. Sie stehen im Belegfluss des Master RFQ.
3. Nach Prüfung werden sie veröffentlicht und an die Frachtführer gesendet.

Ein Einzel-RFQ enthält nur, was für diesen Frachtführer bestimmt ist. Ist der Frachtführer aus einer Position gelöscht, fehlt die Position in seinem RFQ. Ohne Prüfung geht Anlegen und Veröffentlichen in einem Schritt: Kennzeichen **Create & Publish** in der RFQ-Art.

Die angefragte Kapazität je Position ist die **Gesamtkapazität** und entspricht schon der Allocation-Information. Am Ende entstehen daraus **Agreement Allocations**.

# Antworten der Frachtführer

Frachtführer mit eigenem Benutzer sehen die RFQs im **SAP Logistics Business Network (LBN)**. Kern ist eine **Excel-Arbeitsmappe** mit RFQ-Kopf, Position, Kapazität, Commodity, Calculation Sheet und Rate Table, je Rate Table ein eigenes Blatt. Der Frachtführer lädt sie herunter, trägt Raten ein und lädt sie wieder hoch. TM liest sie und legt die TCM-Stammdaten an. Im Master RFQ erscheinen die Antworten als **Response Items** unter den Request Items.

# Bewerten im Comparison Cockpit

| | Manueller Vergleich | Automatischer Vergleich |
|---|---|---|
| Ziel | nur Raten minimieren | Raten minimieren mit Restriktionen |
| Wann | einfaches Szenario, wenige Frachtführer | Restriktionen sollen gelten |
| Werkzeug | Ranking, Auswahl | Carrier-Selection-Optimizer schlägt Zielanteile vor |

Restriktionen beim automatischen Vergleich:
- min./max. Anzahl Frachtführer
- min./max. Zielanteile je Frachtführer
- min./max. Zielanteile der Incumbents
- Risiko-Restriktionen
- Bonus/Malus aus der bisherigen Leistung

Im Bereich Response Comparison helfen **Select all items** und **Select matching items** (z. B. alle Pick-up-Charges).

# Vergeben

Vergabe (award) heißt: Freight Agreements für die gewählten Frachtführer erzeugen. Im Master RFQ **Create/Update Agreement** wählen; je Frachtführer neues Agreement oder bestehendes aktualisieren, optional jede Position als eigenes Agreement. Agreement Allocations entstehen je Frachtführer aus angefragter Kapazität und Ziel-Geschäftsanteil. Nach dem Sichern steht das Freight Agreement als Folgebeleg im Belegfluss.

```diagram
Master RFQ genehmigt
Einzel-RFQs : veröffentlicht, im LBN
Antworten : Excel, Response Items
Comparison Cockpit : manuell oder Optimizer
Create/Update Agreement : Freight Agreement + Allocations
```

# RFQ Assignment

Wenn verschiedene Abteilungen gleichzeitig an einem RFQ arbeiten sollen: im Master RFQ, Bereich Items, **Create/Update RFQ Assignment**. Je Position entsteht ein eigener Assignment-Beleg mit einer Bedarfsposition (Trade Lane) und einer Kopie der bisherigen Antworten. Zurück in den Master RFQ per Folgeaktion; Voraussetzung: die Position ist im Assignment genehmigt.

:::pitfall
Ein RFQ Assignment kann alles wie der Master RFQ, nur **nicht an Frachtführer veröffentlichen**. Das geht nur im Master RFQ.
:::

:::quiz
Frage: Welches Werkzeug nutzt der automatische Vergleich im Comparison Cockpit?
- [ ] den VSR-Optimizer
- [x] den Carrier-Selection-Optimizer
- [ ] die Kostenverteilung
:::

:::quiz
Frage: Ein Frachtführer wurde aus Position 3 des Master RFQ gelöscht. Was sieht er?
- [x] Sein Einzel-RFQ enthält Position 3 nicht.
- [ ] Position 3 ohne Kapazität.
- [ ] Den ganzen Master RFQ.
:::

## Karte
Frage: Was enthält ein Einzel-RFQ (individual freight agreement RFQ)?
Antwort: Die Informationen des Master RFQ, die für diesen einen Frachtführer bestimmt sind.
Erklärung: Positionen, aus denen der Frachtführer gelöscht wurde, fehlen.
Quelle: S4TM3 U6 L3 "Submitting and Evaluating Quotations and Award Process"

## Karte
Frage: Mit welcher Einstellung werden Einzel-RFQs ohne Zwischenprüfung angelegt und veröffentlicht?
Antwort: Kennzeichen "Create & Publish" in der Konfiguration der RFQ-Art.
Quelle: S4TM3 U6 L3 "Submitting and Evaluating Quotations and Award Process"

## Karte
Frage: Wie antwortet ein Frachtführer auf einen Freight Agreement RFQ?
Antwort: Im SAP Logistics Business Network: Excel-Arbeitsmappe herunterladen, Raten eintragen, wieder hochladen; TM legt daraus die TCM-Stammdaten an.
Erklärung: Er braucht einen eigenen Benutzer. Die Mappe hat je Rate Table ein eigenes Blatt.
Quelle: S4TM3 U6 L3 "Submitting and Evaluating Quotations and Award Process"

## Karte
Frage: Wo erscheinen die Antworten der Frachtführer im Master RFQ?
Antwort: Als Response Items unter den Request Items.
Quelle: S4TM3 U6 L3 "Submitting and Evaluating Quotations and Award Process"

## Karte
Frage: Wann nimmt man im Comparison Cockpit den manuellen, wann den automatischen Vergleich?
Antwort:
- manuell: nur Raten minimieren, einfaches Szenario, wenige Frachtführer
- automatisch: Raten minimieren mit Restriktionen
Quelle: S4TM3 U6 L3 "Submitting and Evaluating Quotations and Award Process"

## Karte
Frage: Welche 5 Restriktionen kann der automatische Vergleich im Comparison Cockpit berücksichtigen?
Antwort:
- min./max. Anzahl Frachtführer
- min./max. Zielanteile je Frachtführer
- min./max. Zielanteile der Incumbents
- Risiko-Restriktionen
- Bonus/Malus aus der bisherigen Leistung
Erklärung: Der Carrier-Selection-Optimizer schlägt danach Ziel-Geschäftsanteile vor.
Quelle: S4TM3 U6 L3 "Submitting and Evaluating Quotations and Award Process"

## Karte
Frage: Was bedeutet "Vergabe" (award) im Strategic Freight Procurement?
Antwort: Für die gewählten Frachtführer Freight Agreements erzeugen, mit Agreement Allocations je Frachtführer.
Erklärung: Allocations aus angefragter Kapazität der Request Items und Ziel-Geschäftsanteil des Frachtführers.
Quelle: S4TM3 U6 L3 "Submitting and Evaluating Quotations and Award Process"

## Karte
Frage: Mit welcher Funktion im Master RFQ erzeugt man nach der Bewertung die Freight Agreements, und welche Optionen gibt es?
Antwort: "Create/Update Agreement"; je Frachtführer neues Agreement oder bestehendes aktualisieren, optional jede RFQ-Position als eigenes Agreement.
Erklärung: Nach dem Sichern steht das Freight Agreement als Folgebeleg im Belegfluss des RFQ.
Quelle: S4TM3 U6 L3 "Submitting and Evaluating Quotations and Award Process"

## Karte
Frage: Wofür ist ein RFQ Assignment?
Antwort: Positionen eines Master RFQ an verschiedene Benutzer oder Abteilungen verteilen, damit sie gleichzeitig daran arbeiten.
Erklärung: Je Position ein eigener Beleg mit einer Bedarfsposition (Trade Lane) und Kopie der bisherigen Antworten; anlegen über "Create/Update RFQ Assignment" im Bereich Items.
Quelle: S4TM3 U6 L3 "Submitting and Evaluating Quotations and Award Process"

## Karte
Frage: Was kann ein RFQ Assignment nicht, was der Master RFQ kann?
Antwort: An Frachtführer veröffentlichen.
Erklärung: Zurück in den Master RFQ per Folgeaktion, wenn die Position im Assignment genehmigt ist.
Quelle: S4TM3 U6 L3 "Submitting and Evaluating Quotations and Award Process"

## Karte
Frage: Wie hilft "Select matching items" im Bereich Response Comparison des Comparison Cockpits?
Antwort: Es wählt alle Positionen derselben Art zum Vergleich, z. B. alle Pick-up-Charges.
Erklärung: "Select all items" wählt alle Positionen.
Quelle: S4TM3 U6 L3 "Submitting and Evaluating Quotations and Award Process"
