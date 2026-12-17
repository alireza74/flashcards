---
bereich: SAP TM > Prozess
lektion: P043 Planung über Hubs
nummer: P043
stufe: 3
quellen: SAP Learning S4TM2 U6 L2 "Plan via Hubs"; SAP-Hilfe 2025 FPS02 "Transshipment Location", "Examples for the Transshipment Location", "Use of Default Routes in VSR Optimization", "Generation of Transportation Proposals"
---

# Lernziel

Nach dieser Lektion kannst du erklären, wie TM über Hubs (Umschlagorte) plant, wie man Umschlagorte definiert, welche Wege sich daraus ergeben, wie VSR Default Routes nutzt und wie man Präferenzen und Übernahme eines Transportvorschlags steuert.

# Pooled Distribution

Bei der **Pooled Distribution** entscheidet TM, ob es günstiger ist, die Ware direkt per Komplettladung zum Kunden zu fahren oder über eine **Pool- bzw. Hub-Lokation** zu konsolidieren. Der VSR-Optimierer (P041) bewertet die Möglichkeiten und wählt den Hub, wenn es sich lohnt.

Im Standardfall entstehen dann **zwei FOs**: eine zum Umschlagort, eine ab dem Umschlagort. Mehrere FOs erlauben, Ressourcen, Carrier und Folgeaktivitäten je Abschnitt getrennt zuzuordnen.

# Umschlagort

Ein **Umschlagort** (Transshipment Location) ist eine Lokation, an der Ware von einem Fahrzeug auf ein anderes umgeladen wird - wenn Verkehrsmittel oder Carrier wechseln oder zum Konsolidieren und Dekonsolidieren.

Definition:

- Lokation einer **anderen Lokation** oder einer **Transportzone** zuordnen. Bei einer Zone können alle Lokationen der Zone den Umschlagort nutzen.
- Eine Lokation kann nicht sich selbst zugeordnet werden.
- Nur Umschlagorte definieren, die man nutzt (Performance).
- Es braucht **Lanes**, die den Umschlagort berücksichtigen: für A -> C über B die Lanes A -> B und B -> C.

# Welche Wege entstehen

Beispiele der Hilfe (die Lanes vorausgesetzt):

| Definiert | Mögliche Wege |
|---|---|
| B Umschlagort für A | A->C, A->B->C |
| B für A, C für D | A->D, A->B->D, A->C->D, A->B->C->D |
| B für A, C für B | A->D, A->B->D, A->B->C->D - **nicht** A->C->D |

Im dritten Fall fehlt A->C->D, weil C kein Umschlagort für A ist.

# Default Routes in der Optimierung

In den Optimizer Settings legt man fest, wie VSR Default Routes nutzt (nicht für Trailer Units):

| Option | Wirkung |
|---|---|
| nur Default Routes | sucht nur Default Routes |
| Default Routes bevorzugen | findet er eine Default Route, nimmt er sie ohne Kostenvergleich |
| auch Default Routes | erzeugt Alternativen und nimmt die billigste |
| nicht berücksichtigen | nur Routen über Umschlagorte; Treffer auf eine Default Route sind Zufall |

Voraussetzung im Customizing: Define Default Route Types, Bereich Optimizer Settings.

# Transportvorschlag über Hubs

Ergänzung zu P041:

- Einstieg auch aus der **Forwarding Order**: Stages > Actual Route > Define Route.
- Für mehrere FUs, die um dieselbe Kapazität konkurrieren, liefert der Vorschlag immer eine gültige Kombination.
- Für Package-, Container- oder Railcar-Units zählt nur die Unit; ohne eigene Zeitfenster gelten die der zugeordneten FUs.

**Präferenzen** (Gewicht none, low, medium, high): Routenvariation, Carriervariation, Abfahrtsdatumsvariation, Zeitrelevanz, Kostenvarianz.

**Übernahme** des gewählten Vorschlags:

| Option | Gespeichert wird |
|---|---|
| Save Route Only | nur die FU-Stufen |
| Save Route and Freight Documents | Stufen und Frachtbelege |
| Not Defined | fallweise entscheiden |

# Quiz

:::quiz
Frage: B ist Umschlagort für A, C ist Umschlagort für B. Welcher Weg von A nach D ist nicht möglich?
- [ ] A->B->D
- [x] A->C->D
- [ ] A->B->C->D
:::

:::quiz
Frage: Was macht VSR bei "Default Routes bevorzugen"?
- [x] Eine gefundene Default Route wird ohne Kostenvergleich gewählt
- [ ] Es nimmt die billigste aller Routen
- [ ] Es sucht nur Default Routes
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir beliefern viele kleine Kunden in Süddeutschland aus Hamburg. Mal lohnt sich der Direktlauf, mal ein Umschlag in unserem Hub Nürnberg. Das System soll selbst entscheiden. Unsere Disponenten wollen bei Einzelfällen aber nur die Route festlegen und die Fahrten später bauen."
:::

:::solution Musterantwort
1. **Hub als Umschlagort:** Nürnberg als Umschlagort der Transportzone Süddeutschland (oder Hamburgs) zuordnen; Lanes Hamburg -> Nürnberg und Nürnberg -> Zone anlegen.
2. **Selbst entscheiden:** VSR-Optimierung - sie wählt Pooled Distribution, wenn sie günstiger ist, und legt dann eine FO zum Hub und eine ab dem Hub an. Default Routes ggf. auf "auch berücksichtigen" (billigste Route).
3. **Nur Route festlegen:** Transportvorschlag mit Übernahme "Save Route Only" - nur die FU-Stufen werden gespeichert, Frachtbelege später.
:::

# Quellen

- SAP Learning, Kurs S4TM2, Unit 6, Lektion "Plan via Hubs", gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "Transshipment Location", "Examples for the Transshipment Location", "Use of Default Routes in VSR Optimization", "Generation of Transportation Proposals", gelesen am 10.12.2026.

## Karte
Frage: Was entscheidet TM bei der Pooled Distribution?
Antwort: Ob direkte Lieferung per Komplettladung oder Konsolidierung über eine Pool-/Hub-Lokation günstiger ist.
Quelle: SAP Learning S4TM2 U6 L2

## Karte
Frage: Welche FOs legt VSR im Standardfall bei Pooled Distribution an?
Antwort: Eine FO zum Umschlagort und eine zweite FO ab dem Umschlagort.
Quelle: SAP Learning S4TM2 U6 L2

## Karte
Frage: Wofür nutzt man Umschlagorte?
Antwort: Zum Umladen zwischen Fahrzeugen, wenn Verkehrsmittel oder Carrier wechseln, sowie zum Konsolidieren und Dekonsolidieren.
Quelle: SAP-Hilfe "Transshipment Location"

## Karte
Frage: Wie definiert man einen Umschlagort?
Antwort: Lokation einer anderen Lokation oder einer Transportzone zuordnen (bei Zone für alle ihre Lokationen); nicht sich selbst.
Quelle: SAP-Hilfe "Transshipment Location"

## Karte
Frage: Was braucht man neben dem Umschlagort, damit A -> B -> C geplant werden kann?
Antwort: Transportation Lanes A -> B und B -> C.
Quelle: SAP-Hilfe "Transshipment Location"

## Karte
Frage: B ist Umschlagort für A, C für B. Warum geht A -> C -> D nicht?
Antwort: Weil C kein Umschlagort für A ist.
Quelle: SAP-Hilfe "Examples for the Transshipment Location"

## Karte
Frage: Welche vier Optionen gibt es für Default Routes in VSR?
Antwort: Nur Default Routes; bevorzugen (ohne Kostenvergleich); auch berücksichtigen (billigste Route); nicht berücksichtigen.
Quelle: SAP-Hilfe "Use of Default Routes in VSR Optimization"

## Karte
Frage: Welche Präferenzen kann man für einen Transportvorschlag gewichten?
Antwort: Routen-, Carrier-, Abfahrtsdatumsvariation, Zeitrelevanz, Kostenvarianz; Gewicht none, low, medium, high.
Quelle: SAP Learning S4TM2 U6 L2

## Karte
Frage: Welche Übernahmeoptionen gibt es für einen Transportvorschlag?
Antwort: Save Route Only (nur FU-Stufen), Save Route and Freight Documents (Stufen und Frachtbelege), Not Defined (fallweise).
Quelle: SAP Learning S4TM2 U6 L2

## Karte
Frage: Wie startet man einen Transportvorschlag aus der Forwarding Order?
Antwort: Stages > Actual Route > Define Route.
Quelle: SAP Learning S4TM2 U6 L2

## Karte
Frage: Welche Zeitfenster nutzt ein Transportvorschlag für eine Container-Unit ohne eigene Fenster?
Antwort: Die Zeitfenster der zugeordneten FUs.
Quelle: SAP-Hilfe "Generation of Transportation Proposals"
