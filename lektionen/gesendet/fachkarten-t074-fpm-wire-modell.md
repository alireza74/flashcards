---
bereich: SAP TM > Technik > UI
lektion: T074 FPM: Wire-Modell
nummer: T074
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 5.1.3
---

# Lernziel

Du weißt, wozu das Wire-Modell im FPM dient, was ein Wire, ein Outport und eine Connector-Klasse sind und wie Tabbed Components mit einem Wire Plug verdrahtet werden.

# Wozu das Wire-Modell?

Mit dem **Wire-Modell** baut man eine lauffähige FPM-Anwendung rein per **Konfiguration**, höchstens mit wenig Coding. Hauptanwendungsfall sind Objektmodelle mit generischen Zugriffsschnittstellen wie **BOPF**.

Die Abhängigkeiten zwischen den UIBBs zur Laufzeit legen **Wires** fest. Das sind Konfigurationseinheiten, die auf wiederverwendbaren **Connector-Klassen** beruhen. Die Connector-Klasse implementiert, was die Abhängigkeit bedeutet.

# Wire und Outport

Ein Wire verbindet **zwei UIBBs**: Er bestimmt den Dateninhalt des **Ziel-UIBB** abhängig davon, wie der Benutzer den **Outport** des **Quell-UIBB** ändert.

Es gibt drei Outport-Arten: **Lead Selection**, **Selection** und **Collection**.

```diagram
Quell-UIBB : Liste der Forwarding-Order-Positionen
> Lead Selection ändert sich (Outport)
Wire : Connector-Klasse
Ziel-UIBB : Liste mit den Positionsdetails
```

# Was ein Objektmodell mitbringt

Anwendungsbereiche oder Objektmodelle haben eigene **Namensräume**, in denen ihre Connector-Klassen und Feeder-Modellklassen wiederverwendet werden. Typischerweise liefern sie außerdem eine **Transaction-Handler-Klasse**: Sie verwaltet Transaktionsereignisse wie `save`, `modify` und `check` sowie die globale Nachrichtenbehandlung.

# Wo werden Wires gepflegt?

Wires definiert man auf Ebene der **Floorplan-Konfiguration**. Je Modell-UIBB gibt man an:

- das Quell-UIBB mit seinem Outport,
- die Connector-Klasse,
- ggf. Connector-Parameter.

# Tabbed Components und Wire Plug

Modell-UIBBs in **Composite Components** (Tabbed Components) lassen sich ebenfalls verdrahten. Damit eine Tabbed Component besser wiederverwendbar ist, kann sie ein eigenes Wiring haben und ein Modell-UIBB als **Wire Plug** festlegen, meist das Master-UIBB. Der Wire Plug ist der Einstiegspunkt für das Wiring aus der umgebenden Floorplan-Komponente.

:::important Nur der Wire Plug ist von außen erreichbar
Ist für eine Tabbed Component ein Wire Plug konfiguriert, kann von außen nur dieses UIBB verdrahtet werden.
:::

Ein praktisches Beispiel (neuer Reiter aus einem Erweiterungs-Unterknoten) folgt in T081.

# Kurz prüfen

:::quiz
Frage: Was bestimmt ein Wire im FPM?
- [ ] die Reihenfolge der Feeder-Methoden im Event Loop
- [x] den Dateninhalt des Ziel-UIBB abhängig vom Outport des Quell-UIBB
- [ ] das Layout eines Form GUIBB
Erklärung: Ein Wire steuert die Laufzeit-Abhängigkeit zwischen zwei UIBBs.
:::

:::quiz
Frage: Auf welcher Ebene werden Wires definiert?
- [ ] in der Feeder-Klasse
- [ ] im BOPF-Modell
- [x] in der Floorplan-Konfiguration
:::

## Karte
Frage: Wozu dient das Wire-Modell im FPM?
Antwort: Eine lauffähige FPM-Anwendung rein per Konfiguration (oder mit minimalem Coding) zu bauen.
Erklärung: Hauptanwendungsfall sind Objektmodelle mit generischen Zugriffsschnittstellen wie BOPF.
Quelle: Enhancement Guide 5.1.3

## Karte
Frage: Was ist ein Wire im FPM?
Antwort: Eine Konfigurationseinheit, die die Laufzeit-Abhängigkeit zwischen zwei UIBBs festlegt: den Inhalt des Ziel-UIBB abhängig vom Outport des Quell-UIBB.
Quelle: Enhancement Guide 5.1.3

## Karte
Frage: Was implementiert eine Connector-Klasse im FPM-Wire-Modell?
Antwort: Die Semantik der Abhängigkeit, auf der ein Wire beruht; Connector-Klassen sind wiederverwendbar.
Quelle: Enhancement Guide 5.1.3

## Karte
Frage: Welche 3 Outport-Arten kennt das FPM-Wire-Modell?
Antwort:
- Lead Selection
- Selection
- Collection
Quelle: Enhancement Guide 5.1.3

## Karte
Frage: Welches Beispiel nennt der Enhancement Guide für einen Wire mit Lead Selection?
Antwort: Ändert sich die Lead Selection in einer Liste von Forwarding-Order-Positionen, ändert sich der Inhalt einer zweiten Liste mit den Positionsdetails.
Quelle: Enhancement Guide 5.1.3

## Karte
Frage: Welche Aufgaben hat eine Transaction-Handler-Klasse im FPM-Wire-Modell?
Antwort: Transaktionsereignisse wie `save`, `modify` und `check` sowie die globale Nachrichtenbehandlung verwalten.
Erklärung: Das Objektmodell (z. B. BOPF) liefert sie typischerweise mit.
Quelle: Enhancement Guide 5.1.3

## Karte
Frage: Was wird in einem Namensraum eines Objektmodells im FPM-Wire-Modell wiederverwendet?
Antwort: Die Connector-Klassen und die Feeder-Modellklassen des Objektmodells.
Quelle: Enhancement Guide 5.1.3

## Karte
Frage: Wo werden FPM-Wires definiert?
Antwort: Auf Ebene der Floorplan-Konfiguration.
Quelle: Enhancement Guide 5.1.3

## Karte
Frage: Welche 3 Angaben pflegt man für einen Wire zu einem Modell-UIBB?
Antwort:
- Quell-UIBB mit Outport
- Connector-Klasse
- ggf. Connector-Parameter
Quelle: Enhancement Guide 5.1.3

## Karte
Frage: Was ist ein Wire Plug in einer Tabbed Component?
Antwort: Ein Modell-UIBB (meist das Master-UIBB), das Einstiegspunkt für das Wiring aus der umgebenden Floorplan-Komponente ist.
Erklärung: Es dient der besseren Wiederverwendung von Tabbed Components mit eigenem Wiring.
Quelle: Enhancement Guide 5.1.3

## Karte
Frage: Welches UIBB einer Tabbed Component kann von außen verdrahtet werden, wenn ein Wire Plug konfiguriert ist?
Antwort: Nur das Wire-Plug-UIBB.
Quelle: Enhancement Guide 5.1.3
