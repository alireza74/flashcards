---
bereich: SAP TM > Prozess
lektion: P044 Ladeplanung
nummer: P044
stufe: 3
quellen: SAP Learning S48600 U6 L5 "Planning Loads", S4TM2 U7 L2 "Load Planning"; SAP-Hilfe 2025 FPS02 "Explanation Tool"
---

# Lernziel

Nach dieser Lektion kannst du erklären, was Ladeplanung in TM berechnet, welche Stammdaten und Einstellungen sie braucht, was ein Ladeplan zeigt und wie sich Ladekonsolidierung davon unterscheidet.

# Wozu Ladeplanung

Kursszenario: Eine Disponentin plant täglich Hunderte Straßen-FOs. Bisher verglich das System nur Gesamtgewicht und -volumen von Ladung und Lkw. Trotzdem blieb Ware im Lager stehen, weil z. B. die **Achslastverteilung** nicht gepasst hätte. Gebraucht wird ein Ladeplan nach Gewicht, Abmessungen, Stapelbarkeit, Achslast und weiteren Regeln - als Anleitung für das Beladen im Lager.

**Wo:** im Transportation Cockpit oder direkt in **Straßen-FO**, **Trailer Unit** oder **Container Unit**. Geplant wird auf Ebene der **Belegpositionen**.

**Was:** Laderaum von Kofferaufbau-Lkw, Anhängern, Sattelaufliegern und Containern.

:::pitfall
Ladeplanung liefert eine **Näherung**, wie der Laderaum unter Beachtung von maximaler Achslast und Höchstgewicht genutzt werden kann. Grundlage sind die Ressourcen-Stammdaten. Das Ergebnis muss man prüfen.
:::

# VSR oder Ladeoptimierung

| | Kapazität |
|---|---|
| VSR | eindimensional, z. B. Volumen oder Masse; bis zu acht Dimensionen |
| VSO (Ladeoptimierung) | dreidimensional, z. B. Paletten- oder Kistengröße; visuell |

Automatische Ladeplanung heißt **Ladeoptimierung**. Sie beachtet Höhe, Breite, Länge und Gewicht des Laderaums, bei Fahrzeugen mit zwei Achsgruppen auch die maximale Achslast. Anhänger und Auflieger können ein **Split Deck** haben (zwei Decks). Bei Containern zählen zusätzlich Gesamt- und Leergewicht.

# Stammdaten

In der Fahrzeugressource (Tab Physical Properties). Ohne Abmessungen keine Ladeplanung.

- **Kapazität:** Masse (zulässiges Gesamtgewicht), Innenlänge, Innenbreite, Innenhöhe
- **Physische Eigenschaften:** Leergewicht, Cargo Body Distance (Front bis Laderaumbeginn)
- **Achsgruppe:** Achstyp (single, tandem, triple ...), Abstand Front bis Achsgruppe, Abstand zwischen Achsen, Max-Gewicht und Leergewicht je Gruppe
- beim Auflieger zusätzlich King Pin Distance und Split Deck Position, beim Lkw Connector Distance

Abmessungen der Ware kommen aus den Belegpositionen der FU: Länge, Höhe, Breite, Bruttogewicht.

# Load Planning Settings

Sie stehen im **Planungsprofil**; über das Planungsprofil im FO-Typ kann jeder FO-Typ eigene Einstellungen haben. Inhalt:

- **Strategie** (Process-Controller-Strategie: Folge von Methoden, Standard- und eigene Logik kombinierbar)
- **Laufzeit** der Optimierung
- **Regeln** mit Priorität und Parametern, einzeln aktiv oder inaktiv

Regelarten: für alle Ressourcentypen, nur Kofferaufbau-Lkw, nur Anhänger/Auflieger, nur Oberdeck von Doppelstock-Anhängern (Unter- und Oberdeck können verschiedene Regeln haben).

Beispiele für Regeln:

- Stapelhöhe in Fahrtrichtung aufsteigend bzw. absteigend
- maximale Höhendifferenz benachbarter Stacks, innerhalb einer Row, innerhalb einer Line
- Strafe für nicht ladbare Pakete nach Gewicht bzw. Gewicht mal Volumen
- Pakete mit hoher Dichte unten im Stack

# Stack, Row, Line

- **Stack:** Pakete übereinander
- **Row:** Pakete nebeneinander von links nach rechts; die erste Row liegt am Anfang des Laderaums
- **Line:** Pakete hintereinander von vorn nach hinten; die erste Line liegt links in Fahrtrichtung

# Der Ladeplan

Je Position: Ressource, Position in der Ressource, **Ladefolge**, Row/Stack/Level, Bruttogewicht, Höhe/Breite/Länge, Stapelbarkeit.

Statistik und Lastverteilung: Anzahl geladener Positionen, Volumenauslastung in %, genutzte Fläche Unter- und Oberdeck, **Max- gegen Ist-Gewicht je Achsgruppe**, maximale gegen aktuelle Anhängelast. Die Lastverteilung belegt, dass der Plan die gesetzlichen Vorgaben erfüllt.

Anzeige als **3D-** oder **Tabellen-Ladeplan**; im 3D-Plan Objekte, Rows, Columns, Stacks aus- und einblenden, färben, Gitterlinien zeigen, Ansicht drehen.

**Manuell anpassen:** im 3D-Plan über Toolbar oder Tastatur verschieben; Status und Achslast passen sich an. Voraussetzung im Customizing *Basic Functions > Load Planning > Define Layouts for 3D Load Plan*: **Activate Manual Load Planning**; dort auch Tastenbelegung und Schrittweite.

# Im Cockpit

Im Cockpit FO markieren, Tab **Load Plan** öffnen, Button **Load Planning** starten. Nur **Hauptpositionen** zählen: bei einer Palette mit Produkten als Unterpositionen nur die Palette; bei Multi-Items die Ebene darunter. Die Ergebnisse der Ladeoptimierung zeigt auch das Explanation Tool (Position, Stack, Level, Row je Paket, Achslast je Achsgruppe).

# Ladekonsolidierung

Bei der Ladeplanung steht schon fest, **welches** Fahrzeug die Pakete bekommt; es geht nur um die Platzierung. **Load Consolidation** löst beides: Pakete auf **mehrere** Lkw, Anhänger oder Container verteilen und darin platzieren.

- automatische Zuordnung von FUs zu Ressourcentypen und Anzahl benötigter Ressourcen
- für den Hauptlauf ohne Routingentscheidung
- alternative Typen (z. B. 20 ft, 40 ft, 40 ft High Cube), maximale Anzahl Instanzen
- Kostenminimum über Fixkosten je Instanz
- Inkompatibilitäten FU-Ressourcentyp (z. B. Temperatur) und FU-FU (z. B. Gefahrgut)
- exakter Ladeplan wie bei der Ladeplanung

# Quiz

:::quiz
Frage: In welchen Belegen kann man direkt Ladeplanung ausführen?
- [x] Straßen-FO, Trailer Unit, Container Unit
- [ ] Forwarding Order, FU, Freight Booking
- [ ] Nur im Transportation Cockpit
:::

:::quiz
Frage: Was unterscheidet Load Consolidation von Ladeplanung?
- [ ] Sie beachtet keine Achslasten
- [x] Sie verteilt Pakete zusätzlich auf mehrere Ressourcen
- [ ] Sie plant auch das Routing
:::

# Szenario-Übung

:::exam Kundenfrage
"Unsere Lkw werden laut System nie überladen, trotzdem schickt uns die Polizei Bußgelder wegen Achslast. Außerdem sollen schwere Paletten unten stehen, und unsere Verlader wollen am Bildschirm sehen, wo welche Palette hinkommt. Für Überseecontainer wollen wir wissen, wie viele 20- oder 40-Fuß-Container wir brauchen."
:::

:::solution Musterantwort
1. **Achslast:** Ladeplanung nutzen; dafür in der Fahrzeugressource Innenmaße, Leergewicht, Cargo Body Distance und Achsgruppen (Abstand, Max- und Leergewicht je Gruppe) pflegen. Der Ladeplan zeigt Max- gegen Ist-Gewicht je Achsgruppe. Ergebnis ist eine Näherung und muss geprüft werden.
2. **Schwere Paletten unten:** Regel "hohe Dichte unten im Stack" in den Load Planning Settings aktivieren und priorisieren; Settings im Planungsprofil, ggf. je FO-Typ.
3. **Für die Verlader:** 3D-Ladeplan mit Ladefolge und Row/Stack/Level je Position; manuelle Korrektur mit Activate Manual Load Planning.
4. **Container:** Load Consolidation mit alternativen Typen (20 ft, 40 ft, 40 ft HC), Fixkosten je Instanz und max. Anzahl - ermittelt Anzahl und Belegung.
:::

# Quellen

- SAP Learning, Kurs S48600, Unit 6, Lektion "Planning Loads", gelesen am 10.12.2026.
- SAP Learning, Kurs S4TM2, Unit 7, Lektion "Load Planning", gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "Explanation Tool", gelesen am 10.12.2026.

## Karte
Frage: Wo kann man in TM Ladeplanung ausführen, und auf welcher Ebene?
Antwort: Im Transportation Cockpit oder in Straßen-FO, Trailer Unit, Container Unit; auf Ebene der Belegpositionen.
Quelle: SAP Learning S48600 U6 L5

## Karte
Frage: Was beachtet die Ladeoptimierung?
Antwort: Höhe, Breite, Länge und Gewicht des Laderaums; bei Fahrzeugen mit zwei Achsgruppen die maximale Achslast.
Quelle: SAP Learning S4TM2 U7 L2

## Karte
Frage: Wie unterscheidet sich die Kapazitätssicht von VSR und VSO?
Antwort: VSR: eindimensional (Volumen, Masse), bis acht Dimensionen. VSO: dreidimensional (Paletten-/Kistengröße), visuell.
Quelle: SAP Learning S4TM2 U7 L2

## Karte
Frage: Welche Achsgruppen-Daten braucht die Ladeplanung im Ressourcenstamm?
Antwort: Achstyp, Abstand Front bis Achsgruppe, Abstand zwischen Achsen, Max-Gewicht und Leergewicht je Gruppe.
Quelle: SAP Learning S48600 U6 L5

## Karte
Frage: Was ist die Cargo Body Distance?
Antwort: Der Abstand von der Fahrzeugfront bis zum Beginn des Laderaums.
Quelle: SAP Learning S4TM2 U7 L2

## Karte
Frage: Was enthalten die Load Planning Settings, und wo sind sie zugeordnet?
Antwort: Strategie, Laufzeit, Regeln mit Priorität und Parametern; im Planungsprofil (über den FO-Typ je FO-Typ verschieden).
Quelle: SAP Learning S4TM2 U7 L2

## Karte
Frage: Nenne drei Regeln der Ladeplanung.
Antwort: Z. B. Stapelhöhe in Fahrtrichtung auf-/absteigend, max. Höhendifferenz benachbarter Stacks, hohe Dichte unten im Stack.
Quelle: SAP Learning S4TM2 U7 L2

## Karte
Frage: Was bedeuten Stack, Row und Line?
Antwort: Stack: übereinander. Row: nebeneinander links-rechts (erste Row am Laderaumanfang). Line: hintereinander (erste Line links in Fahrtrichtung).
Quelle: SAP Learning S4TM2 U7 L2

## Karte
Frage: Welche Positionsdaten zeigt der Ladeplan?
Antwort: Ressource, Position, Ladefolge, Row/Stack/Level, Bruttogewicht, Abmessungen, Stapelbarkeit.
Quelle: SAP Learning S48600 U6 L5

## Karte
Frage: Was braucht man, um den 3D-Ladeplan manuell zu ändern?
Antwort: Activate Manual Load Planning in Customizing Basic Functions > Load Planning > Define Layouts for 3D Load Plan (dort auch Tasten und Schrittweite).
Quelle: SAP Learning S48600 U6 L5

## Karte
Frage: Welche Positionen einer FO berücksichtigt die Ladeplanung im Cockpit?
Antwort: Nur Hauptpositionen (z. B. die Palette, nicht ihre Produkte); bei Multi-Items die Ebene darunter.
Quelle: SAP Learning S48600 U6 L5

## Karte
Frage: Was leistet Load Consolidation zusätzlich zur Ladeplanung?
Antwort: Verteilt Pakete auf mehrere Ressourcen(-typen), ermittelt deren Anzahl über Fixkosten je Instanz, beachtet Inkompatibilitäten und liefert exakte Ladepläne.
Quelle: SAP Learning S48600 U6 L5

## Karte
Frage: Warum muss man das Ergebnis der Ladeplanung prüfen?
Antwort: Es ist nur eine Näherung auf Basis der Ressourcen-Stammdaten.
Quelle: SAP Learning S48600 U6 L5
