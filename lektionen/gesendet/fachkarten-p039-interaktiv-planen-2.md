---
bereich: SAP TM > Prozess
lektion: P039 Interaktiv planen 2: Karte, Gantt-Diagramm, Fahrer
nummer: P039
stufe: 3
quellen: SAP Learning S48600 U6 L3 "Planning Interactively", S4TM2 U5 L1 "Performing Interactive Planning"; SAP-Hilfe 2025 FPS02 "Use of Drivers in Planning", "Gantt Chart for Transportation Planning"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du erklären, wie man auf der Karte und im Gantt-Diagramm plant, was ein Overlap ist und wie Fahrer manuell und automatisch einer Freight Order zugeordnet werden.

# Planen auf der Karte

Aufbau und Anzeige der Karte kennst du aus P037. Hier geht es ums **Planen**: per Drag and Drop und Kontextmenü.

- **Vorschlag holen:** Ungeplante FUs auswählen, im Kontextmenü *Start Planning* - das System zeigt mögliche Zuordnungen der FUs zu Ressourcen; man wählt die gewünschten.
- **Ziehen:** FU auf Ressource oder Ressource auf FU, auch Multi-Relationen mit ungeplanten FUs.
- **Stufe teilen:** FU (oder Multi-Relation) auf eine **Lokation** ziehen - das System fügt die Lokation als Zwischenpunkt in die FU-Stufe ein und aktualisiert die Karte. Das geht auch mit FOs.
- **Fahrzeug für eine FO:** FO ohne Fahrzeug auf eine Fahrzeugressource oder einen Multi-Spot mit mindestens einer (aktiven oder passiven) Fahrzeugressource ziehen, dann Planungsoption wählen.
- **Belege einer Ressource:** Im Kontextmenü der Ressource sucht das System die schon geplanten FOs und zeigt sie auf der Karte.
- *Show Related Transshipment Locations* zeigt Umschlaglokationen, die nicht Teil der aktuellen Planung sind.

Alles, was man auf der Karte plant, steht nach dem Verlassen der Karte auch in der Tabellensicht des Cockpits.

# Planen im Gantt-Diagramm

Im Gantt sind FOs und Fahrzeugressourcen **Zeitbalken**. Man zieht ungeplante FOs auf Ressourcen oder Ressourcen auf FOs.

- **Datum:** Lässt man die FO an einem anderen Datum fallen als ursprünglich geplant, übernimmt die FO das Drop-Datum.
- **Terminierung** läuft nur auf Anforderung, über den Button **Scheduling** oben im Gantt.
- **Doppelsicht:** oben ungeplante FOs, unten verfügbare Ressourcen, horizontal oder vertikal - Planung in einem Fenster.
- **Zusammenfassen:** Zieht man die Ladeaktivität einer FO in den Balken einer anderen FO, werden **beide FOs zusammengefasst**.
- Aus dem Gantt heraus lassen sich auch TUs anlegen; FOs fixiert oder entfixiert man mit einem Klick.

Die Hilfe nennt zwei **Drop-Modi**:

| Modus | Wirkung |
|---|---|
| Assign and schedule based on drop time (Default) | Start und Ende ergeben sich aus der Drop-Position; nahe an einem anderen Beleg setzt das System direkt davor oder danach. |
| Assign and schedule based on original time | Ursprüngliche Start- und Endzeit bleiben; typisch, wenn man eine bereits terminierte Order einem Fahrer oder LKW zuordnet. |

Außerdem kann man **mehrere Kapazitätsbelege zugleich** ziehen und auf einen anderen fallen lassen: Deren FUs kommen in den Zielbeleg - auch typübergreifend, z. B. zwei Ocean Bookings auf ein Air Booking.

## Overlap

Ein **Overlap** heißt: Eine Ressource ist mehrfach verplant und damit nicht ausführbar, z. B. ein Trailer, der schon geplant ist und später nochmals verplant wird. Das Gantt zeigt eine **rote Linie**; die Overlap-Sicht zeigt überlappende Belege einer Ressource. Lösung: **Ressource terminieren**.

:::pitfall
Drag and Drop im Gantt terminiert nicht automatisch. Ohne Klick auf *Scheduling* bleibt z. B. ein Overlap bestehen.
:::

# Fahrer zuordnen

Fahrer ordnet man bestehenden FOs und Fahrzeugressourcen zu; FOs können auch gleich mit Fahrer angelegt werden. Das gilt **nur für Straßen-FOs und LKW**. Ein oder mehrere Fahrer je FO oder je Transportstufe; im **Fahrerteam** fährt einer, der andere schläft.

**Voraussetzung:** Fahrer als Geschäftspartner mit Rolle **Driver**. Eigenschaften u. a.: Heimatlokation, Organisationseinheit, Gültigkeit, Abwesenheiten (Urlaub, Krankheit), arbeitsfreie Zeiten, letzte geplante Lokation und Verfügbarkeit, Qualifikationen.

**Freight-Order-Typ:** Einzelfahrer oder Team (zwei Fahrer) und Zahl der benötigten Fahrer; Zuordnung je FO oder je Stufe; Checkbox *Settings Can Be Changed in Freight Order*. In U20 stehen dafür in `/SCMTMS/C_TORTY` u. a. die Felder REQ_DRV_CNT, DRV_ASSGN_TYPE und DRV_SETTINGS_CHGEABLE.

**Automatisch:** wenn der FO-Typ die Fahrerzuordnung verlangt und der Fahrer im Ressourcenstamm des Fahrzeugs **Default-Fahrer** ist.

**Manuell im Cockpit:**

1. Drag and Drop aus der Fahrerliste auf die FO (bei Zuordnung je Stufe auf die Stufe in der Hierarchie)
2. Spalte *Driver* in Hierarchie oder Liste der Straßen-FOs
3. Detailbereich der FO, wenn die Fahrerzuordnung im Layout aktiviert ist
4. Button *Assign Driver*: Dialog, in dem man vorhandene Fahrer **ersetzt oder ergänzt**

Ordnet man den Default-Fahrer eines Fahrzeugs einer FO **ohne** Fahrzeug zu, hängt das System die FO an dessen Fahrzeug; hat die FO schon ein anderes Fahrzeug, bleibt dieses.

Nichtverfügbarkeit kann als **Abwesenheit** (FO darf nicht überlappen, ggf. Split der FO) oder **Pause** (FO darf überlappen) gelten. Berücksichtigt wird sie nur bei Terminierung und VSR-Optimierung.

# Quiz

:::quiz
Frage: Wann terminiert das System eine im Gantt per Drag and Drop geplante FO?
- [ ] sofort beim Loslassen
- [x] erst über den Button Scheduling
- [ ] beim Sichern
:::

:::quiz
Frage: Was bedeutet eine rote Linie (Overlap) im Gantt?
- [x] Eine Ressource ist mehrfach verplant und so nicht ausführbar.
- [ ] Eine FO ist fixiert.
- [ ] Ein Fahrer ist abwesend.
:::

:::quiz
Frage: Wann ordnet TM einer FO automatisch einen Fahrer zu?
- [ ] immer bei Straßen-FOs
- [x] wenn der FO-Typ es verlangt und der Fahrer Default-Fahrer des Fahrzeugs ist
- [ ] wenn der Fahrer Qualifikationen hat
:::

# Szenario-Übung

:::exam Kundenfrage
"Unsere LKW fahren immer mit zwei Fahrern, und jeder LKW hat feste Fahrer. Die Disponenten wollen im Gantt Aufträge auf LKW ziehen, ohne dass sich bereits abgestimmte Zeiten verschieben. Wie geht das?"
:::

:::solution Musterantwort
1. **Fahrer:** als Geschäftspartner mit Rolle Driver; im Freight-Order-Typ Team mit zwei Fahrern und Fahrerzuordnung verlangt; die Fahrer als Default-Fahrer im Ressourcenstamm des LKW - dann ordnet TM sie automatisch zu.
2. **Gantt:** Drop-Modus *Assign and schedule based on original time* - Start- und Endzeit der terminierten Order bleiben erhalten.
3. **Kontrolle:** Overlaps (rote Linie) zeigen Doppelbelegung; Terminierung läuft nur über den Button Scheduling.
4. **Grenze:** Fahrerzuordnung gibt es nur für Straßen-FOs und LKW.
:::

# Quellen

- SAP Learning, Kurs S48600, Unit 6, Lektion "Planning Interactively", gelesen am 10.12.2026.
- SAP Learning, Kurs S4TM2, Unit 5, Lektion "Performing Interactive Planning", gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "Use of Drivers in Planning", "Gantt Chart for Transportation Planning", gelesen am 10.12.2026.
- U20 Mandant 510: DD03L zu `/SCMTMS/C_TORTY`, gelesen am 10.12.2026.

## Karte
Frage: Was passiert auf der Karte nach "Start Planning" für ungeplante FUs?
Antwort: Das System zeigt mögliche Zuordnungen der FUs zu Ressourcen; der Planer wählt die gewünschten aus.
Quelle: SAP Learning S48600 U6 L3; S4TM2 U5 L1

## Karte
Frage: Wie teilt man auf der Karte eine FU-Stufe?
Antwort: FU (oder Multi-Relation) auf eine Lokation ziehen; das System fügt die Lokation in die Stufe ein. Geht auch mit FOs.
Quelle: SAP Learning S48600 U6 L3; S4TM2 U5 L1

## Karte
Frage: Wohin zieht man auf der Karte eine FO ohne Fahrzeug?
Antwort: Auf eine Fahrzeugressource oder einen Multi-Spot mit mindestens einer aktiven oder passiven Fahrzeugressource.
Quelle: SAP Learning S48600 U6 L3; S4TM2 U5 L1

## Karte
Frage: Was passiert mit dem Datum, wenn man eine FO im Gantt an einem anderen Tag fallen lässt?
Antwort: Die FO übernimmt das Drop-Datum; terminiert wird erst über den Button Scheduling.
Quelle: SAP Learning S48600 U6 L3; S4TM2 U5 L1

## Karte
Frage: Wie fasst man im Gantt zwei FOs zusammen?
Antwort: Die Ladeaktivität einer FO in den Zeitbalken der anderen FO ziehen.
Quelle: SAP Learning S48600 U6 L3; S4TM2 U5 L1

## Karte
Frage: Was ist ein Overlap im Gantt, und wie löst man ihn?
Antwort: Eine Ressource ist mehrfach verplant (rote Linie, nicht ausführbar); man löst ihn durch Terminieren der Ressource.
Quelle: SAP Learning S48600 U6 L3; S4TM2 U5 L1

## Karte
Frage: Welche zwei Drop-Modi hat das Gantt laut Hilfe?
Antwort: Assign and schedule based on drop time (Default, Zeiten aus Drop-Position) und based on original time (ursprüngliche Zeiten bleiben).
Quelle: SAP-Hilfe "Gantt Chart for Transportation Planning"

## Karte
Frage: Was passiert, wenn man im Gantt zwei FOs auf eine dritte zieht?
Antwort: Die FUs der gezogenen FOs werden der Ziel-FO zugeordnet; das geht auch typübergreifend.
Quelle: SAP-Hilfe "Gantt Chart for Transportation Planning"

## Karte
Frage: Für welche Belege und Ressourcen gibt es Fahrerzuordnung?
Antwort: Nur für Straßen-Freight-Orders und LKW.
Quelle: SAP-Hilfe "Use of Drivers in Planning"

## Karte
Frage: Wie muss ein Fahrer im Stammdatum angelegt sein?
Antwort: Als Geschäftspartner mit der Rolle Driver.
Quelle: SAP Learning S48600 U6 L3; SAP-Hilfe "Use of Drivers in Planning"

## Karte
Frage: Wann ordnet TM einer FO automatisch einen Fahrer zu?
Antwort: Wenn der FO-Typ die Fahrerzuordnung verlangt und der Fahrer im Ressourcenstamm des Fahrzeugs Default-Fahrer ist.
Quelle: SAP Learning S48600 U6 L3

## Karte
Frage: Welche Fahrer-Einstellungen hat der Freight-Order-Typ (U20-Felder)?
Antwort: Zahl benötigter Fahrer (REQ_DRV_CNT), Zuordnung je FO oder Stufe (DRV_ASSGN_TYPE), änderbar in der FO (DRV_SETTINGS_CHGEABLE).
Quelle: SAP-Hilfe "Use of Drivers in Planning"; U20 510 DD03L

## Karte
Frage: Was bietet der Dialog "Assign Driver" im Cockpit?
Antwort: Fahrer eingeben und entscheiden, ob sie die vorhandenen ersetzen oder ergänzen.
Quelle: SAP Learning S48600 U6 L3; SAP-Hilfe "Use of Drivers in Planning"

## Karte
Frage: Was unterscheidet Abwesenheit und Pause eines Fahrers bei der Planung?
Antwort: In eine Abwesenheit darf die FO nicht fallen (ggf. Split), in eine Pause schon; beides wirkt nur bei Terminierung und VSR-Optimierung.
Quelle: SAP-Hilfe "Use of Drivers in Planning"
