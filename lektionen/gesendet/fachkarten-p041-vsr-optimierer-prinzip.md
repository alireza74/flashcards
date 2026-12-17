---
bereich: SAP TM > Prozess
lektion: P041 VSR-Optimierer: Prinzip, Transportvorschlag
nummer: P041
stufe: 3
quellen: SAP Learning S48600 U6 L4 "Planning Automatically Using the Optimizer and Proposal", S4TM2 U6 L1 "Plan with the VSR Optimizer"; SAP-Hilfe 2025 FPS02 "VSR Optimization", "Generation of Transportation Proposals", "Constraints for VSR Optimization"
---

# Lernziel

Nach dieser Lektion kannst du erklären, was der VSR-Optimierer entscheidet, wie er die Gesamtkosten bildet, wie harte und weiche Constraints wirken und wofür ein Transportvorschlag dient.

# Was VSR heißt

VSR steht für **Vehicle Scheduling and Routing**. Der Optimierer betrachtet das Routing, die Reihenfolge, in der Ressourcen an Lokationen ankommen, und die Terminierung parallel laufender Aufgaben. Er bewertet, wie eine Routingänderung die Termine verschiebt, und hilft so, verspätete Lieferungen und Folgekosten zu vermeiden.

**Ziel:** FUs den Fahrzeugen bzw. Ressourcen zuordnen und je Fahrzeug Route und Reihenfolge so bestimmen, dass alle Constraints eingehalten und die **Gesamtkosten minimiert** werden.

**Verfahren:** *Evolutionary local search* - eine populationsbasierte Metaheuristik, die Selektionsprinzipien evolutionärer Algorithmen nutzt und stark auf lokale Optimierung setzt.

Ändert sich ein Datum, überträgt der Optimierer das auf alle FUs derselben Ressource und auf abhängige FUs anderer Ressourcen.

# Wie ein Lauf abläuft (Hilfe)

1. FUs werden Schritt für Schritt in einen Transportplan eingefügt (Startlösung). Bestehende FOs aus früheren Läufen oder manueller Planung werden mit verarbeitet.
2. Die Lösung wird schrittweise verändert, z. B. FU auf eine andere Kapazität, andere Lieferreihenfolge.
3. Am Ende kommt die beste gefundene Lösung zurück.

Folge: Sind die Kosten für **Nichtlieferung** einer FU niedriger als ihr Transport, wird sie **nicht geliefert**.

# Entscheidungen des Optimierers

| Ebene | Entscheidung |
|---|---|
| je FU | transportieren oder nicht |
| je transportierte FU | Pfad durchs Netz (Stufen) |
| je Stufe | Kapazität bzw. Fahrzeugressource |
| je Fahrzeug | Reihenfolge der Aktivitäten (Routing) und Startzeit je Aktivität (Scheduling) |

# Gesamtkosten

Gewichtete Summe aus:

- Nichtlieferstrafe (je FU)
- Strafe für Früh- und Spätlieferung (je FU)
- Fixkosten (je Fahrzeug oder Tour)
- fahrtabhängige Kosten, z. B. Distanz und Dauer
- ladungsabhängige Kosten
- Nachhaltigkeitskosten, z. B. CO2

# Harte und weiche Constraints

- **Hart:** wird immer eingehalten. Beispiel: Ladekapazität eines Fahrzeugs.
- **Weich:** wird über **Strafkosten** modelliert. Beispiel: Wunschtermin der FU - eine spätere Lieferung ist möglich, kostet aber Verspätungskosten.

Kursbeispiel: Der Optimierer kann intermodal und einen Tag zu spät liefern, wenn die Ersparnis durch das langsamere Verkehrsmittel die Verspätungsstrafe übersteigt.

Weitere Constraints: Handling-Ressourcen für Laden und Entladen, min./max. Umschlagzeit, Inkompatibilitäten, Lenkzeiten (Kursbeispiel: nach 8 h Fahrt 2 h Pause, höchstens 10 h am Tag), Fahrpläne, Kompartimente, ADR-Punkte. Distanz, Dauer und Zwischenstopps je FO können weich (minimieren), hart (Grenzwert) oder beides sein.

# Zeitfenster und Strafkosten

Forwarding Orders, ERP-Aufträge und Lieferungen kennen nur **einen** Zeitpunkt für Abholung und Lieferung. TM Planning arbeitet mit **Zeitfenstern**, um mehr Spielraum für Konsolidierung zu haben. Man bildet sie über Toleranzen auf Basis der FU-Termine:

- maximale Verfrühung, maximale Verspätung
- Verfrühung ohne Strafkosten, Verspätung ohne Strafkosten

Je Toleranz: hart, weich oder beides. Die Strafkosten für zu frühe/zu späte Abholung und Lieferung stehen im **Planungsprofil**; sie fallen an, wenn der Termin zwischen dem harten und dem weichen Grenzwert liegt.

Welcher Constraint gilt, steuert eine Bedingung im **FU-Typ**: none, hard (acceptable dates), soft (requested dates), hard and soft.

| Bedingungsart | Zweck |
|---|---|
| `/SCMTMS/TOR_TIMEWIND` | Abhol- und Lieferzeitfenster |
| `/SCMTMS/FU_PNLT_COST` | Kosten für Verfrühung und Verspätung |

# Transportvorschlag

Ein **Transportvorschlag** zeigt, wie eine FU durch das Transportnetz (Lokationen, Umschlagorte, Zonen, Lanes, Fahrzeuge, Fahrpläne, Buchungen) befördert werden kann. Das System ermittelt **mehrere Alternativen** je FU - anders als ein Optimierungslauf, der eine beste Lösung sucht.

Zwei Zwecke:

1. **Optionen transparent machen:** Vorschläge unterscheiden sich in Routing, Verkehrsmittel, Zeit und Kosten; der Planer wählt.
2. **Stufen vorab festlegen:** aus der FU heraus z. B. den Seeweg wählen; dann entstehen **keine FOs**, nur die Stufeninformation wird gespeichert. Die Stufen können später verschiedene Planer planen.

Einstieg: in der FU über *Stages > Route > Transportation Proposal* oder im Transportation Cockpit (FU markieren > *Transportation Proposal*). Laut Hilfe auch beim Anlegen von Forwarding Order und Forwarding Quotation.

Ein Vorschlag enthält Route, Freight Order und Zuordnung FU zu FO. Er wird nur für ungeplante bzw. nicht fixierte Stufen erzeugt. Ergebnis als Tabelle (je Stufe eine Zeile) oder Karte, sortierbar z. B. nach niedrigsten Kosten, kürzester Dauer, Carrier, Abfahrtstagen, Routen.

Merkmale: Umschlagorte implizit aus Fahrplänen und Buchungen, Verkehrsart-Vorgaben je FU und Stufe, Varianten nach Route, Carrier und Abfahrtsdatum, Präferenzen, Grobplanung von Vor- und Nachlauf.

Strategien: **VSR_DEF**, und **VSR_1STEP**, wenn direkt danach die Frachtführerauswahl laufen soll.

# Quiz

:::quiz
Frage: Was passiert, wenn die Nichtlieferkosten einer FU niedriger sind als ihre Transportkosten?
- [ ] Der Lauf bricht mit Fehler ab
- [x] Die FU wird nicht geliefert
- [ ] Die FU wird auf eine Default Route gesetzt
:::

:::quiz
Frage: Wie modelliert der VSR-Optimierer weiche Constraints?
- [ ] Er ignoriert sie
- [x] Über Strafkosten in den Gesamtkosten
- [ ] Über Inkompatibilitäten
:::

:::quiz
Frage: Was entsteht, wenn man mit einem Transportvorschlag aus der FU nur die Stufen festlegt?
- [x] Nur Stufeninformation, keine Freight Order
- [ ] Eine Freight Order je Stufe
- [ ] Ein Freight Booking
:::

# Szenario-Übung

:::exam Kundenfrage
"Unser Optimierer lässt manche FUs einfach ungeplant, obwohl Lkw frei sind. Außerdem möchten wir, dass Lieferungen ein paar Stunden früher oder später kommen dürfen, aber eine Verspätung über einen Tag soll nie passieren. Und für Überseeware will der Disponent erst nur entscheiden, ob See oder Luft, die eigentliche Planung kommt später."
:::

:::solution Musterantwort
1. **Ungeplante FUs:** Der Optimierer minimiert Gesamtkosten; sind die Nichtlieferkosten niedriger als der Transport, liefert er nicht. Nichtlieferkosten im Planungsprofil prüfen und erhöhen.
2. **Zeitfenster:** Toleranzen auf Basis der FU-Termine - Verspätung/Verfrühung ohne Strafkosten für die paar Stunden (weich), maximale Verspätung 1 Tag als harter Constraint. Steuerung über Bedingung im FU-Typ (/SCMTMS/TOR_TIMEWIND, Kosten /SCMTMS/FU_PNLT_COST), Strafkosten im Planungsprofil.
3. **See oder Luft:** Transportvorschlag aus der FU (Stages > Route > Transportation Proposal); Alternativen nach Kosten und Dauer vergleichen, gewählten Vorschlag nur als Stufen übernehmen - es entstehen keine FOs, Planung der Stufen später.
:::

# Quellen

- SAP Learning, Kurs S48600, Unit 6, Lektion "Planning Automatically Using the Optimizer and Proposal", gelesen am 10.12.2026.
- SAP Learning, Kurs S4TM2 "Applying Planning and Execution in SAP S/4HANA Transportation Management", Unit 6, Lektion "Plan with the VSR Optimizer", gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "VSR Optimization", "Generation of Transportation Proposals", "Constraints for VSR Optimization", gelesen am 10.12.2026.

## Karte
Frage: Wofür steht VSR, und was betrachtet der VSR-Optimierer?
Antwort: Vehicle Scheduling and Routing: Routing, Ankunftsreihenfolge der Ressourcen an Lokationen und Terminierung parallel laufender Aufgaben.
Quelle: SAP Learning S48600 U6 L4

## Karte
Frage: Was ist das Ziel des VSR-Optimierers?
Antwort: FUs Fahrzeugen/Ressourcen zuordnen und Route und Reihenfolge je Fahrzeug so bestimmen, dass alle Constraints eingehalten und die Gesamtkosten minimal sind.
Quelle: SAP Learning S4TM2 U6 L1

## Karte
Frage: Mit welchem Verfahren arbeitet der VSR-Optimierer?
Antwort: Evolutionary local search: populationsbasierte Metaheuristik mit Selektion aus evolutionären Algorithmen und starker lokaler Optimierung.
Quelle: SAP Learning S48600 U6 L4

## Karte
Frage: Wie läuft ein VSR-Lauf laut Hilfe ab?
Antwort: FUs schrittweise einfügen (Startlösung, inkl. bestehender FOs), dann schrittweise ändern (andere Kapazität, andere Reihenfolge), beste Lösung zurückgeben.
Quelle: SAP-Hilfe "VSR Optimization"

## Karte
Frage: Welche vier Ebenen von Entscheidungen trifft der VSR-Optimierer?
Antwort: Je FU: transportieren ja/nein; je FU: Pfad durchs Netz; je Stufe: Kapazität/Fahrzeug; je Fahrzeug: Reihenfolge (Routing) und Startzeiten (Scheduling).
Quelle: SAP Learning S4TM2 U6 L1

## Karte
Frage: Aus welchen Kosten besteht die Gesamtkostenfunktion?
Antwort: Nichtlieferstrafe, Früh-/Spätstrafe (je FU), Fixkosten (je Fahrzeug/Tour), fahrtabhängige, ladungsabhängige und Nachhaltigkeitskosten (CO2).
Quelle: SAP Learning S4TM2 U6 L1

## Karte
Frage: Wann liefert der VSR-Optimierer eine FU nicht?
Antwort: Wenn ihre Nichtlieferkosten niedriger sind als die Kosten ihres Transports.
Quelle: SAP-Hilfe "VSR Optimization"

## Karte
Frage: Wie unterscheiden sich harte und weiche Constraints bei VSR?
Antwort: Harte werden immer eingehalten (z. B. Ladekapazität); weiche werden über Strafkosten modelliert (z. B. Wunschtermin, Verspätung kostet).
Quelle: SAP-Hilfe "Constraints for VSR Optimization"

## Karte
Frage: Welche vier Toleranzen bilden Zeitfenster für VSR?
Antwort: Maximale Verfrühung, maximale Verspätung, Verfrühung ohne Strafkosten, Verspätung ohne Strafkosten; je Toleranz hart, weich oder beides.
Quelle: SAP Learning S4TM2 U6 L1

## Karte
Frage: Welche Bedingungsarten steuern Zeitfenster und Strafkosten der FU?
Antwort: /SCMTMS/TOR_TIMEWIND (Zeitfenster) und /SCMTMS/FU_PNLT_COST (Kosten für Verfrühung/Verspätung); die Bedingung steht im FU-Typ.
Quelle: SAP Learning S4TM2 U6 L1

## Karte
Frage: Wo stehen die Strafkosten für zu frühe/zu späte Abholung und Lieferung, und wann fallen sie an?
Antwort: Im Planungsprofil; wenn der geplante Termin zwischen hartem Grenzwert und weichem Toleranzwert liegt.
Quelle: SAP Learning S4TM2 U6 L1

## Karte
Frage: Welche zwei Zwecke hat ein Transportvorschlag?
Antwort: Alternativen (Route, Verkehrsmittel, Zeit, Kosten) für die Wahl des Planers zeigen; oder aus der FU Stufen vorab festlegen, ohne FOs anzulegen.
Quelle: SAP Learning S48600 U6 L4

## Karte
Frage: Wo startet man einen Transportvorschlag?
Antwort: In der FU über Stages > Route > Transportation Proposal oder im Transportation Cockpit nach Markieren der FU; laut Hilfe auch beim Anlegen von Forwarding Order/Quotation.
Quelle: SAP Learning S48600 U6 L4; SAP-Hilfe "Generation of Transportation Proposals"

## Karte
Frage: Welche Standard-Strategien gibt es für VSR und Transportvorschläge?
Antwort: VSR_DEF und VSR_1STEP; VSR_1STEP führt direkt danach die Frachtführerauswahl aus.
Quelle: SAP-Hilfe "VSR Optimization", "Generation of Transportation Proposals"
