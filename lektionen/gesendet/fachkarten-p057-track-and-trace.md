---
bereich: SAP TM > Prozess
lektion: P057 Track & Trace, Ereignisse
nummer: P057
stufe: 3
quellen: SAP Learning S4TM2 U8 L5 "Track & Trace"; SAP Learning S48600 U7 L5 "Monitoring the Execution of the Freight Documents"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du die drei Stufen des Execution Tracking einstellen, erklären, wie TM mit SAP Event Management über Application Object Types, Event Handler und Ereignismeldungen zusammenarbeitet, und SAP EM von Global Track and Trace abgrenzen.

# Execution Tracking

Execution Tracking legt fest, ob Anwender die Ausführung eines TM-Belegs **manuell melden** können, z. B. "Freight Order ist am Ziel angekommen". Es gilt für Freight Units, Freight Orders und Freight Bookings sowie Transportation Units.

| Option | Wirkung |
|---|---|
| No Execution Tracking | keine Verfolgung (Standard) |
| Execution Tracking | Verfolgung ohne externes Event Management; Daten in der TM-Datenbank |
| Execution Tracking with External Event Management | Daten in der TM-Datenbank und zusätzlich an ein externes System wie SAP Event Management |

Customizing am Belegtyp: Define Freight Order Types (bzw. Freight Booking, Transportation Unit, Freight Unit Types) > Details > **Execution Settings** > Feld **Execution Tracking Relevance**.

In U20 heißt das Feld TRACK_EXEC_REL (1 keine Ausführungsüberwachung, 2 Ausführungsüberwachung, 3 mit externem Event Management). FO-Typ YR01 und FU-Typ ZFU1 stehen auf 2.

# SAP Event Management in TM

Mit SAP EM melden Anwender Ist-Ereignisse über einfache Oberflächen, das System vergleicht Ist- mit Erwartungszeit, und auch **unerwartete** Ereignisse lassen sich melden. Für jedes verfolgte Objekt gibt es so einen Datensatz mit dem letzten bekannten Ereignis: pünktlich, verspätet oder etwas Unerwartetes. Regeln in EM können Folgeaktivitäten auslösen.

Verfolgt werden Freight Unit, Freight Order, Freight Booking, Transportation Unit, Resource und Instruction Execution für Standard Operating Procedures. Rollen wie Disponent, Versender oder Auftraggeber verfolgen geplante Ereignisse oder melden Ist-Ereignisse. Ziel ist **Management by Exception**: schneller reagieren, weniger Feuerwehr spielen.

Die vier Eckpfeiler von SAP EM: **Monitor, Notify, Analyze, Adjust**. Monitoring sammelt Daten aus den Quellsystemen, Alerts gehen bei Abweichungen an die Verantwortlichen, Anpassungen lassen sich simulieren, Auswertungen laufen über SAP BW.

# Wie TM und EM zusammenarbeiten

Zwei Schnittstellen:

1. **Event Handler anlegen und aktualisieren**, mit allen erwarteten Ereignissen, Parametern und Tracking-IDs.
2. **Ereignisse melden** aus TM, z. B. Be- oder Entladen einer Freight Unit oder Freight Order.

Voraussetzung sind **Application Object Types (AOT)**. Aus ihnen entstehen Extraktoren, die die Daten an EM schicken und dort Event Handler anlegen. Ein AOT enthält:

- erwartete Ereignisse mit Plandaten und -zeiten
- Tracking-IDs, die das Objekt eindeutig kennzeichnen, z. B. eine Freight Order
- Info- und Systemparameter

Der **Event Handler** repräsentiert einen Beleg oder Prozess in EM, unabhängig von seiner Herkunft. EM prüft daran, ob die gemeldeten Ist-Ereignisse zu den erwarteten passen. TM meldet Ereignisse über **Event Types** an EM.

In U20 steht der AOT am Belegtyp im Feld AOTYPE: YR01 = YTMOS_TO, 1001 = ODT20_TO, FU-Typ ZFU1 = GTT_FU.

:::pitfall
SAP Business Network Global Track and Trace ist eine Cloud-Lösung mit eigener Lizenz. SAP Event Management gibt es auch on-premise und kann auf demselben S/4HANA-System wie TM laufen.
:::

# Quiz

:::quiz
Frage: Welche Execution-Tracking-Option ist der Standard?
- [x] No Execution Tracking
- [ ] Execution Tracking
- [ ] Execution Tracking with External Event Management
:::

:::quiz
Frage: Was muss konfiguriert sein, damit TM Event Handler in SAP EM anlegen kann?
- [ ] Ein PPF-Aktionsprofil
- [x] Application Object Types
- [ ] Ein Diskrepanzprofil
:::

# Szenario-Übung

:::exam Kundenfrage
"Unsere Disponenten sollen bei jedem Straßentransport sehen, ob er pünktlich ist, und bei Verspätung automatisch informiert werden. Die Fahrer melden Ankunft und Entladung. Wir wollen dafür kein Cloud-Abo, sondern alles in unserem S/4HANA-System."
:::

:::solution Musterantwort
1. **Execution Tracking:** am Freight Order Type unter Execution Settings die Option Execution Tracking with External Event Management.
2. **SAP Event Management:** on-premise, auch auf demselben S/4HANA-System wie TM möglich; Global Track and Trace wäre Cloud mit eigener Lizenz.
3. **Application Object Type:** am Typ pflegen; daraus legt TM über Extraktoren je Freight Order einen Event Handler mit erwarteten Ereignissen und Tracking-IDs an.
4. **Melden:** Ankunft und Entladung als Ist-Ereignisse; EM vergleicht mit den erwarteten Zeiten.
5. **Alerts:** Notify-Funktion von EM informiert bei Abweichung; Management by Exception.
:::

# Quellen

- SAP Learning, Kurs S4TM2, Unit 8, Lektion "Track & Trace", gelesen am 10.12.2026.
- SAP Learning, Kurs S48600, Unit 7, Lektion "Monitoring the Execution of the Freight Documents", gelesen am 10.12.2026.
- U20 Mandant 510: /SCMTMS/C_TORTY Felder TRACK_EXEC_REL (Domäne /SCMTMS/TRACK_EXEC_REL), AOTYPE, geprüft am 10.12.2026.

## Karte
Frage: Was legt Execution Tracking fest?
Antwort: Ob Anwender die Ausführung eines TM-Belegs manuell melden können, z. B. dass eine Freight Order am Ziel angekommen ist.
Quelle: SAP Learning S4TM2 U8 L5

## Karte
Frage: Für welche Belege gibt es Execution Tracking?
Antwort: Freight Units, Freight Orders und Freight Bookings sowie Transportation Units.
Quelle: SAP Learning S4TM2 U8 L5

## Karte
Frage: Welche drei Optionen hat Execution Tracking?
Antwort: No Execution Tracking (Standard), Execution Tracking (Daten in TM) und Execution Tracking with External Event Management (zusätzlich an z. B. SAP EM).
Quelle: SAP Learning S4TM2 U8 L5

## Karte
Frage: Wo stellt man Execution Tracking für Freight Orders ein?
Antwort: Define Freight Order Types > Details > Execution Settings > Execution Tracking Relevance; technisch Feld TRACK_EXEC_REL (1, 2, 3).
Quelle: SAP Learning S4TM2 U8 L5; U20 Mandant 510 /SCMTMS/C_TORTY

## Karte
Frage: Welche TM-Objekte kann SAP EM verfolgen?
Antwort: Freight Unit, Freight Order, Freight Booking, Transportation Unit, Resource, Instruction Execution für Standard Operating Procedures.
Quelle: SAP Learning S4TM2 U8 L5, S48600 U7 L5

## Karte
Frage: Was sind die vier Eckpfeiler von SAP Event Management?
Antwort: Monitor, Notify, Analyze, Adjust.
Quelle: SAP Learning S4TM2 U8 L5, S48600 U7 L5

## Karte
Frage: Über welche zwei Schnittstellen arbeiten TM und EM zusammen?
Antwort: Anlegen/Aktualisieren des Event Handlers mit erwarteten Ereignissen und Tracking-IDs; Melden von Ereignissen aus TM, z. B. Be- oder Entladen.
Quelle: SAP Learning S4TM2 U8 L5

## Karte
Frage: Wozu braucht man Application Object Types?
Antwort: Aus ihnen entstehen Extraktoren, die Daten an SAP EM senden und dort Event Handler anlegen.
Quelle: SAP Learning S4TM2 U8 L5

## Karte
Frage: Was enthält ein Application Object Type?
Antwort: Erwartete Ereignisse mit Plandaten, Tracking-IDs zur eindeutigen Kennzeichnung und Info- und Systemparameter.
Quelle: SAP Learning S4TM2 U8 L5

## Karte
Frage: Was ist ein Event Handler?
Antwort: Die herkunftsunabhängige Darstellung eines Belegs oder Prozesses in SAP EM; daran prüft EM, ob Ist-Ereignisse zu den erwarteten passen.
Quelle: SAP Learning S4TM2 U8 L5

## Karte
Frage: Wo steht in U20 der Application Object Type eines FO-Typs?
Antwort: In /SCMTMS/C_TORTY Feld AOTYPE, z. B. YR01 = YTMOS_TO.
Quelle: U20 Mandant 510 /SCMTMS/C_TORTY

## Karte
Frage: Was ist der Hauptunterschied zwischen SAP EM und Global Track and Trace?
Antwort: Global Track and Trace ist Cloud und separat lizenziert; SAP EM gibt es auch on-premise, auf demselben S/4HANA-System wie TM möglich.
Quelle: SAP Learning S48600 U7 L5
