---
bereich: SAP TM > Prozess
lektion: P040 Freight Orders terminieren (Scheduling)
nummer: P040
stufe: 3
quellen: SAP Learning S4TM2 U5 L2 "Practice Freight Order Scheduling", S48600 U6 L3 "Planning Interactively"; SAP-Hilfe 2025 FPS02 "Scheduling", "Scheduling of Freight Orders"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du erklären, was die Terminierung einer Freight Order berechnet, wie man sie auslöst, welche Constraints sie beachtet, wann man vorwärts oder rückwärts terminiert und welche Terminierungsstrategien es gibt.

# Was Terminierung macht

Die Terminierung bestimmt **Start- und Endzeiten**: Abfahrt und Ankunft der FO, Abholung und Zustellung der zugeordneten FUs, Koppeln und Entkoppeln von Trailern. Sie beachtet die relative Reihenfolge der Aktivitäten und die Abhol- und Lieferfenster der FUs. Man startet sie für eine oder mehrere FOs; sie richtet sich nach dem **Planungsprofil**.

Terminiert werden diese Aktivitäten: **Fahren, Laden, Entladen, Prepare, Finalize, Koppeln, Entkoppeln**. Die Fahrdauer kommt aus dem **Transportnetz**, alle anderen Dauern aus den **Terminierungseinstellungen des Planungsprofils**.

Transportation Units werden zusammen mit den FOs terminiert. Bei fahrplanbasierten Freight Bookings kommen die Zeiten aus dem Fahrplan.

# Auslösen

1. Button **Scheduling** im Transportation Cockpit (Bereiche FO und TU, auch im Gantt)
2. Button **Scheduling** in der Freight Order
3. **automatisch**: Abfahrtsdatum der FO eingeben und Enter drücken - nur wenn der User-Parameter **/SCMTMS/SCH_FORCE** gesetzt ist

| Wert /SCMTMS/SCH_FORCE | Wirkung |
|---|---|
| X | für FOs in allen Oberflächen mit Terminierung |
| T | nur im Transportation Cockpit |

U20 beschreibt den Parameter so: "X = Force scheduling after date change, T = Only in TC".

# Constraints

Die Terminierung beachtet u. a.:

- Lade- und Entladefenster und -dauern der FUs
- Termine (Appointments) der FO
- Lokationsfolge der FO
- bestehende FOs auf den Ressourcen
- Koppel- und Entkoppeldauern
- Kalenderressourcen sowie Kalender und Kapazitäten der Handling Resources für Laden und Entladen
- Kalender der Fahrzeugressourcen (und laut S48600 der Fahrer), Abwesenheiten der Fahrer, Ausfallzeiten der Fahrzeuge
- minimale und maximale Wartezeit der Ware an Umschlagorten

Für Fahrzeug-, Kalender- und Handling-Ressourcen zählen Fabrikkalender, Kapazitätsvarianten, Ausfallzeiten und schon zugeordnete Aktivitäten.

# Vorwärts oder rückwärts

- **Vorwärts:** Zuerst Start und Ende der **ersten** Aktivität, dann alle folgenden. Default.
- **Rückwärts:** Zuerst Start und Ende der **letzten** Aktivität, dann alle vorherigen.

In beiden Fällen versucht das System, möglichst wenig Leerlauf zwischen den Aktivitäten zu lassen.

Kursbeispiel: Beide Kunden wollen in drei Wochen beliefert werden. Ware X belegt 95 von 100 m³ im Depot - also **vorwärts**, damit sie schnell rausgeht. Ware Y belegt nur 5 m³ - also **rückwärts**, damit das Lieferfenster möglichst genau getroffen wird.

In der FO wählt man: nach **Planungsprofil** (ohne Profil vorwärts), **vorwärts** (Abfahrt wird fixiert, ab dem aktuellen Stopp) oder **rückwärts** (Ankunft wird fixiert, ab dem letzten Stopp).

Weitere Einstellungen: Koppel- und Entkoppeldauern (ohne Angabe 0), ob requested oder acceptable Abhol- und Lieferzeiten gelten.

# Terminierungsstrategien

Die Strategie steht in den **Terminierungseinstellungen des Planungsprofils**.

| Strategie | Merkmale |
|---|---|
| VSS_EMBED - Scheduling (Embedded) | seit S/4HANA 2020; ABAP-Engine statt C++; kein RCCF-Aufruf; laut Hilfe 2025 die Default-Strategie; kann kostenbasierte Wunschtermine berücksichtigen; beachtet **keine** im Customizing definierten Scheduling Constraints |
| VSS_DEF - Scheduling (Optimizer Server) | Terminierung über den Optimizer Server; der Kurs nennt sie "Standardstrategie" |

:::pitfall
Kurs und Hilfe 2025 widersprechen sich beim "Standard": Der Kurs nennt VSS_DEF Standardstrategie und VSS_EMBED zugleich Default. Die Hilfe 2025 nennt VSS_EMBED die Default-Strategie.
:::

# Pausen: Constraint-Profile statt Scheduling Constraints

**Scheduling Constraints** (Customizing Planning > General Settings > Define Scheduling Constraints) verlängern bei der VSR-Optimierung z. B. eine Fahrt Ostküste-Westküste, damit der Fahrer Pausen machen kann; sie gelten nur für Fahrzeugressourcen.

Die Hilfe empfiehlt stattdessen **Driving and Working Constraint Profiles**: Regeln, wann Fahrer ruhen müssen (Mittagspause, Nachtruhe). Man legt sie im Customizing an und aktiviert sie in den Kapazitätsverfügbarkeits- und Terminierungseinstellungen des Planungsprofils. Terminierung und VSR planen dann Ruhezeiten in Straßen-FOs ein - am Stück, sichtbar in Listen, Hierarchien und im Gantt. Scheduling Constraints unterstützt die embedded Terminierung nicht mehr.

# Sonderfälle

- **Ungeplante Anforderungsbelege** lassen sich terminieren, um ohne Planung die ungefähre Transportzeit zu sehen: Default Route anwenden, *Schedule* wählen oder FU-Building starten. Der Beleg hat danach geplante An- und Abfahrtszeiten je Stufe, **bleibt aber ungeplant**.
- **In Ausführung:** Ein gemeldetes Event fixiert die Aktivität; Aktivitäten vor der letzten ausgeführten werden ignoriert. Hat ein Stopp eine Aktivität *In Execution* oder *Executed*, ignoriert das System alle Aktivitäten dieses Stopps.
- **Datumsfluss:** Wunschtermine der Forwarding Order gehen in die FUs (laut FU-Typ), von dort als geplante Ab- und Ankunft in die FO. Ändert man sie in der Forwarding Order, gehen sie in die FUs und in die FO, solange diese nicht in Ausführung ist; sonst setzt das System bei Konflikt eine Ausführungssperre.
- **Analyse:** App **Explain Scheduling Results**.

# Fahrer: Ergänzung zu P039

Der Fahrer ist Geschäftspartner; in U20 heißt die Rolle **TM0001 "Driver"**. In den Einstellungen der manuellen Planung legt man das **Default-Truck-Handling** fest: Default-LKW des Fahrers ignorieren oder nutzen, wenn der FO noch kein anderer LKW zugeordnet ist.

# Quiz

:::quiz
Frage: Was bewirkt der User-Parameter /SCMTMS/SCH_FORCE mit Wert T?
- [ ] Terminierung in allen Oberflächen nach Datumsänderung
- [x] Terminierung nach Datumsänderung nur im Transportation Cockpit
- [ ] Rückwärtsterminierung als Default
:::

:::quiz
Frage: Womit beginnt die Rückwärtsterminierung?
- [ ] mit der ersten Aktivität
- [x] mit der letzten Aktivität
- [ ] mit der längsten Aktivität
:::

:::quiz
Frage: Was berücksichtigt VSS_EMBED nicht?
- [x] im Customizing definierte Scheduling Constraints
- [ ] Koppel- und Entkoppeldauern
- [ ] Lokationsfolge der FO
:::

# Szenario-Übung

:::exam Kundenfrage
"Unsere Disponenten ändern im Cockpit ständig Abfahrtszeiten und vergessen dann, neu zu terminieren. Außerdem sollen die gesetzlichen Pausen unserer Fahrer in den Fahrten sichtbar sein. Und für eine knappe Lagerfläche wollen wir Ware möglichst früh verladen."
:::

:::solution Musterantwort
1. **Automatisch terminieren:** User-Parameter /SCMTMS/SCH_FORCE = T (nur Cockpit) oder X (alle Oberflächen); dann startet die Terminierung nach Eingabe der Abfahrt und Enter.
2. **Pausen:** Driving and Working Constraint Profiles im Customizing anlegen und im Planungsprofil (Kapazitätsverfügbarkeit und Terminierung) aktivieren; Ruhezeiten erscheinen in Listen, Hierarchien und Gantt. Nicht die alten Scheduling Constraints - die unterstützt die embedded Terminierung (VSS_EMBED) nicht.
3. **Knappe Lagerfläche:** Vorwärtsterminierung - zuerst die erste Aktivität, die Ware geht so früh wie möglich raus.
4. **Analyse:** Ergebnisse mit der App Explain Scheduling Results prüfen.
:::

# Quellen

- SAP Learning, Kurs S4TM2 "Applying Planning and Execution in SAP S/4HANA Transportation Management", Unit 5, Lektion "Practice Freight Order Scheduling", gelesen am 10.12.2026.
- SAP Learning, Kurs S48600, Unit 6, Lektion "Planning Interactively" (Transportaktivitäten), gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "Scheduling", "Scheduling of Freight Orders", gelesen am 10.12.2026.
- U20 Mandant 510: TPARAT (`/SCMTMS/SCH_FORCE`), TB003T (Rolle TM0001), gelesen am 10.12.2026.

## Karte
Frage: Was berechnet die Terminierung einer Freight Order?
Antwort: Start- und Endzeiten: Abfahrt/Ankunft der FO, Abholung/Zustellung der FUs, Koppeln/Entkoppeln von Trailern.
Quelle: SAP Learning S4TM2 U5 L2

## Karte
Frage: Woher kommen die Dauern der terminierten Aktivitäten?
Antwort: Fahrdauer aus dem Transportnetz; Laden, Entladen, Prepare, Finalize, Koppeln, Entkoppeln aus den Terminierungseinstellungen des Planungsprofils.
Quelle: SAP Learning S48600 U6 L3

## Karte
Frage: Auf welche drei Arten startet man die Terminierung einer FO?
Antwort: Button Scheduling im Cockpit, Button Scheduling in der FO, automatisch nach Abfahrtsdatum + Enter, wenn /SCMTMS/SCH_FORCE gesetzt ist.
Quelle: SAP Learning S4TM2 U5 L2; SAP-Hilfe "Scheduling"

## Karte
Frage: Was bedeuten die Werte X und T des User-Parameters /SCMTMS/SCH_FORCE?
Antwort: X: Terminierung nach Datumsänderung in allen Oberflächen; T: nur im Transportation Cockpit.
Quelle: SAP-Hilfe "Scheduling"; U20 510 TPARAT

## Karte
Frage: Nenne fünf Constraints der FO-Terminierung.
Antwort: Z. B. Lade-/Entladefenster der FUs, Appointments der FO, Lade-/Entladedauern, Lokationsfolge, bestehende FOs auf Ressourcen, Koppeldauern, Kalender.
Quelle: SAP Learning S4TM2 U5 L2

## Karte
Frage: Wie arbeiten Vorwärts- und Rückwärtsterminierung?
Antwort: Vorwärts: erst erste Aktivität, dann Nachfolger (Default). Rückwärts: erst letzte Aktivität, dann Vorgänger.
Quelle: SAP-Hilfe "Scheduling"

## Karte
Frage: Wann wählt man laut Kursbeispiel Vorwärts-, wann Rückwärtsterminierung?
Antwort: Vorwärts, wenn die Ware schnell raus soll (Lager fast voll); rückwärts, wenn das Lieferfenster möglichst genau getroffen werden soll.
Quelle: SAP Learning S4TM2 U5 L2

## Karte
Frage: Wo stellt man die Terminierungsstrategie ein?
Antwort: In den Terminierungseinstellungen des Planungsprofils.
Quelle: SAP Learning S4TM2 U5 L2; SAP-Hilfe "Scheduling"

## Karte
Frage: Was kennzeichnet VSS_EMBED?
Antwort: Embedded Terminierung seit S/4HANA 2020 in ABAP, ohne RCCF-Aufruf, laut Hilfe Default; beachtet keine Customizing-Scheduling-Constraints.
Quelle: SAP Learning S4TM2 U5 L2; SAP-Hilfe "Scheduling"

## Karte
Frage: Was empfiehlt die Hilfe statt Scheduling Constraints, und warum?
Antwort: Driving and Working Constraint Profiles: Ruhezeiten am Stück und auf der UI sichtbar; Scheduling Constraints unterstützt die embedded Terminierung nicht mehr.
Quelle: SAP-Hilfe "Scheduling"

## Karte
Frage: Was bewirkt die Terminierung eines ungeplanten Anforderungsbelegs?
Antwort: Er bekommt geplante An- und Abfahrtszeiten je Stufe (ungefähre Transportzeit), bleibt aber ungeplant.
Quelle: SAP Learning S4TM2 U5 L2

## Karte
Frage: Wie terminiert TM eine FO, die schon in Ausführung ist?
Antwort: Gemeldete Aktivitäten werden fixiert; Aktivitäten vor der letzten ausgeführten und alle eines Stopps mit Aktivität In Execution/Executed werden ignoriert.
Quelle: SAP-Hilfe "Scheduling"

## Karte
Frage: Was passiert, wenn sich Wunschtermine in der Forwarding Order ändern?
Antwort: Sie gehen in die FUs und in die FO, solange diese nicht in Ausführung ist; sonst Ausführungssperre bei Konflikt.
Quelle: SAP-Hilfe "Scheduling of Freight Orders"

## Karte
Frage: Mit welcher App analysiert man Terminierungsergebnisse?
Antwort: Explain Scheduling Results.
Quelle: SAP Learning S4TM2 U5 L2
