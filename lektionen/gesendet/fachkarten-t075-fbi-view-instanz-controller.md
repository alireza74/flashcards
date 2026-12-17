---
bereich: SAP TM > Technik > UI
lektion: T075 FBI: View, Instanz, Controller
nummer: T075
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 5.2-5.2.3
---

# Lernziel

Du weißt, was FBI ist, wie ein FBI View aufgebaut ist und was View Instance und Controller zur Laufzeit tun.

# Was ist FBI?

**FBI** (Floor Plan Manager BOPF Integration) verbindet FPM mit den BOPF-basierten Business Objects von SAP TM. FBI liefert **generische Feeder-Klassen** und die passende Anwendungskonfiguration. So nutzt die Oberfläche die Services der BOs ohne Modifikation.

FBI kann u. a.:

- Daten von BO-Knoteninstanzen in den Standard-GUIBBs **FORM** und **LIST** bearbeiten,
- Action-Parameter annehmen und **Actions** auf Knoteninstanzen ausführen,
- **OVS** (Overview Search) auf Basis von Knoten-Queries,
- externe IDs auf Einstiegsbildern in interne Schlüssel umsetzen (**Alternative Key Conversion**),
- UI-Services: Navigation zu mehreren Zielen, Dialogfenster, UI-spezifische Nicht-BOPF-Actions.

```diagram
FPM : Floorplan, GUIBBs
FBI : generische Feeder, View, Controller
BO-Schicht : BOPF Business Objects
```

# FBI View (Design Time)

Im **FBI View** wird die UI-Struktur eines Bausteins zur Design Time festgelegt. Er enthält auch die Klassen für Konvertierung und Mapping der BO-Daten auf diese Struktur. Ein FBI View hängt eng an **einem BO-Knoten**. FBI Views sind Konfigurationen der Web-Dynpro-Komponente `/BOFU/FBI_VIEW`.

| Teil | Inhalt |
|---|---|
| Header | Pflicht: Business Object und Knoten. Optional: UI-Struktur (sonst Knotenstruktur), Mapper-Klasse (sonst `MOVE-CORRESPONDING`), Exit-Klasse, Einstellungen wie Read-Only |
| Related Views | optional: Kette von Views für Daten aus mehreren Knoten, je mit Pflicht-Suffix |
| Field Descriptions | optional: weitere Feldeigenschaften für den FPM-Feldkatalog, z. B. Sorting Allowed, Allow Filter, Fixed Values, F4 aus Code Value List |
| Actions | optional: neue Event-IDs und Einstellungen zu Actions |

:::important Suffix bei Related Views
Jede Related View bekommt ein Pflicht-Suffix. Es verhindert Namenskollisionen, wenn gleichnamige Attribute in mehreren Views vorkommen.
:::

Zu neuen Event-IDs und zu bestehenden Actions (Standard-FBI- und BO-Actions werden automatisch berücksichtigt) kann man festlegen:

- Name und Tooltip über OTR-Aliase (gehen in den FPM-Action-Katalog),
- eine Event-ID, deren Aktiv/Inaktiv-Zustand geerbt wird,
- ob die Action im Read-Only-Modus erlaubt ist,
- ob sie nur bei markiertem Satz erlaubt ist,
- ein Navigationsziel; dann ruft FBI die Navigation Class statt der Standardbehandlung.

# FBI View Instance (Laufzeit)

Eine **View Instance** hält die Schlüssel der angezeigten Instanzen; sie kommen aus den Wires der UIBBs. Sie

- bereitet Änderungen vor, führt Actions aus und meldet **Change Notifications** an den Controller,
- reagiert auf das FBI-Event **SYNCUP**: wertet Change Notifications aus und bestimmt, welche Schlüssel aufgefrischt werden,
- liest Daten aus Knotenpuffern, bei geänderten Schlüsseln aus der BO-Schicht,
- ruft bei Bedarf **Conversion-Klassen** und an passenden Stellen die **Exit-Methoden**.

# FBI Controller (Laufzeit)

Der **Controller** orchestriert zwischen View Instances und BO-Schicht. Er enthält **keine Anwendungslogik**, nur technisches Framework.

- **Modification Buffer:** sammelt UI-Änderungen und gibt sie an die BO-Schicht weiter; die Antworten der BO-Schicht laufen zentral hier.
- Er sammelt die Change Notifications der BO-Schicht, die UI-Aktualisierungen auslösen.
- Weitere Puffer halten gelesene Knotendaten und **Properties** (z. B. Pflichtfeld, eingabebereit) und vermeiden doppelte BOPF-Aufrufe.

# Kurz prüfen

:::quiz
Frage: Was passiert, wenn im Header eines FBI View keine Mapper-Klasse angegeben ist?
- [ ] Der View kann nicht aktiviert werden.
- [x] Die Daten werden mit `MOVE-CORRESPONDING` übertragen.
- [ ] Die Exit-Klasse übernimmt das Mapping.
:::

:::quiz
Frage: Welche FBI-Komponente enthält den Modification Buffer?
- [ ] der FBI View
- [ ] die View Instance
- [x] der FBI Controller
:::

## Karte
Frage: Wofür steht FBI in SAP TM, und was leistet es?
Antwort: Floor Plan Manager BOPF Integration; es verbindet FPM mit den BOPF-basierten Business Objects über generische Feeder-Klassen.
Quelle: Enhancement Guide 5.2

## Karte
Frage: Welche 5 Funktionen bietet FBI zwischen FPM und BOPF?
Antwort:
- BO-Knotendaten in FORM und LIST bearbeiten
- Action-Parameter annehmen und Actions ausführen
- OVS auf Basis von Knoten-Queries
- externe IDs in interne umsetzen (Alternative Key Conversion)
- UI-Services: Navigation, Dialogfenster, Nicht-BOPF-Actions
Quelle: Enhancement Guide 5.2

## Karte
Frage: Was wird in einem FBI View festgelegt?
Antwort: Die Design-Time-UI-Struktur eines Bausteins und die Klassen für Konvertierung/Mapping der BO-Daten auf diese Struktur; dazu Nicht-BO-Actions.
Quelle: Enhancement Guide 5.2.1

## Karte
Frage: Als Konfiguration welcher Web-Dynpro-Komponente sind FBI Views gespeichert?
Antwort: `/BOFU/FBI_VIEW`
Quelle: Enhancement Guide 5.2.1

## Karte
Frage: Welche Angaben sind im Header eines FBI View Pflicht?
Antwort: Business Object und Knoten.
Erklärung: Optional sind UI-Struktur, Mapper-Klasse, Exit-Klasse und Einstellungen wie Read-Only.
Quelle: Enhancement Guide 5.2.1

## Karte
Frage: Was gilt im FBI View, wenn keine UI-Struktur bzw. keine Mapper-Klasse angegeben ist?
Antwort: Ohne UI-Struktur wird die Knotenstruktur genutzt; ohne Mapper-Klasse `MOVE-CORRESPONDING`.
Quelle: Enhancement Guide 5.2.1

## Karte
Frage: Wozu dienen Related Views in einem FBI View, und warum brauchen sie ein Suffix?
Antwort: Um Daten aus mehreren BO-Knoten in eine UI-Struktur zu lesen; das Pflicht-Suffix verhindert Kollisionen gleichnamiger Attribute.
Quelle: Enhancement Guide 5.2.1

## Karte
Frage: Wohin gehen die Field Descriptions eines FBI View, und was kann man damit setzen?
Antwort: In den FPM-Feldkatalog; z. B. Sorting Allowed, Allow Filter, Domain Fixed Values, Fixed Values, F4-Werte aus Code Value List.
Quelle: Enhancement Guide 5.2.1

## Karte
Frage: Welche 5 Einstellungen kann man im FBI View zu einer Action festlegen?
Antwort:
- Name und Tooltip (OTR-Aliase)
- Event-ID, deren Aktiv/Inaktiv-Zustand geerbt wird
- erlaubt im Read-Only-Modus
- nur bei markiertem Satz
- Navigationsziel (FBI ruft dann die Navigation Class)
Quelle: Enhancement Guide 5.2.1

## Karte
Frage: Welche Schlüssel hält eine FBI View Instance, und woher kommen sie?
Antwort: Die Schlüssel der angezeigten Instanzen; sie kommen aus den Wires der UIBBs.
Quelle: Enhancement Guide 5.2.2

## Karte
Frage: Wie reagiert eine FBI View Instance auf das Event SYNCUP?
Antwort: Sie wertet die Change Notifications aus und bestimmt, welche Schlüssel aufgefrischt werden müssen.
Quelle: Enhancement Guide 5.2.2

## Karte
Frage: Welche Rolle hat der FBI Controller, und enthält er Anwendungslogik?
Antwort: Er orchestriert zwischen View Instances und BO-Schicht; er enthält keine Anwendungslogik, nur technisches Framework.
Quelle: Enhancement Guide 5.2.3

## Karte
Frage: Was macht der Modification Buffer des FBI Controllers?
Antwort: Er sammelt die UI-Änderungen und gibt sie an die BO-Schicht weiter; die Antworten der BO-Schicht laufen zentral dort.
Quelle: Enhancement Guide 5.2.3

## Karte
Frage: Wozu dienen die weiteren Puffer des FBI Controllers für Knotendaten und Properties?
Antwort: Sie halten gelesene Daten und Properties (z. B. Pflichtfeld, eingabebereit) und vermeiden redundante BOPF-Service-Aufrufe.
Quelle: Enhancement Guide 5.2.3
