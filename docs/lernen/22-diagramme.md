# 22 - Ablaufdiagramme im Lektionstext

Ziel: In Lektionen (und Karten) einfache Ablaufdiagramme zeigen, die auf dem Handy sauber aussehen,
offline funktionieren und keinen Bildspeicher brauchen.

## Schreiben

Ein Codeblock mit der Sprache `diagram`:

````
```diagram
Auftrag : SD oder MM | Lieferung : LE
Freight Unit : nach Freight-Unit-Building-Regel
> manuell oder Optimierer
Freight Order | Freight Booking
```
````

| Zeichen | Bedeutung |
|---|---|
| eine Zeile | ein Schritt; zwischen zwei Schritten steht immer ein Pfeil nach unten |
| ` \| ` (mit Leerzeichen) | Kaesten nebeneinander im selben Schritt |
| ` : ` (mit Leerzeichen) | kleine graue Notiz unter dem Titel im Kasten |
| `> Text` | Beschriftung des Pfeils, der zum naechsten Schritt fuehrt |
| `**fett**`, `` `Code` `` | wie im uebrigen Text |

Die Leerzeichen um `|` und `:` sind Absicht: SAP-Namen wie `/SCMTMS/IF_TOR_C=>SC_NODE` oder `A|B` ohne
Leerzeichen bleiben so ein einziger Titel.

## Dateien

| Datei | Aufgabe |
|---|---|
| `frontend/src/features/flashcards/study/diagram.ts` | Text -> Schritte und Kaesten (`parseDiagram`), Diagramm als Satz (`diagramToPlain`) |
| `frontend/src/features/flashcards/study/rich-text.ts` | erkennt ```` ```diagram ```` als eigenen Block `diagram` |
| `frontend/src/features/flashcards/components/diagram-view.tsx` | zeichnet Kaesten und Pfeile |
| `frontend/src/features/flashcards/components/rich-text.tsx` | ruft `DiagramView` fuer den Block auf |
| `frontend/src/features/flashcards/study/diagram.test.ts` | 5 Tests |

## So funktioniert es

**Lesen.** `parseRichText` findet Codebloecke wie bisher. Steht nach den drei Backticks `diagram`, liest
`parseDiagram` den Inhalt: Leerzeilen fallen weg, `>`-Zeilen merken sich die Pfeilbeschriftung, jede andere
Zeile wird an ` | ` in Kaesten geteilt und jeder Kasten an ` : ` in Titel und Notiz. Ein Diagramm ohne
einen einzigen Schritt bleibt ein normaler Codeblock (statt einer leeren Flaeche).

**Zeichnen.** Bewusst ohne SVG, nur mit `View` und `Text`:
- Kaesten eines Schritts stehen in einer Zeile und sind gleich breit (`flex: 1`); langer Text bricht um.
- Der Pfeil ist das Zeichen `↓`, mittig zwischen zwei gleich breiten Haelften. Die Beschriftung steht in der
  rechten Haelfte und bricht dort um, damit sie nicht aus dem Bildschirm laeuft.
- Farben aus der Palette (`surface`, `border`, `text`, `textSecondary`) - hell und dunkel passen automatisch.
Vorteil gegenueber SVG: Groesse und Umbruch rechnet React Native selbst, auch bei grosser Systemschrift.

**Bildschirmleser.** Das ganze Diagramm ist ein Element mit `role="img"`; vorgelesen wird
`diagramToPlain`, z. B. "Auftrag (SD oder MM) / Lieferung (LE) -> Freight Unit (...) -> ...".

**Alte App-Versionen** kennen den Block nicht und zeigen ihn als Codeblock - der Text bleibt lesbar.

## Grenzen

- Nur Ablaeufe von oben nach unten; keine Verzweigung, die wieder zusammenlaeuft, keine Pfeile seitwaerts.
- Bilder (z. B. Screenshots aus U20) sind ein eigener, spaeterer Baustein.
