---
bereich: SAP TM > Prozess
lektion: P035 Selektionsprofil
nummer: P035
stufe: 3
quellen: SAP Learning S4TM2 U4 L2 "Selection and Planning Profiles"; SAP Learning S48600 U6 L2 "Defining Planning Processes"; SAP-Hilfe S/4HANA 2025 FPS02 "Selection Profile", "Additional Selection Attributes"
---

# Lernziel

Nach dieser Lektion kannst du erklären, was ein Selektionsprofil auswählt, welche drei Arten von Selektionsattributen es gibt, wie ein relativer Bedarfshorizont berechnet wird und wie Selektionsprofile über Profil- und Layoutsets in die Planung kommen.

# Was ist ein Selektionsprofil?

Ein Selektionsprofil ist eine **benutzerspezifische Gruppierung von Geschäftsbelegen**, die in der Transportplanung berücksichtigt wird. Es beantwortet die Frage **"Was wird geplant?"** (das "Wie" regelt das Planungsprofil, P036).

Ausgewählt werden laut Kurs Freight Units, Freight Orders, Freight Bookings und Transportation Units. Das System berücksichtigt das Selektionsprofil bei der interaktiven Planung, der VSR-Optimierung und der Carrier Selection; die SAP-Hilfe nennt zusätzlich die Planung im Hintergrund.

Im Profil und in den zugeordneten Selektionsattributen legt man fest, **welche Belege** berücksichtigt werden und **wie viele höchstens**.

# Drei Arten von Selektionsattributen

| Art | Inhalt |
|---|---|
| Zeitbezogen | Bedarfshorizont |
| Geografisch | Quell- und Ziellokationen oder -zonen |
| Zusätzlich | weitere Attribute für Datenbankabfragen |

## Geografische Attribute

In Planungsabteilungen wird Verantwortung oft nach Geografie verteilt: ein Planer oder Team ist für ein Werk, ein Verteilzentrum oder eine Kundengruppe in einer Region zuständig. Mit den geografischen Attributen sieht das Team nur die FUs oder FOs, für die es zuständig ist.

Das geografische Profil hat **vier Abschnitte**: Quelllokationen, Quell-Transportzonen, Ziellokationen, Ziel-Transportzonen. In jedem Abschnitt definiert man inklusive oder exklusive Werte, als Einzelwerte oder Intervalle, auch mit "größer als", "kleiner als" oder "ungleich".

## Zeitbezogene Attribute: der Bedarfshorizont

Man kann einen Bedarfshorizont für den **Pickup** und einen für die **Delivery** definieren. Das System wählt alle FUs und FOs, deren Abhol- bzw. Liefertermin im jeweiligen Horizont liegt.

Der Horizont ist **absolut** (Start- und Enddatum mit Uhrzeit) oder **relativ** (Dauer ab dem aktuellen Datum). Relativ gilt:

- Start = aktuelles Datum + Offset (Tage plus Stunden und Minuten)
- Ende = Start + Dauer (Tage plus Stunden und Minuten)

Mit einem **Fabrikkalender** beachtet das System arbeitsfreie Tage beim Start; der Horizont beginnt dann immer an einem Arbeitstag. Zusätzlich kann man auf volle Tage runden und die Zeitzone dafür festlegen.

:::important
Relativer Bedarfshorizont: Start = heute + Offset, Ende = Start + Dauer. Mit Fabrikkalender beginnt er immer an einem Arbeitstag.
:::

## Zusätzliche Attribute

Damit schränkt man noch genauer ein, z. B. nach Status (geplant/ungeplant), FU-Art oder Gefahrgut. Man wählt Objekte, deren Felder und die Kriterien. Laut SAP-Hilfe filtern sie Belege des Forwarding Order Management (Forwarding Orders, Forwarding Quotations, OTR, DTR) und des Freight Order Management (Freight Orders, Freight Bookings, Consignment Orders, Transportation Units, Freight Units).

Angelegt werden sie mit der App **Create Additional Selection Attributes**, zugeordnet in der App **Edit Selection Profile**. Das Profil selbst legt man mit **Create Selection Profile** an.

:::pitfall
Kriterien in geografischen und zusätzlichen Attributen wirken auf die Performance (SAP-Hilfe).
:::

# Ein Profil, zwei Verwendungen

Dasselbe Selektionsprofil kann man nutzen

- als **Selektionsprofil für Freight Units**: das System selektiert FUs,
- als **Selektionsprofil für Freight Orders und Freight Bookings**: das System selektiert bestehende FOs und FBs, die in der Planung berücksichtigt werden.

Was selektiert wird, hängt also davon ab, **wo** man das Profil einträgt, z. B. im Profil- und Layoutset.

Für Selektionsprofile kann eine Berechtigungsprüfung über das Berechtigungsobjekt **T_PRFSELID** eingerichtet werden.

# Profil- und Layoutsets (PLS)

PLS werden im **Transportation Cockpit**, in der **Carrier Selection** und im **Delivery Builder** verwendet. Sie legen fest: die zu lesenden Daten (z. B. Freight Units), die Einstellungen (z. B. Planungsprofile) und die Seitenlayouts. Ein Administrator kann PLS zentral anlegen und Benutzern zuordnen; der Benutzer wählt sie dann im Startbild der App.

| App | Empfohlener Inhalt des PLS |
|---|---|
| Transportation Cockpit | Selektionsprofil für FUs plus Planungsprofil, dem schon ein Selektionsprofil für FOs/FBs zugeordnet ist |
| Carrier Selection | Selektionsprofil für FOs, FBs und Carrier-Selection-Einstellungen |
| Lieferungsvorschläge | Selektionsprofil für FUs, FOs, FBs und ein Lieferprofil |

Im Cockpit-PLS kann man optional Inkompatibilitäts- und Kapazitätsselektionseinstellungen angeben. Sind solche schon im Planungsprofil, **überschreiben** die PLS-Werte sie.

Mit **Change Planning Settings** ändert der Benutzer im Cockpit Planungs- und Ladeplanungseinstellungen nur **temporär**: Beim Verlassen des Cockpits oder beim Profilwechsel sind die Änderungen weg.

# Ohne Selektionsprofil planen

Ein Selektionsprofil ist nicht Pflicht. Man kann FUs auch aus einer Arbeitsliste wählen oder im zweiten Einstiegsbild des Cockpits Kriterien angeben; dort lassen sich außer FU-Stufen auch Container Units, Freight Orders, Kapazitäten (Fahrzeugressourcen, Fahrpläne) sowie Planungsprofil und Seitenlayout wählen.

# Quiz

:::quiz
Frage: Welche drei Arten von Selektionsattributen gibt es?
- [x] zeitbezogen, geografisch, zusätzlich
- [ ] zeitbezogen, kostenbezogen, geografisch
- [ ] Lokation, Ressource, Frachtführer
:::

:::quiz
Frage: Wie berechnet sich das Ende eines relativen Bedarfshorizonts?
- [ ] aktuelles Datum + Offset
- [x] Start des Horizonts + Dauer
- [ ] Planungshorizont + Offset
:::

:::quiz
Frage: Was passiert mit Inkompatibilitätseinstellungen, die im Cockpit-PLS und im Planungsprofil stehen?
- [x] die Einstellungen aus dem PLS überschreiben die des Planungsprofils
- [ ] das Planungsprofil hat Vorrang
- [ ] das System meldet einen Fehler
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir haben zwei Planerteams, eins für Ware aus dem Werk Nord, eins für das Werk Süd. Jedes Team soll morgens nur die Freight Units sehen, die in den nächsten drei Arbeitstagen abgeholt werden, ohne gefährliche Güter. Wie richten wir das ein?"
:::

:::solution Musterantwort
1. Je Team ein **Selektionsprofil** (App Create Selection Profile).
2. **Geografische Attribute:** Abschnitt Quelllokationen inklusiv mit dem jeweiligen Werk.
3. **Zeitbezogene Attribute:** relativer Bedarfshorizont für den Pickup, Dauer drei Tage ab heute, mit Fabrikkalender, damit der Horizont an einem Arbeitstag beginnt.
4. **Zusätzliche Attribute:** Filter auf Gefahrgut (App Create Additional Selection Attributes, Zuordnung in Edit Selection Profile).
5. Das Profil als **Selektionsprofil für Freight Units** in ein Profil- und Layoutset fürs Transportation Cockpit eintragen, zusammen mit einem Planungsprofil; der Administrator ordnet das PLS den Teammitgliedern zu.
6. Hinweis: zu feine geografische und zusätzliche Kriterien kosten Performance.
:::

# Quellen

- SAP Learning, Kurs S4TM2 "Applying Planning and Execution in SAP S/4HANA Transportation Management", Unit 4, Lektion "Selection and Planning Profiles", gelesen am 10.12.2026.
- SAP Learning, Kurs S48600 "Exploring Business Processes in SAP S/4HANA, Transportation Management", Unit 6, Lektion "Defining Planning Processes", gelesen am 05.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, "Selection Profile", "Additional Selection Attributes", gelesen am 10.12.2026.

## Karte
Frage: Was ist ein Selektionsprofil in TM?
Antwort: Eine benutzerspezifische Gruppierung von Geschäftsbelegen, die in der Transportplanung berücksichtigt wird; es legt fest, was geplant wird.
Quelle: SAP Learning S4TM2 U4 L2; SAP-Hilfe 2025 FPS02 "Selection Profile"

## Karte
Frage: Welche Belege wählt ein Selektionsprofil laut Kurs aus?
Antwort: Freight Units, Freight Orders, Freight Bookings, Transportation Units.
Quelle: SAP Learning S4TM2 U4 L2

## Karte
Frage: Welche drei Arten von Selektionsattributen kann man einem Selektionsprofil zuordnen?
Antwort: Zeitbezogene (Bedarfshorizont), geografische (Quell-/Ziellokationen oder -zonen), zusätzliche (weitere Attribute für Datenbankabfragen).
Quelle: SAP Learning S4TM2 U4 L2; SAP-Hilfe 2025 FPS02 "Selection Profile"

## Karte
Frage: Welche vier Abschnitte hat das geografische Profil?
Antwort: Quelllokationen, Quell-Transportzonen, Ziellokationen, Ziel-Transportzonen.
Quelle: SAP Learning S4TM2 U4 L2

## Karte
Frage: Wie werden Start und Ende eines relativen Bedarfshorizonts berechnet?
Antwort: Start = aktuelles Datum + Offset (Tage plus Stunden/Minuten); Ende = Start + Dauer (Tage plus Stunden/Minuten).
Quelle: SAP Learning S4TM2 U4 L2

## Karte
Frage: Was bewirkt ein Fabrikkalender im Bedarfshorizont?
Antwort: Arbeitsfreie Tage werden beim Start berücksichtigt; der Horizont beginnt immer an einem Arbeitstag.
Quelle: SAP Learning S4TM2 U4 L2

## Karte
Frage: Für welche zwei Termine kann man einen Bedarfshorizont definieren?
Antwort: Für den Pickup und für die Delivery; gewählt werden FUs und FOs, deren Termin im Horizont liegt.
Quelle: SAP Learning S48600 U6 L2

## Karte
Frage: Mit welchen Apps legt man zusätzliche Selektionsattribute an und ordnet sie zu?
Antwort: Anlegen mit Create Additional Selection Attributes, zuordnen in Edit Selection Profile.
Quelle: SAP-Hilfe 2025 FPS02 "Additional Selection Attributes"

## Karte
Frage: Wovon hängt ab, ob ein Selektionsprofil FUs oder FOs/FBs selektiert?
Antwort: Davon, wo es eingetragen wird: als Selektionsprofil für Freight Units oder als Selektionsprofil für Freight Orders und Freight Bookings, z. B. im Profil- und Layoutset.
Quelle: SAP-Hilfe 2025 FPS02 "Selection Profile"

## Karte
Frage: Mit welchem Berechtigungsobjekt prüft man Änderung und Nutzung von Selektionsprofilen?
Antwort: T_PRFSELID.
Quelle: SAP-Hilfe 2025 FPS02 "Selection Profile"

## Karte
Frage: In welchen Apps werden Profil- und Layoutsets verwendet, und was legen sie fest?
Antwort: Transportation Cockpit, Carrier Selection, Delivery Builder; sie legen zu lesende Daten, Einstellungen (z. B. Planungsprofile) und Seitenlayouts fest.
Quelle: SAP Learning S48600 U6 L2

## Karte
Frage: Was empfiehlt der Kurs für ein PLS des Transportation Cockpits?
Antwort: Ein Selektionsprofil für FUs und ein Planungsprofil, dem schon ein Selektionsprofil für FOs/FBs zugeordnet ist.
Quelle: SAP Learning S48600 U6 L2

## Karte
Frage: Was gilt für Inkompatibilitäts- und Kapazitätsselektionseinstellungen im Cockpit-PLS?
Antwort: Sie sind optional und überschreiben gleichartige Einstellungen im Planungsprofil.
Quelle: SAP Learning S48600 U6 L2

## Karte
Frage: Wie lange gelten Änderungen über Change Planning Settings im Cockpit?
Antwort: Nur temporär; sie werden beim Verlassen des Cockpits oder beim Profilwechsel verworfen.
Quelle: SAP Learning S48600 U6 L2
