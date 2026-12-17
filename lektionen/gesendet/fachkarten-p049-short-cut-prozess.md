---
bereich: SAP TM > Prozess
lektion: P049 Short-Cut-Prozess
nummer: P049
stufe: 3
quellen: SAP Learning S4TM2 U7 L3 "Short-Cut Process"; SAP-Hilfe 2025 FPS02 "Freight Unit Building Rule", "Direct Creation of Freight Orders"
---

# Lernziel

Nach dieser Lektion kannst du erklären, was der Short-Cut-Prozess ist, wann er sinnvoll ist, wie man ihn über die FUBR einstellt und welche Bedingungen für die direkte FO-Erstellung aus Forwarding-Belegen gelten.

# Die Idee

Normal: Transportbedarf -> **Freight Unit** -> Planung -> **Freight Order**.

Im **Short-Cut-Prozess** entsteht die FO **direkt aus der FU-Bildung (FUBR)**. FUs als eigene Belege entfallen, weitere Planungsschritte auch.

Sinnvoll, wenn Planung nichts mehr zu entscheiden hat, also wenn der Bedarf **genau** dem künftigen Transportbeleg entspricht. Kursbeispiel: Die Kundenaufträge nennen schon die Lkw-Größe; die FO kann direkt aus dem Kundenauftrag entstehen.

# Einstellung in der FUBR

In der **Freight Unit Building Rule** bestimmt der **Belegtyp**, was der Freight Unit Builder erzeugt:

| Belegtyp in der FUBR | Ergebnis |
|---|---|
| FU-Typ | Freight Units (Normalfall) |
| TU-Typ | Transportation Units |
| **FO-Typ** | **Freight Orders ohne FUs und TUs** (Shortcut) |

Den Typ trägt man **direkt** ein oder über eine **Bedingung** zur Typermittlung (Advanced Settings). FO-Typen: Customizing *Freight Order Management > Freight Order > Define Freight Order Types*.

**Beispiel aus der Hilfe:** Bedingung "Menge über 20 t -> FO-Typ 1, sonst FU-Typ 1".

Geeignet z. B. für:

- kleine Aufträge unter einer Obergrenze, die man generell einem **Expressdienst** gibt
- Aufträge, die wegen ihrer Größe **immer Komplettladung** sind

Mit Equipment-Typ und -Gruppe in der FUBR (Unified Package Building, P028) können auch FOs im Shortcut **mit mehreren Positionen** entstehen.

# Direkte FO aus Forwarding-Belegen

In Forwarding Order Management legt das System beim **Sichern** einer Forwarding Order, OTR oder DTR direkt eine FO an, wenn:

1. der Beleg **subcontracted** und **nicht mit anderen konsolidiert** ist
2. er in **einer** FO lieferbar ist, also **ohne Vor- und Nachlauf**
3. er nur **einen Quell- und einen Zielort** hat

Was entscheidet:

| Option | Wie |
|---|---|
| Belegtyp | FUBR mit FO-Typ zum Belegtyp (z. B. Forwarding-Order-Typ für direkt vergebene Aufträge) |
| Belegattribute | Bedingung zur FO-Typ-Ermittlung, z. B. nach ERP-Belegart |
| Menge | Menge über Lkw-Größe -> Split in mehrere FUs; eine Bedingung entscheidet je FU, ob FO oder FU |

:::pitfall
Einer direkt erzeugten FO kann man keine weiteren FUs hinzufügen. Konsolidierung findet hier also nicht statt.
:::

# Quiz

:::quiz
Frage: Wie stellt man den Short-Cut-Prozess ein?
- [x] In der FUBR einen FO-Typ als Belegtyp eintragen (direkt oder per Bedingung)
- [ ] Im FO-Typ das Kennzeichen "ohne FU" setzen
- [ ] Im Planungsprofil die Strategie VSR_1STEP wählen
:::

:::quiz
Frage: Welche Forwarding Order erfüllt die Bedingungen für eine direkte FO?
- [ ] Mit Vorlauf zum Hafen und Hauptlauf
- [x] Subcontracted, nicht konsolidiert, ein Quell- und ein Zielort, kein Vor- oder Nachlauf
- [ ] Mit zwei Abholorten
:::

# Szenario-Übung

:::exam Kundenfrage
"Unsere großen Aufträge über 20 Tonnen sind immer eine volle Lkw-Ladung, da gibt es nichts zu planen. Kleine Aufträge wollen wir weiter bündeln. Lässt sich das automatisch trennen, und können wir später noch Beiladungen in diese Komplett-FOs nehmen?"
:::

:::solution Musterantwort
1. **Trennen:** Short-Cut über die FUBR: Bedingung zur Belegtyp-Ermittlung, Menge über 20 t -> FO-Typ, sonst FU-Typ. Große Aufträge werden direkt zur FO ohne FU, kleine zu FUs für die normale Planung.
2. **Voraussetzung:** FO-Typ unter Define Freight Order Types; Bedingung in den Advanced Settings der FUBR.
3. **Beiladungen:** Nein. Direkt erzeugten FOs kann man keine weiteren FUs hinzufügen; wer bündeln will, braucht den normalen Weg über FUs.
:::

# Quellen

- SAP Learning, Kurs S4TM2, Unit 7, Lektion "Short-Cut Process", gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "Freight Unit Building Rule", gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "Direct Creation of Freight Orders", gelesen am 10.12.2026.

## Karte
Frage: Was ist der Short-Cut-Prozess in TM?
Antwort: Die FO entsteht direkt bei der FU-Bildung (FUBR); FUs als eigene Belege und weitere Planungsschritte entfallen.
Quelle: SAP Learning S4TM2 U7 L3

## Karte
Frage: Wann ist der Short-Cut-Prozess sinnvoll?
Antwort: Wenn der Transportbedarf genau dem künftigen Transportbeleg entspricht, z. B. wenn der Kundenauftrag schon die Lkw-Größe nennt.
Quelle: SAP Learning S4TM2 U7 L3

## Karte
Frage: Welche Belegtypen kann der Freight Unit Builder laut FUBR erzeugen?
Antwort: FU-Typ, TU-Typ oder FO-Typ; direkt eingetragen oder über eine Bedingung ermittelt.
Quelle: SAP-Hilfe 2025 FPS02 "Freight Unit Building Rule"

## Karte
Frage: Was passiert, wenn die FUBR einen FO-Typ ermittelt?
Antwort: Das System erzeugt automatisch FOs ohne FUs oder TUs (Shortcut-Szenario).
Quelle: SAP-Hilfe 2025 FPS02 "Freight Unit Building Rule"

## Karte
Frage: Nenne das Hilfe-Beispiel für eine Short-Cut-Bedingung.
Antwort: Menge über 20 t -> FO-Typ 1, sonst FU-Typ 1.
Quelle: SAP-Hilfe 2025 FPS02 "Freight Unit Building Rule"

## Karte
Frage: Für welche zwei Fälle eignet sich die automatische FO-Erstellung laut Hilfe?
Antwort: Kleine Aufträge unter einer Obergrenze an einen Expressdienst; Aufträge, die wegen ihrer Größe immer Komplettladung sind.
Quelle: SAP-Hilfe 2025 FPS02 "Freight Unit Building Rule"

## Karte
Frage: Wann legt TM beim Sichern eines Forwarding-Belegs direkt eine FO an?
Antwort: Wenn er subcontracted und nicht konsolidiert ist, in einer FO lieferbar ist (kein Vor-/Nachlauf) und nur einen Quell- und Zielort hat.
Quelle: SAP-Hilfe 2025 FPS02 "Direct Creation of Freight Orders"

## Karte
Frage: Welche drei Optionen steuern die direkte FO-Erstellung aus Forwarding-Belegen?
Antwort: Belegtyp (FUBR mit FO-Typ), Belegattribute (Bedingung, z. B. ERP-Belegart), Menge (Bedingung je gesplitteter FU).
Quelle: SAP-Hilfe 2025 FPS02 "Direct Creation of Freight Orders"

## Karte
Frage: Was geht bei direkt erzeugten FOs nicht?
Antwort: Weitere FUs hinzufügen.
Quelle: SAP-Hilfe 2025 FPS02 "Direct Creation of Freight Orders"

## Karte
Frage: Wo definiert man den FO-Typ, den die FUBR im Shortcut verwendet?
Antwort: Customizing TM > Freight Order Management > Freight Order > Define Freight Order Types.
Quelle: SAP-Hilfe 2025 FPS02 "Freight Unit Building Rule"
