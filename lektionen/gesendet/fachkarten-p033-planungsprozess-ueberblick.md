---
bereich: SAP TM > Prozess
lektion: P033 Planungsprozess im Überblick
nummer: P033
stufe: 3
quellen: SAP Learning S48600 U6 L2 "Defining Planning Processes"; SAP Learning S4TM2 U4 L1 "Transportation Planning"; SAP-Hilfe S/4HANA 2025 FPS02 "Planning Strategies", "Creation and Editing of Freight Orders"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du sagen, was Transportplanung in TM leisten soll, die typischen Planungsszenarien nennen, den Standardprozess vom Short-Cut-Prozess abgrenzen und die Planung in drei, zwei oder einem Schritt erklären.

# Wozu Transportplanung?

Ziel ist, Transportanforderungen **manuell oder automatisch** zu planen und zu optimieren. Dazu gehört die **Auftragskonsolidierung**: Aufträge mit gleichem Ship-from und Ship-to werden zu wirtschaftlicheren Transportmengen gebündelt.

Die Planung sucht die kostengünstigste und zeitgerechte Route von der Quelle zum Ziel und berücksichtigt dabei reale Restriktionen, Kosten und Strafen. Der Optimierer entscheidet **multimodal** (See, Luft, LKW, Bahn und Kombinationen) und kann Multi-Pickup und Multi-Drop planen. Er beachtet Verfügbarkeit und Kapazität der Ressourcen sowie **Inkompatibilitäten**, z. B. für Kühlware. Die Carrier Selection wählt Frachtführer nach Kosten, Equipment-Verfügbarkeit, Priorität und Business-Share-Zielen.

# Planungsszenarien

| Szenario | Kern |
|---|---|
| Truckload (FTL/LTL) | eine Quelle, ein Ziel; kaum Routenplanung außer der Frachtführerwahl |
| Intermodal | Container oder Fahrzeug wechselt den Verkehrsträger (Bahn, Schiff, LKW), die Ware selbst wird nicht umgeschlagen |
| Direktsendung | im Kurs nur genannt, nicht beschrieben |
| Multi-Stop | mehrere Aufträge in einer Tour, ein Fahrzeug fährt alle Kunden an; meist höchstens drei Zwischenstopps |
| Pooled Distribution | vom Verteilzentrum zu den Kunden, oft mit Rücknahme von Leergut |

Beim FTL kann TM so eingestellt werden, dass Aufträge ab einem Gewicht (im Kurs: über 35.000 lb) ohne Benutzereingriff geplant, getendert und kalkuliert werden. Der Kurs nennt das einen Einschrittprozess.

# Standardprozess und drei Säulen

Der Standardprozess beginnt mit dem Anlegen der **Freight Units**. Die Planung ruht auf drei Säulen:

1. **Stammdaten:** Transportnetz (Lokationen, Zonen, Lanes ...) und Ressourcen.
2. **Selektionsprofil:** legt fest, **was** geplant wird, z. B. alle Freight Units innerhalb Kaliforniens.
3. **Planungsprofil:** legt fest, **wie** geplant wird, z. B. welche Ressourcen zu welchen Kosten erlaubt sind.

Selektiert werden können Freight Units (Stufen), Transportation Units, Freight Orders und Freight Bookings, nach geografischen und zeitlichen Merkmalen (Bedarfshorizont für Pickup und Delivery) sowie nach Status, FU-Art oder Gefahrgut. Die Profile vertieft P035/P036.

# Short-Cut-Prozess

Der Short-Cut-Prozess **überspringt die Planung**: Die Freight Order entsteht direkt aus dem Bedarf. Technisch geschieht das bei der Freight-Unit-Bildung, indem man **statt einer Freight-Unit-Art eine Freight-Order-Art** wählt. Beispiel: Die Kundenaufträge nennen schon die nötige LKW-Größe.

:::important
Standard: Bedarf -> Freight Unit -> Planung -> Freight Order. Short-Cut: Bedarf -> Freight Order über die FUB-Regel, ohne Planungsschritt.
:::

# Planung in drei, zwei oder einem Schritt

Beispiel: Freight Unit X wird zuerst geroutet, etwa mit einem **Transportvorschlag**. Daraus entstehen drei Stufen: 10 Vorlauf Straße USA, 20 Seefahrt, 30 Nachlauf Straße EU. Die Stufen werden bis zu einem gewissen Punkt unabhängig geplant, weil verschiedene lokale Planer zuständig sein können. Je Stufe entsteht eine Freight Order, danach folgt die Carrier Selection.

| Variante | Schritte |
|---|---|
| Dreischritt | Routing (z. B. Transportvorschlag), Fahrzeugeinsatzplanung mit Freight Order, Carrier Selection |
| Zweischritt | Fahrzeugeinsatzplanung mit Freight Order, Carrier Selection |
| Einschritt | **One-step optimization**: Route, Freight Order und Frachtführer in einem Lauf |

Planung ist manuell und automatisch, interaktiv und im Hintergrund möglich. Zentrale interaktive Oberfläche ist das **Transportation Cockpit**. Ein Planungsprofil muss sowohl für die Optimierung im Hintergrund als auch für die interaktive Planung im Cockpit angegeben werden.

# Planungsstrategien

Eine **Planungsstrategie** legt fest, welche Planungsschritte das System in welcher Reihenfolge ausführt. Sie besteht aus einer oder mehreren **Methoden**. SAP liefert Standardstrategien, die man durch Hinzufügen oder Ersetzen von Methoden ändern kann; definiert werden Strategien und Methoden im Customizing (Process Controller). Wo man sie einträgt:

- manuelle Planung: im **Planungsprofil**,
- Carrier Selection: in den **Carrier-Selection-Einstellungen**,
- Ladeoptimierung: in den **Ladeplanungseinstellungen**.

# Wege zur Freight Order

Kurs:
- **manuell**, wenn Quelle, Ziel und Partner bekannt sind (regelmäßig gleicher Kunde und Frachtführer),
- aus der **FU-Arbeitsliste** (Quelle und Ziel werden vorbelegt),
- durch **Kopie**: Kopf- und Logistikdaten werden kopiert, **nicht** die FU-Referenzen und Ausführungsdaten,
- per **Short-Cut** über eine FUB-Regel,
- fortgeschritten: interaktiv im Cockpit, VSR-Optimierung, Transportvorschlag.

Die SAP-Hilfe nennt zusätzlich: Anlage per EDI-Eingangsnachricht `TransportationOrderGenericRequest_In`, externe Planung mit dem Frachtführer (B2B), "New" im Cockpit, direkt aus der Freight Unit und fahrplanbasiert per Report `/SCMTMS/MP_SCHED_CREATE_TOR`. Den Report gibt es in U20 510 (Paket `/SCMTMS/PLN_MANUAL`, "Anlegen von fahrplanbasierten Frachtbelegen").

:::pitfall
Eine kopierte Freight Order enthält keine Freight Units und keine Ausführungsdaten der Vorlage.
:::

# Quiz

:::quiz
Frage: Wie entsteht im Short-Cut-Prozess die Freight Order?
- [ ] durch One-step optimization im Cockpit
- [x] bei der Freight-Unit-Bildung, weil statt einer Freight-Unit-Art eine Freight-Order-Art gewählt wird
- [ ] durch Kopie einer bestehenden Freight Order
:::

:::quiz
Frage: Was erledigt die One-step optimization?
- [ ] nur das Routing
- [ ] nur die Carrier Selection
- [x] Route, Freight Order und Frachtführer in einem Lauf
:::

:::quiz
Frage: Was legt das Selektionsprofil fest?
- [x] was geplant wird
- [ ] wie geplant wird
- [ ] welche Planungsstrategie die Carrier Selection nutzt
:::

# Szenario-Übung

:::exam Kundenfrage
"Unsere Aufträge kommen fast immer als volle LKW-Ladung, die Fahrzeuggröße steht schon im Kundenauftrag. Nur für Exporte nach Übersee brauchen wir Vorlauf, Seefahrt und Nachlauf mit verschiedenen Planern. Wie sollen wir planen?"
:::

:::solution Musterantwort
1. **Volle LKW-Ladungen mit bekannter Fahrzeuggröße:** Short-Cut-Prozess. In der FUB-Regel statt einer Freight-Unit-Art eine Freight-Order-Art wählen; die Freight Order entsteht direkt aus dem Auftrag, ohne Planungsschritt.
2. **Export:** Standardprozess mit Freight Units. Routing z. B. per Transportvorschlag ergibt drei Stufen (Vorlauf, See, Nachlauf), die lokale Planer getrennt planen; je Stufe eine Freight Order (bzw. für die See ein Booking), danach Carrier Selection (Dreischritt).
3. Alternativ alles in einem Lauf per One-step optimization.
4. Voraussetzung: Stammdaten (Netz, Ressourcen), ein Selektionsprofil (was) und ein Planungsprofil (wie); interaktiv wird im Transportation Cockpit geplant.
:::

# Quellen

- SAP Learning, Kurs S48600 "Exploring Business Processes in SAP S/4HANA, Transportation Management", Unit 6, Lektion "Defining Planning Processes", gelesen am 05.12.2026.
- SAP Learning, Kurs S4TM2 "Applying Planning and Execution in SAP S/4HANA Transportation Management", Unit 4, Lektion "Transportation Planning", gelesen am 05.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, "Planning Strategies", "Creation and Editing of Freight Orders", gelesen am 05.12.2026.
- U20 Mandant 510: Report `/SCMTMS/MP_SCHED_CREATE_TOR`, gelesen am 05.12.2026.

## Karte
Frage: Was ist Auftragskonsolidierung in TM?
Antwort: Aufträge mit gleichem Ship-from und Ship-to werden zu wirtschaftlicheren Transportmengen gebündelt.
Quelle: SAP Learning S48600 U6 L2

## Karte
Frage: Welche fünf Planungsszenarien nennt der Kurs?
Antwort: Truckload (FTL/LTL), Intermodal, Direktsendung, Multi-Stop, Pooled Distribution.
Quelle: SAP Learning S48600 U6 L2

## Karte
Frage: Was kennzeichnet einen Intermodal-Transport?
Antwort: Container oder Fahrzeug wechselt den Verkehrsträger (Bahn, Schiff, LKW), ohne dass die Ware selbst umgeschlagen wird.
Quelle: SAP Learning S48600 U6 L2

## Karte
Frage: Was ist Pooled Distribution?
Antwort: Verteilung vom Verteilzentrum zu den Kunden, oft mit Rücknahme von Leergut.
Quelle: SAP Learning S48600 U6 L2

## Karte
Frage: Auf welchen drei Säulen ruht die Planung?
Antwort: Stammdaten (Netz, Ressourcen), Selektionsprofil (was geplant wird), Planungsprofil (wie geplant wird).
Quelle: SAP Learning S48600 U6 L2

## Karte
Frage: Wie wird der Short-Cut-Prozess technisch umgesetzt?
Antwort: In der Freight-Unit-Bildung wird statt einer Freight-Unit-Art eine Freight-Order-Art gewählt; die Planung entfällt.
Quelle: SAP Learning S48600 U6 L2

## Karte
Frage: Welche Objekte kann ein Selektionsprofil für die Planung auswählen?
Antwort: Freight Units (Stufen), Transportation Units, Freight Orders, Freight Bookings.
Quelle: SAP Learning S48600 U6 L2

## Karte
Frage: Welche Schritte hat die Dreischritt-Planung?
Antwort: Routing (z. B. Transportvorschlag), Fahrzeugeinsatzplanung mit Freight Order, Carrier Selection.
Quelle: SAP Learning S48600 U6 L2; S4TM2 U4 L1

## Karte
Frage: Was ist One-step optimization?
Antwort: Eine Planungsstrategie, die Route, Freight Order und Frachtführer in einem Lauf bestimmt.
Quelle: SAP Learning S48600 U6 L2; S4TM2 U4 L1

## Karte
Frage: Wofür muss ein Planungsprofil angegeben werden?
Antwort: Für die Optimierung im Hintergrund und für die interaktive Planung im Transportation Cockpit.
Quelle: SAP Learning S48600 U6 L2

## Karte
Frage: Was ist eine Planungsstrategie?
Antwort: Sie legt fest, welche Planungsschritte in welcher Reihenfolge laufen; besteht aus Methoden; SAP liefert Standardstrategien, definiert im Customizing (Process Controller).
Quelle: SAP-Hilfe 2025 FPS02 "Planning Strategies"

## Karte
Frage: Wo trägt man Planungsstrategien ein?
Antwort: Manuelle Planung im Planungsprofil, Carrier Selection in den Carrier-Selection-Einstellungen, Ladeoptimierung in den Ladeplanungseinstellungen.
Quelle: SAP-Hilfe 2025 FPS02 "Planning Strategies"

## Karte
Frage: Was übernimmt eine Freight Order beim Kopieren, was nicht?
Antwort: Kopf- und Logistikdaten ja; FU-Referenzen und Ausführungsdaten nein.
Quelle: SAP Learning S48600 U6 L2; SAP-Hilfe 2025 FPS02 "Creation and Editing of Freight Orders"

## Karte
Frage: Mit welchem Report legt man fahrplanbasierte Freight Orders an?
Antwort: /SCMTMS/MP_SCHED_CREATE_TOR.
Quelle: SAP-Hilfe 2025 FPS02 "Creation and Editing of Freight Orders"; U20 510
