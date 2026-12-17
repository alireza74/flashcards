---
bereich: SAP TM > Prozess
lektion: P065 Ratentabellen 1
nummer: P065
stufe: 3
quellen: SAP Learning S4TM3 U2 L4 "Maintaining Rate Tables"; S48600 U8 L1; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du erklären, was eine Rate Table ist, wie Rate Table Templates helfen, Definition und Pflege trennen und die Tabs einer Rate Table mit ihren wichtigsten Feldern beschreiben.

# Was eine Rate Table ist

Eine **Rate Table** ist eine Preisliste für Transportleistungen. Die Preise (Raten) stehen je Gültigkeitszeitraum darin. Sie ist ein eigenes Business Object (`/SCMTMS/TC_RATES`) und kann in mehreren Calculation Sheets verwendet werden.

Beispiele für Raten: nach Gewicht oder Volumen, Entfernung, von Ort zu Ort oder Postleitzahl zu Postleitzahl, nach Containertyp oder Packklasse, Handling-Kosten wie Terminal Handling, Laden und Entladen oder Dokumente.

:::pitfall 14 Dimensionen
Eine Rate Table kann bis zu **14 Dimensionen** haben, SAP empfiehlt das aber nicht. Weniger Dimensionen erreicht man z. B. mit einer **Rate Table Determination Rule**, die für die aktuelle Charge-Zeile die passende Rate Table bestimmt.
:::

Anlegen kann man eine Rate Table von Hand, über ein Rate Table Template oder (bei großen Tabellen) über Excel.

# Rate Table Templates

Ein **Rate Table Template** gibt Scales, Calculation Rules und Gültigkeiten vor. Wie bei Scale Templates (P063) gibt es zwei Wege:

| | Customizing | Stammdaten |
|---|---|---|
| Transport | transportierbar | nicht transportierbar |
| Berechtigung | Customizing-Berechtigung | auch ohne |
| Zusätzlich | | Scale Items und Werte nicht-numerischer Scales |

Customizing: Transportation Management > Basic Functions > Charge Calculation > Basic Settings > Templates > **Define Rate Table Templates**

Pflichtangaben im Customizing:

- **Template:** Name, Charge Type (oder mehrere Charge Types erlauben), Charge Usage, Währung
- **Scales des Templates:** Dimension Number (Reihenfolge der Eingabe-Scales), Scale Template, Calculation Base Code
- **Calculation Rule** (optional): Calculation Base, Mengeneinheit, Menge

# Definition und Pflege

Fiori Launchpad, Bereich Charge Management:

| App | Zweck |
|---|---|
| **Create Rate Table Definition** | Rate Table mit Scales definieren |
| **Maintain Rate Table** | Raten pflegen; keine Scale-Definition |

So können verschiedene Nutzer die Struktur festlegen bzw. die Preise pflegen.

# Aufbau einer Rate Table

```diagram
General Data : ID, Charge Usage, Charge Type
Scales : Dimensionen, Calculation Base, Min/Max
Dates and Values : Gültigkeit, Rundung
Calculation Rules : womit die Rate multipliziert wird
```

**General Data**

- **Rate Table:** eindeutige ID, sonst drohen inkonsistente Raten.
- **Charge Usage:** Kosten für den Kunden oder Kosten, die der Frachtführer berechnet. Forwarding Agreement, Freight Agreement und Calculation Sheet haben dasselbe Attribut.
- **Charge Type:** TM ordnet die Rate Table einer Zeile im Calculation Sheet nur zu, wenn der Charge Type gleich ist.

**Scales**

- **Dimension:** je Kriterium, nach dem die Rate gesucht wird, z. B. Zielort und Gewicht.
- **Scale** und **Calculation Base** je Dimension.
- **Minimum / Maximum Value:** TM multipliziert die gefundene Rate nach der Calculation Rule. Liegt das Ergebnis unter dem Minimum oder über dem Maximum, wird Minimum bzw. Maximum berechnet.
- **Rel. Calc. Method:** die Rate Table ist für eine spezielle Berechnungsmethode wie Break Weight oder Clipping gedacht; eine Charge-Zeile mit dieser Methode nimmt nur so markierte Rate Tables.

**Dates and Values:** Valid From / Valid To und Rounding Profile für den berechneten Betrag.

**Calculation Rules:** Werte, mit denen die Einzelrate multipliziert wird; bei mehreren Regeln mit jeder davon.

:::important Relative Scale
Ist eine **relative** Scale unter den Dimensionen, muss bei mindestens einer Calculation Rule **Relative Scale Items Only** angekreuzt sein.
:::

# Raten erfassen

Einzeln im System oder über Excel. Empfohlener Ablauf:

1. Leere Rate Table in TM anlegen.
2. Als xlsx herunterladen.
3. Raten in Excel pflegen.
4. Speichern und in TM hochladen.

Mehr zu Excel, Massenpflege und Genehmigung folgt in P066.

# Quiz

:::quiz
Frage: Wann ordnet TM eine Rate Table einer Zeile im Calculation Sheet zu?
- [x] wenn der Charge Type gleich ist
- [ ] wenn die Währung gleich ist
- [ ] immer, wenn sie gültig ist
:::

:::quiz
Frage: Was kann man in der App Maintain Rate Table nicht?
- [ ] Raten ändern
- [x] Scales definieren
- [ ] Gültigkeiten sehen
:::

:::quiz
Frage: Was passiert, wenn das Ergebnis unter dem Minimum Value liegt?
- [ ] Die Zeile wird nicht berechnet
- [x] TM berechnet den Minimum Value
- [ ] TM meldet einen Fehler
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir haben für jeden Frachtführer Raten nach Zielzone und Gewicht, mit einer Mindestfracht. Die Struktur soll der Key User festlegen, die Preise pflegt das Einkaufsteam in Excel. Neue Tabellen sollen immer gleich aussehen."
:::

:::solution Musterantwort
1. **Vorlage:** Rate Table Template mit Charge Type, Charge Usage, Währung und zwei Scales (Zielzone, Gewicht) samt Calculation Base; im Customizing, wenn es transportiert werden soll.
2. **Definition:** Key User nutzt Create Rate Table Definition (Scales, Calculation Base, Minimum Value).
3. **Pflege:** Einkauf nutzt Maintain Rate Table (ohne Scale-Definition); leere Tabelle als xlsx laden, in Excel pflegen, hochladen.
4. **Mindestfracht:** Minimum Value im Tab Scales.
5. **Gewicht relativ:** bei einer Calculation Rule Relative Scale Items Only ankreuzen.
6. **Zuordnung:** Charge Type der Rate Table muss zur Zeile im Calculation Sheet passen.
:::

# Quellen

- SAP Learning S4TM3, Unit 2 "Maintaining Rate Tables" (erster Teil), gelesen am 11.12.2026.
- SAP Learning S48600, Unit 8 "Managing Charge Calculation Master Data", gelesen am 11.12.2026.
- U20 Mandant 510: BO `/SCMTMS/TC_RATES` in `/BOBF/OBM_OBJ`, geprüft am 11.12.2026.

## Karte
Frage: Was ist eine Rate Table in TM?
Antwort: Eine Preisliste für Transportleistungen mit Raten je Gültigkeitszeitraum.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Welches Business Object steht hinter der Rate Table?
Antwort: `/SCMTMS/TC_RATES`
Quelle: SAP Learning S4TM3 U2 L4; U20 Mandant 510 (`/BOBF/OBM_OBJ`)

## Karte
Frage: Wie viele Dimensionen kann eine Rate Table höchstens haben?
Antwort: 14
Erklärung: SAP empfiehlt das nicht; weniger Dimensionen z. B. mit einer Rate Table Determination Rule.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Wozu dient eine Rate Table Determination Rule?
Antwort: Sie bestimmt, welche Rate Table für die aktuelle Charge-Zeile genommen wird, und spart so Dimensionen.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Wo pflegt man Rate Table Templates im Customizing?
Antwort: Transportation Management > Basic Functions > Charge Calculation > Basic Settings > Templates > Define Rate Table Templates
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Welche 4 Pflichtangaben hat ein Rate Table Template im Customizing?
Antwort:
- Name des Templates
- Charge Type (oder mehrere erlauben)
- Charge Usage
- Währung
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Worin unterscheiden sich die Apps Create Rate Table Definition und Maintain Rate Table?
Antwort:
- Create Rate Table Definition: Rate Table mit Scales definieren
- Maintain Rate Table: Raten pflegen, keine Scale-Definition
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Welche 4 Tabs hat eine Rate Table?
Antwort:
- General Data
- Scales
- Dates and Values
- Calculation Rules
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Was legt die Charge Usage einer Rate Table fest?
Antwort: Ob sie Kosten für den Kunden berechnet oder Kosten, die der Frachtführer in Rechnung stellt.
Erklärung: Forwarding Agreement, Freight Agreement und Calculation Sheet haben dasselbe Attribut.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Wann ordnet TM eine Rate Table einer Zeile im Calculation Sheet zu?
Antwort: Nur wenn der Charge Type übereinstimmt.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Was bewirken Minimum Value und Maximum Value im Tab Scales?
Antwort: Liegt der berechnete Betrag darunter bzw. darüber, berechnet TM den Minimum- bzw. Maximum-Wert.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Was bedeutet das Kennzeichen Rel. Calc. Method an einer Rate Table?
Antwort: Die Rate Table ist für eine spezielle Berechnungsmethode wie Break Weight oder Clipping vorgesehen; Charge-Zeilen mit dieser Methode nehmen nur so markierte Rate Tables.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: Was muss man in den Calculation Rules beachten, wenn eine relative Scale unter den Dimensionen ist?
Antwort: Bei mindestens einer Calculation Rule muss Relative Scale Items Only angekreuzt sein.
Quelle: SAP Learning S4TM3 U2 L4

## Karte
Frage: In welchen 4 Schritten pflegt man Raten empfohlen über Excel?
Antwort:
1. Leere Rate Table in TM anlegen
2. Als xlsx herunterladen
3. Raten in Excel pflegen
4. Speichern und hochladen
Quelle: SAP Learning S4TM3 U2 L4
