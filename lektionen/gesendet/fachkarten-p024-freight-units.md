---
bereich: SAP TM > Prozess
lektion: P024 Freight Units
nummer: P024
stufe: 2
quellen: SAP Learning S48600 U5 L2 "Defining Freight Units"; S4TM2 U3 L2 "Creating Freight Units"; U20 Mandant 510 (/SCMTMS/C_TORTY, Reports /SCMTMS/TRQ_PREP_PLNG_BATCH, /SCMTMS/SUBSEQUENT_FUB_LOGINT)
---

# Lernziel

Nach dieser Lektion kannst du erklären, was eine Freight Unit ist, warum ihre Größe die Planung beeinflusst, aus welchen Belegen sie entsteht, wie die FU-Bildung angestoßen wird und was der Freight-Unit-Typ steuert.

# Was ist eine Freight Unit?

Eine **Freight Unit (FU)** ist

- eine Menge Güter, die **zusammen** von der Quelle zum Ziel transportiert wird,
- die **kleinste Einheit**, mit der die Transportplanung arbeitet,
- die Einheit, die Positionen aus Ursprungsbelegen (Kundenauftrag, Bestellung, Umlagerungsbestellung ...) für die Planung zusammenfasst.

Grundlage der FU-Bildung sind die **Daten des Vorgängerbelegs** und die **FUB-Regel** (Freight Unit Building Rule, P025). Die wichtigsten Einstellungen der FU selbst stehen im **Freight-Unit-Typ**.

# Die richtige Größe

Beim Bilden kann das System Mengen der Anforderung **splitten und zusammenfassen**, je nach FUB-Regel. Das wirkt sich auf die Planung aus:

| FUs | Wirkung |
|---|---|
| groß | vereinfachen die Optimierung (VSR) |
| klein | theoretisch mehr Optimierungspotenzial, aber durch ihre Anzahl schwerer zu planen |

Empfehlung des Kurses: eine **Balance** finden.

Beispiele aus dem Kurs:

- **Lebensmittel:** Lkw mit 20 t, 20 t Mehl in 1-kg-Paketen. Weder eine FU mit 20 t noch 20.000 FUs zu je 1 kg.
- **Pharma:** temperaturempfindliche Ware (Impfstoffe) und unempfindliche (Vitamine) in getrennte FUs.
- **Automobil:** FUs nach Teileart (Motor, Karosserie, Elektrik) statt je Teil oder alles in einer FU.

# Vorgängerbelege

Eine FU kann entstehen aus Speditionsauftrag, Kundenauftrag, Lieferung, OTR oder DTR. Bei Side-by-Side sind OTR/DTR und Speditionsauftrag die Vorgänger (P023).

:::important
Zwischen FU und Vorgängerbelegen ist eine **N:N-Beziehung** möglich. Je nach Einstellung im FU-Typ lassen sich FUs später löschen, splitten und zusammenführen.
:::

# FU-Bildung anstoßen

**Automatisch:** Der übliche Fall, wenn FUs **keine Positionen verschiedener Vorgängerbelege** zusammenfassen sollen. Die FUs entstehen sofort beim Anlegen oder Sichern des Vorgängerbelegs (Kennzeichen im logistischen Integrationsprofil, P023).

**Im Hintergrund per Report:**

| Report | Einsatz |
|---|---|
| `/SCMTMS/SUBSEQUENT_FUB_LOGINT` | Embedded ("Nachträgliche FEB in interner TM-Komponentenintegration") |
| `/SCMTMS/TRQ_PREP_PLNG_BATCH` | Side-by-Side, auf Basis von `/SCMTMS/TRQ` ("Vorbereitung für die Transportplanung") |

**Manuell:** über die Arbeitsvorräte der Vorgängerbelege (OTR, DTR).

# Stufen in der FU

Alle Positionen einer Freight Order fahren gemeinsam von Quelle zu Ziel. In **multimodalen** Szenarien planen aber oft verschiedene Planer die einzelnen Abschnitte. Darum kann die FU **Stufeninformationen** tragen; so lassen sich die Stufen unabhängig voneinander planen.

# Der Freight-Unit-Typ

Der FU-Typ bündelt die Einstellungen der FU. Die wichtigsten Gruppen laut Kurs:

| Gruppe | Beispiele |
|---|---|
| Change Controller | Reaktion auf Änderungen; Anlage-, Sicher- und Löschstrategie |
| Ausführung | Execution Track Relevance, Immediate Processing |
| Planung | Planungsprofil; Abhol- und Lieferfenster (Bedingung `/SCMTMS/TOR_TIMEWIND`) |
| Event Management | Application Object Type, letztes erwartetes Ereignis |
| Vorschlagswerte | Verkehrsmittel, Einheiten für Gewicht und Volumen |
| Direktversand | keine, automatische oder manuelle Ermittlung; FO-Typ für Direktversand |
| Organisation | Vorschlags-Ausführungs- und Einkaufsorganisation bzw. -gruppe |
| Sonstiges | Track Changes |

**Execution Track Relevance:**

| Wert | Bedeutung | Anfangsstatus Ausführung |
|---|---|---|
| 1 | keine Ausführungsverfolgung | Not Relevant |
| 2 | Ausführungsverfolgung | Not Started |
| 3 | Ausführungsverfolgung mit externem Event Management | Not Started |

Abhol- und Lieferfenster: aus Kundenauftrag, Speditionsangebot, OTR oder DTR berechnet das System vier Zeitpunkte je Quelle und Ziel: akzeptabler Start, gewünschter Start, gewünschtes Ende, akzeptables Ende.

In U20 liegen die FU-Typen in Tabelle `/SCMTMS/C_TORTY` mit Kategorie `CAT = FU`. Beispiel `ZFU1`: `TRACK_EXEC_REL = 2`, Immediate Processing und Änderungsprotokoll an.

# Quiz

:::quiz
Frage: Warum sollte man 20 t Mehl nicht in 20.000 FUs zu je 1 kg aufteilen?
- [x] die große Anzahl erschwert die Planung
- [ ] eine FU darf höchstens 1 t wiegen
- [ ] TM kann keine FUs unter 10 kg bilden
:::

:::quiz
Frage: Welcher Report bildet in Embedded TM Freight Units nachträglich im Hintergrund?
- [ ] `/SCMTMS/TRQ_PREP_PLNG_BATCH`
- [x] `/SCMTMS/SUBSEQUENT_FUB_LOGINT`
:::

:::quiz
Frage: Execution Track Relevance steht auf 1. Welchen Ausführungsstatus hat die FU zu Beginn?
- [ ] Not Started
- [x] Not Relevant
- [ ] Executed
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir versenden Impfstoffe und Vitamine oft im selben Kundenauftrag. Die Disponenten klagen, dass sie bei manchen Aufträgen Hunderte kleine Planungsobjekte sehen. Außerdem sollen die FUs in Embedded TM nachts für Altaufträge nachgebildet werden. Was raten Sie?"
:::

:::solution Musterantwort
1. **Größe:** Die Granularität der FUs ausbalancieren. Sehr kleine FUs bieten zwar mehr Optimierungspotenzial, ihre Zahl erschwert aber die Planung. Die Größe steuert die FUB-Regel (z. B. Split-Menge, P025).
2. **Trennen, was nicht zusammen darf:** Impfstoffe (temperaturempfindlich) und Vitamine in getrennte FUs, statt jede Position einzeln.
3. **Nachbilden:** In Embedded TM den Report `/SCMTMS/SUBSEQUENT_FUB_LOGINT` im Hintergrund einplanen. Neue Aufträge bekommen ihre FUs automatisch beim Sichern, wenn die automatische FU-Bildung aktiv ist.
4. **FU-Typ prüfen:** Ausführungsverfolgung, Planungsprofil und Organisationsvorschläge stehen im Freight-Unit-Typ.
:::

# Quellen

- SAP Learning, S48600 Unit 5 Lesson 2 "Defining Freight Units": https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/defining-freight-units_fcd36188-4570-42f8-8411-68eec949c911
- SAP Learning, S4TM2 Unit 3 Lesson 2 "Creating Freight Units": https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/creating-freight-units
- U20 Mandant 510, gesehen am 04.12.2026: Tabelle `/SCMTMS/C_TORTY` (Typ ZFU1), Domäne `/SCMTMS/TRACK_EXEC_REL`, Reports `/SCMTMS/TRQ_PREP_PLNG_BATCH`, `/SCMTMS/SUBSEQUENT_FUB_LOGINT` (TADIR).

## Karte
Frage: Was ist eine Freight Unit (drei Merkmale laut Kurs)?
Antwort: Güter, die zusammen von Quelle zu Ziel transportiert werden; kleinste Einheit der Transportplanung; fasst Positionen aus Ursprungsbelegen für die Planung zusammen.
Quelle: S48600 U5 L2

## Karte
Frage: Worauf basiert die Bildung einer Freight Unit, und wo stehen ihre wichtigsten Einstellungen?
Antwort: Auf den Daten des Vorgängerbelegs und der FUB-Regel; die wichtigsten Einstellungen stehen im Freight-Unit-Typ.
Quelle: S4TM2 U3 L2

## Karte
Frage: Was spricht für große, was für kleine Freight Units?
Antwort: Große vereinfachen die Optimierung; kleine bieten theoretisch mehr Optimierungspotenzial, erschweren aber durch ihre Anzahl die Planung. Ziel: Balance.
Quelle: S48600 U5 L2

## Karte
Frage: Aus welchen Vorgängerbelegen kann eine Freight Unit entstehen?
Antwort: Speditionsauftrag, Kundenauftrag, Lieferung, OTR, DTR.
Quelle: S4TM2 U3 L2

## Karte
Frage: Welche Beziehung ist zwischen Freight Unit und Vorgängerbelegen möglich?
Antwort: N:N.
Quelle: S4TM2 U3 L2

## Karte
Frage: Wann ist automatische FU-Bildung typisch, und wann entstehen die FUs dann?
Antwort: Wenn FUs keine Positionen verschiedener Vorgängerbelege zusammenfassen sollen; die FUs entstehen sofort beim Anlegen oder Sichern des Vorgängers.
Quelle: S48600 U5 L2

## Karte
Frage: Welche Reports bilden FUs im Hintergrund, Embedded und Side-by-Side?
Antwort: Embedded: `/SCMTMS/SUBSEQUENT_FUB_LOGINT`. Side-by-Side: `/SCMTMS/TRQ_PREP_PLNG_BATCH` (auf Basis `/SCMTMS/TRQ`).
Quelle: S48600 U5 L2; U20 Mandant 510, TADIR

## Karte
Frage: Wie stößt man die FU-Bildung manuell an?
Antwort: Über die Arbeitsvorräte der Vorgängerbelege (OTR, DTR).
Quelle: S48600 U5 L2

## Karte
Frage: Wozu trägt eine Freight Unit Stufeninformationen?
Antwort: Damit in multimodalen Szenarien verschiedene Planer die Stufen unabhängig voneinander planen können.
Quelle: S48600 U5 L2; S4TM2 U3 L2

## Karte
Frage: Welche Werte hat Execution Track Relevance im FU-Typ, und welchen Anfangsstatus setzen sie?
Antwort: 1 keine Verfolgung (Not Relevant); 2 Ausführungsverfolgung und 3 mit externem Event Management (beide Not Started).
Quelle: S4TM2 U3 L2; U20 Mandant 510, Domäne /SCMTMS/TRACK_EXEC_REL

## Karte
Frage: Welche drei Zusatzstrategien des Change Controllers kann man im FU-Typ hinterlegen?
Antwort: Anlagestrategie, Sicherstrategie, Löschstrategie.
Quelle: S4TM2 U3 L2

## Karte
Frage: Welche vier Zeitpunkte berechnet das System für Abhol- und Lieferfenster der FU?
Antwort: Akzeptabler Start, gewünschter Start, gewünschtes Ende, akzeptables Ende.
Erklärung: Bedingung `/SCMTMS/TOR_TIMEWIND` im FU-Typ.
Quelle: S4TM2 U3 L2

## Karte
Frage: Wo liegen in U20 die Freight-Unit-Typen?
Antwort: In Tabelle `/SCMTMS/C_TORTY`, Einträge mit Kategorie `CAT = FU` (z. B. ZFU1).
Quelle: U20 Mandant 510, /SCMTMS/C_TORTY
