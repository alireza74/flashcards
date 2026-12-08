---
bereich: SAP TM > Prozess
lektion: P011 Transportnetz im Überblick
nummer: P011
stufe: 1
quellen: SAP Learning S48600 U3 L1 "Understanding Transportation Networks"; SAP Learning S4TM2 U2 L2 "Transportation Network"; U20 Mandant 510 (Domäne /SAPAPO/C_LOCTYPE, Programm /SCMTMS/FIND_TN_PATH, Transaktionen /SCMTMS/WD82V, /SCMTMS/WD82W)
---

# Lernziel

Nach dieser Lektion kannst du die Bausteine des Transportnetzes nennen und erklären, wie man mit Transportnetz-Cockpit und Path Finder prüft, ob das Netz richtig gepflegt ist.

# Wozu ein Transportnetz?

Das **Transportnetz** beschreibt, welche Orte **direkt erreichbar** sind und wo umgeladen werden kann. Es ist die Grundlage der Planung: Die Planungsalgorithmen suchen darin den besten Weg, wählen Routen und passende Frachtführer. Dabei spielen auch Fracht- und Speditionsvereinbarungen eine Rolle, deren Tarife an Trade Lanes hängen.

# Die Bausteine

| Baustein | Was er abbildet | Vertieft in |
|---|---|---|
| Lokation | Start- und Zielpunkte, die Grundbausteine | P012 |
| Transportzone | fasst mehrere Lokationen zusammen | P013 |
| Transportation Lane | direkte Verbindung zwischen Lokationen und/oder Zonen | P014 |
| Umschlaglokation | Ort zum Umladen von einem Transport auf einen anderen | P012 |
| Standardroute | fester Weg über eine Folge von Stopps | P015 |
| Fahrplan (Schedule) | wiederkehrende Route mit festen Tagen und Zeiten | P015 |
| Trade Lane | zusätzliche Dimension für Geschäftsbeziehungen zu Kunden und Frachtführern | P014 |

```diagram
Lokation A | Lokation B : Start und Ziel
> gruppiert in
Transportzone : z. B. Postleitzahlgebiet
> verbunden durch
Transportation Lane : je Transportmittel, nur eine Richtung
> bei Wechsel von Transportmittel oder Frachtführer
Umschlaglokation : z. B. Hafen, Lkw - Schiff - Lkw
```

:::important
Eine **Umschlaglokation** braucht man, wenn auf dem Weg das Transportmittel oder der Frachtführer wechselt, zum Beispiel Lkw - Schiff - Lkw. Auch zum Konsolidieren und Dekonsolidieren von Sendungen.
:::

# Lokationstypen

In S/4HANA werden Werke, Geschäftspartner und Versandstellen als Lokationen mit einem **Lokationstyp** abgebildet. Lokationen entstehen bei Bedarf automatisch oder per Report.

| Typ | Text in U20 | Entsteht aus |
|---|---|---|
| `1001` | Produktionswerk | Werk |
| `1002` | Distributionszentrum | Werk |
| `1003` | Versandstelle | Versandstelle |
| `1021` | Geschäftspartner | Kunde, Lieferant |
| `1100` | Hafen | - |
| `1110` | Flughafen | - |
| `1120` | Bahnhof | - |
| `1170` | Lager | - |

# Prüfen, ob das Netz stimmt

## Transportnetz-Cockpit

Das **Transportnetz-Cockpit** zeigt die Stammdaten des Netzes auf einer **Karte**: Lokationen, Transportzonen, Transportation Lanes, Trade Lanes, Fahrpläne, Standardrouten, Verbindungen und Geschäftspartnernetze.

## Path Finder

Der **Path Finder** sucht Teilstrecken im Netz und berücksichtigt dabei Lokationen, Umschlaglokationen, Transportation Lanes, Fahrpläne und Transportzonen. So sieht man schnell, ob zwischen zwei Lokationen eine Verbindung existiert - also ob die Stammdaten richtig gepflegt sind.

- Aufruf im Transportnetz-Cockpit: Kontextmenü einer Lokation > **Find Path To Location**.
- Aufruf in der Oberfläche **Transportvorschläge**: Verbindungen auf der Karte ein- und ausblenden.
- Das Ergebnis erscheint auf der Karte; die **Farbe** zeigt, ob eine gültige Lane oder ein gültiger Fahrplan existiert.

:::pitfall
Der Path Finder berücksichtigt **keine Inkompatibilitäten**. Er sagt nur, ob ein Weg im Netz existiert - nicht, ob die Planung ihn auch nehmen darf.
:::

Daneben gibt es den Report **`/SCMTMS/FIND_TN_PATH`** ("Transportnetzstrecke suchen"). Eingabe: Start- und Ziellokation. Er listet je Abschnitt, ob eine gültige Verbindung besteht. Grenzen laut Kurs: keine Suche in einem Zeitraum (Gültigkeit), keine Filter nach Verkehrsträger oder Transportmittel, keine Inkompatibilitäten.

# Im System

In U20 (Mandant 510):

- `/SCMTMS/WD82V` "Transportnetz-Cockpit" starten und eine Lokation auf der Karte suchen.
- `/SCMTMS/WD82W` "Transportnetz": der Arbeitsvorrat für die Netz-Stammdaten.
- `SE38`: Report `/SCMTMS/FIND_TN_PATH` mit zwei Lokationen ausführen.

# Quiz

:::quiz
Frage: Welcher Baustein verbindet zwei Lokationen oder Zonen **direkt**?
- [ ] Trade Lane
- [x] Transportation Lane
- [ ] Transportzone
:::

:::quiz
Frage: Was berücksichtigt der **Path Finder** nicht?
- [ ] Umschlaglokationen
- [ ] Fahrpläne
- [x] Inkompatibilitäten
:::

:::quiz
Frage: Welchen Lokationstyp bekommt eine **Versandstelle**?
- [ ] `1001`
- [x] `1003`
- [ ] `1021`
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Die automatische Planung findet für Sendungen von unserem Werk in Hamburg nach Shanghai keinen Weg. Wie finden wir heraus, ob unser Transportnetz falsch gepflegt ist?"
:::

:::solution Musterantwort
1. **Bausteine prüfen:** Gibt es Lokationen für Werk, Hafen Hamburg, Hafen Shanghai und Ziel? Sind die Häfen als **Umschlaglokationen** zugeordnet (Lkw - Schiff - Lkw)?
2. **Verbindungen prüfen:** Gibt es für jede Teilstrecke eine **Transportation Lane** (oder Fahrplan) mit passendem Transportmittel? Lanes gelten nur in eine Richtung.
3. **Path Finder** nutzen: im Transportnetz-Cockpit (`/SCMTMS/WD82V`) über das Kontextmenü der Startlokation oder mit Report `/SCMTMS/FIND_TN_PATH`. Die Farbe bzw. das Ergebnis zeigt je Abschnitt, ob eine gültige Verbindung existiert.
4. **Wenn der Path Finder einen Weg findet, die Planung aber nicht:** Inkompatibilitäten und Gültigkeitszeiträume prüfen - die berücksichtigt der Path Finder nicht.
:::

# Quellen

- [SAP Learning S48600 U3 L1: Understanding Transportation Networks](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/understanding-transportation-networks_e0620c40-6ad0-4d3b-ba40-231906b6182c)
- [SAP Learning S4TM2 U2 L2: Transportation Network](https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/transportation-network)
- U20 Mandant 510, gesehen am 03.12.2026: Lokationstypen (Domäne `/SAPAPO/C_LOCTYPE`), Programm `/SCMTMS/FIND_TN_PATH`, Transaktionstexte `/SCMTMS/WD82V`, `/SCMTMS/WD82W` (`TSTCT`).

## Karte
Frage: Was beschreibt das **Transportnetz** in TM?
Antwort: Welche Lokationen direkt erreichbar sind und wo umgeladen werden kann - die Grundlage, auf der die Planung den besten Weg sucht.
Quelle: SAP Learning S48600 U3 L1

## Karte
Frage: Nenne die Bausteine des Transportnetzes.
Antwort: Lokationen, Transportzonen, Transportation Lanes, Umschlaglokationen, Standardrouten, Fahrpläne, Trade Lanes.
Quelle: SAP Learning S48600 U3 L1

## Karte
Frage: Wofür braucht man eine **Umschlaglokation**?
Antwort: Zum Umladen von einem Transport auf einen anderen, wenn Transportmittel oder Frachtführer wechseln (z. B. Lkw - Schiff - Lkw), und zum Konsolidieren/Dekonsolidieren.
Quelle: SAP Learning S4TM2 U2 L2

## Karte
Frage: Was ist der Unterschied zwischen **Standardroute** und **Fahrplan**?
Antwort:
- Standardroute: fester Weg über eine Folge von Stopps
- Fahrplan: wiederkehrende Route mit festen Tagen und Zeiten
Quelle: SAP Learning S48600 U3 L1

## Karte
Frage: Welche Lokationstypen bekommen Werk, Versandstelle und Geschäftspartner?
Antwort:
- Werk: `1001` Produktionswerk oder `1002` Distributionszentrum
- Versandstelle: `1003`
- Geschäftspartner: `1021`
Quelle: SAP Learning S4TM2 U2 L2; U20 Domäne `/SAPAPO/C_LOCTYPE`

## Karte
Frage: Was zeigt das **Transportnetz-Cockpit**?
Antwort: Die Netz-Stammdaten auf einer Karte: Lokationen, Zonen, Transportation Lanes, Trade Lanes, Fahrpläne, Standardrouten, Verbindungen, Geschäftspartnernetze.
Quelle: SAP Learning S48600 U3 L1

## Karte
Frage: Mit welcher Transaktion startet man in U20 das **Transportnetz-Cockpit**?
Antwort: `/SCMTMS/WD82V`
Quelle: U20 Mandant 510, Tabelle `TSTCT`

## Karte
Frage: Wofür nutzt man den **Path Finder**?
Antwort: Um zu prüfen, ob zwischen zwei Lokationen ein Weg im Netz existiert - also ob die Stammdaten richtig gepflegt sind.
Quelle: SAP Learning S48600 U3 L1

## Karte
Frage: Welche Elemente berücksichtigt der Path Finder, und welches nicht?
Antwort: Berücksichtigt: Lokationen, Umschlaglokationen, Transportation Lanes, Fahrpläne, Transportzonen. Nicht: **Inkompatibilitäten**.
Quelle: SAP Learning S4TM2 U2 L2

## Karte
Frage: Wo kann man den Path Finder aufrufen?
Antwort: Im Transportnetz-Cockpit (Kontextmenü einer Lokation) und in der Oberfläche Transportvorschläge. Das Ergebnis erscheint auf der Karte.
Quelle: SAP Learning S48600 U3 L1

## Karte
Frage: Was macht der Report `/SCMTMS/FIND_TN_PATH`, und welche Grenzen hat er?
Antwort: Sucht alle Wege zwischen Start- und Ziellokation und zeigt je Abschnitt, ob eine gültige Verbindung existiert. Grenzen: kein Zeitraum (Gültigkeit), kein Filter nach Verkehrsträger oder Transportmittel, keine Inkompatibilitäten.
Quelle: SAP Learning S4TM2 U2 L2
