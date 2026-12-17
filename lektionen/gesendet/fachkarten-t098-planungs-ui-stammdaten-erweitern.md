---
bereich: SAP TM > Technik > UI
lektion: T098 Planungs-UI und Stammdatenobjekte erweitern
nummer: T098
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 9.1, 9.3; U20 Mandant 510 gesehen
---

# Lernziel

Du weißt, wie das Gantt-Diagramm technisch in die TM-Oberfläche eingebunden ist, was du daran anpassen kannst und wie ein eigenes Feld ins Gantt kommt.

# Aufbau des Gantt-Diagramms

Das Gantt-Diagramm (seit TM 9.2) ist mit **HTML5** gebaut. In die Web-Dynpro-Oberfläche (FPM/FBI) kommt es über eine **HTML Island** in einer Web-Dynpro-Freestyle-Komponente. Diese ist eine UIBB und implementiert `IF_FPM_UI_BUILDING_BLOCK` und `IF_FPM_UIBB_MODEL`.

Der JavaScript-Code hat zwei Teile:

- einen **generischen Wiederverwendungsteil**, der das Diagramm zeichnet,
- einen **Anwendungsteil** (SAP TM, Proxy), der Anwendungs- und Customizing-Daten liefert und zwischen Gantt und Anwendung mappt.

:::pitfall JavaScript nicht erweiterbar
Den JavaScript-Code des Gantt kann man laut Guide nicht erweitern. Anpassen lassen sich nur Layout und Customizing.
:::

# Was man anpassen kann

```diagram
Seitenlayout Cockpit : NWBC Application Administration > Planning > General Settings > Page Layouts
Farbschemata und Muster : IMG TM > Basic Functions > Gantt Chart
Feldlisten und Labels : Spalten im Selection Panel, Beschriftung der Balken
Gantt-Layouts : Hierarchien, Views, Layouts
```

- Im **Seitenlayout** des Cockpits (P037) wählst du u. a. über **Visibility Pushbutton** die Actions der Toolbar und je Bereich Position, Breite und Sichtbarkeit. Für den Gantt-Bereich verweist du auf ein Gantt-Layout aus dem Customizing.
- **Color Schemes and Patterns**: Farben für Aktivitäten und Ressourcen, Schwellwerte (z. B. Farbwechsel bei Auslastung), eigene Farben per RGB, Muster etwa für den Status einer Aktivität.
- **Labels**: z. B. am Balkenanfang der Quellort, in der Mitte die Belegnummer, am Ende der Zielort; ein Tooltip kann Felder kombinieren.

# Eigenes Feld im Gantt

Die Daten kommen aus DDIC-Strukturen (Paket `/SCMTMS/GNT_CUST`):

| Objekt | Struktur |
|---|---|
| Activity | `/SCMTMS/S_GNT_ACTIVITY` |
| Freight Unit, Road Freight Order | `/SCMTMS/S_GNT_ORDER` |
| Truck, Trailer, Trailer Unit, Handling Resource | `/SCMTMS/S_GNT_RESOURCE` |

TM füllt sie per **MOVE-CORRESPONDING** und liest nur die Felder, die in den Feldlisten des Layouts stehen.

:::important Extension Field am TOR
Ein Extension Field am Root von `/SCMTMS/TOR` steht automatisch in `/SCMTMS/S_GNT_ORDER` und wird gefüllt (die Struktur enthält in U20 das Include `/SCMTMS/S_TOR_ROOT_K`). Ein Feld, das der Standard nicht liest, braucht zusätzlich zur DDIC-Erweiterung eigenen Code in der Datenbereitstellungsklasse.
:::

# Stammdatenobjekte

Kap. 9.3 "Master Data Objects" ist im Guide nur ein Platzhalter ("draft version") ohne Inhalt. Wie Stammdaten-BOs aufgebaut sind, kennst du aus T027 am Beispiel `/SCMTMS/LOCATION`.

:::quiz
Frage: Wie ist das Gantt-Diagramm in die Web-Dynpro-Oberfläche von TM eingebunden?
- [ ] als eigene Fiori-App
- [x] als HTML Island in einer Web-Dynpro-Freestyle-Komponente (UIBB)
- [ ] als ALV-Grid
:::

:::quiz
Frage: Du hast ein Extension Field am Root von `/SCMTMS/TOR`. Was brauchst du, damit es im Gantt zur Verfügung steht?
- [x] nichts weiter, es landet per MOVE-CORRESPONDING in `/SCMTMS/S_GNT_ORDER`; nur in die Feldliste aufnehmen
- [ ] eine JavaScript-Erweiterung
- [ ] eine neue UIBB
:::

## Karte
Frage: Mit welcher Technik ist die Oberfläche des TM-Gantt-Diagramms gebaut?
Antwort: HTML5 (JavaScript)
Quelle: Enhancement Guide TM 9.x Kap. 9.1

## Karte
Frage: Wie kommt das HTML5-Gantt-Diagramm in die Web-Dynpro-Oberfläche (FPM/FBI) von TM?
Antwort: Über eine HTML Island in einer Web-Dynpro-Freestyle-Komponente, die als UIBB `IF_FPM_UI_BUILDING_BLOCK` und `IF_FPM_UIBB_MODEL` implementiert.
Quelle: Enhancement Guide TM 9.x Kap. 9.1

## Karte
Frage: Welche 2 Teile hat der JavaScript-Code des TM-Gantt-Diagramms?
Antwort:
- generischer Wiederverwendungsteil: zeichnet das Diagramm
- Anwendungsteil (SAP TM, Proxy): liefert Daten und mappt zwischen Gantt und Anwendung
Quelle: Enhancement Guide TM 9.x Kap. 9.1

## Karte
Frage: Kann man den JavaScript-Code des TM-Gantt-Diagramms erweitern?
Antwort: Nein; anpassen lassen sich nur Cockpit-Layout und Gantt-Customizing (z. B. Farbschema).
Quelle: Enhancement Guide TM 9.x Kap. 9.1

## Karte
Frage: Wo findet man das Customizing für das Gantt-Diagramm?
Antwort: IMG Transportation Management > Basic Functions > Gantt Chart
Quelle: Enhancement Guide TM 9.x Kap. 9.1

## Karte
Frage: Was legt man unter "Define Color Schemes and Patterns for Gantt Chart" fest?
Antwort: Farbschemata und Muster für Aktivitäten und Ressourcen, Schwellwerte für Farbwechsel, eigene Farben per RGB, Muster z. B. für den Aktivitätsstatus.
Quelle: Enhancement Guide TM 9.x Kap. 9.1

## Karte
Frage: Was definiert man unter "Define Field Lists and Label Schemes for Gantt Chart"?
Antwort: Feldlisten (Spalten im Selection Panel) mit Feldern und ihrer Quelle sowie Labels für Balken und Tooltips.
Quelle: Enhancement Guide TM 9.x Kap. 9.1

## Karte
Frage: Welche 3 DDIC-Strukturen liefern die Daten für das TM-Gantt-Diagramm?
Antwort:
- `/SCMTMS/S_GNT_ACTIVITY` Aktivitäten
- `/SCMTMS/S_GNT_ORDER` Freight Unit, Road Freight Order
- `/SCMTMS/S_GNT_RESOURCE` Truck, Trailer, Trailer Unit, Handling Resource
Quelle: Enhancement Guide TM 9.x Kap. 9.1; U20 Mandant 510 gesehen

## Karte
Frage: Wie füllt TM die Gantt-Strukturen zur Laufzeit, und welche Felder liest es?
Antwort: Per MOVE-CORRESPONDING; gelesen werden nur die Felder aus den Feldlisten des verwendeten Layouts.
Erklärung: Das hält die Performance hoch.
Quelle: Enhancement Guide TM 9.x Kap. 9.1

## Karte
Frage: Warum steht ein Extension Field am Root von `/SCMTMS/TOR` automatisch im Gantt zur Verfügung?
Antwort: `/SCMTMS/S_GNT_ORDER` enthält die TOR-Root-Struktur (Include `/SCMTMS/S_TOR_ROOT_K`) und wird per MOVE-CORRESPONDING gefüllt.
Quelle: Enhancement Guide TM 9.x Kap. 9.1; U20 Mandant 510 gesehen

## Karte
Frage: Was braucht ein Feld im Gantt, das der Standard nicht ohnehin liest?
Antwort: Neben dem Feld in der DDIC-Struktur eigenen Erweiterungscode in der Datenbereitstellungsklasse.
Erklärung: Für solche Felder gibt es kein automatisches MOVE-CORRESPONDING.
Quelle: Enhancement Guide TM 9.x Kap. 9.1

## Karte
Frage: Was steuert der Abschnitt "Visibility Pushbutton" im Seitenlayout des Transportation Cockpit?
Antwort: Welche Actions in der Toolbar des Cockpits sichtbar sind.
Quelle: Enhancement Guide TM 9.x Kap. 9.1
