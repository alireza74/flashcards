---
bereich: SAP TM > Prozess
lektion: P015 Standardrouten und Fahrpläne
nummer: P015
stufe: 1
quellen: SAP Learning S48600 U3 L5 "Creating Default Routes and Schedules"; SAP Learning S4TM2 U2 L4 "Default Routes and Schedules"; U20 Mandant 510 (/SCMTMS/C_SCHTY, /SCMTMS/D_SCHROT, Domäne /SCMTMS/SCH_CAT, TVTRT, TSTCT, TFDIR)
---

# Lernziel

Nach dieser Lektion kannst du erklären, was eine Standardroute (Default Route) und ein Fahrplan (Schedule) ist, die Fahrplanarten unterscheiden und sagen, wie Abfahrten entstehen.

In P014 hast du Lanes kennengelernt: Sie sagen, **ob** ein Ort direkt erreichbar ist. Standardrouten und Fahrpläne legen fest, **über welche Stopps** und - beim Fahrplan - **wann** transportiert wird.

# Standardroute (Default Route)

Eine **Standardroute** ist eine feste Folge von Lokationen von einem Start zu einem Ziel. Start und Ziel können einzelne Lokationen oder ganze Zonen sein. Sie ist die Blaupause, die den Warenfluss durch das Netz lenkt.

- Sie kann die Reihenfolge der **Umschlaglokationen** bei intermodalen Transporten vorgeben.
- Bei Lkw-mit-Anhänger-Szenarien mit dynamischem Umkoppeln gibt sie die Orte zum An- und Abkoppeln des Anhängers vor.
- Je Stufe kann man Verkehrsart, Frachtführer, Fahrplan und weitere Angaben festlegen.
- Man nutzt sie statt Umschlagketten bei Kundenaufträgen und Lieferungen, Speditionsaufträgen und Speditionsangeboten.
- Weicht die gewünschte Route vom Vorschlag ab, kann man sie von Hand ändern.

In SAP Fiori: Master Data > **Define Default Routes**.

# Fahrplan (Schedule)

Ein **Fahrplan** ist eine Folge von Stopps, z. B. Häfen, Flughäfen oder Gateways, gültig für einen Zeitraum. Schiffe, Lkw oder Flugzeuge fahren sie **wiederkehrend** ab, ganz oder auf einem Teilstück. Es zählen:

- Transitdauer zwischen den Stopps,
- Cut-off-Zeiten,
- Aufenthaltsdauer an jedem Stopp.

Einen Mehrstopp-Fahrplan kann man in jeder Teilfolge nutzen; man muss nicht am ersten Stopp beginnen und am letzten enden. Fahrpläne pflegt man je Geschäftspartner bzw. Frachtführer.

:::important
Warum Fahrpläne vor allem bei Luft und See? Dort teilen sich viele Parteien Hafen- und Flughafenanlagen, es gibt mehr Wettbewerb und Regulierung. Abfahrten sind weniger flexibel als auf der Straße. Darum braucht die Planung feste, vorhersehbare Abfahrten.
:::

# Fahrplanarten

Ein **Gateway** ist ein Hub, an dem Fracht konsolidiert und dekonsolidiert wird, z. B. eine Containerfrachtstation (CFS).

| Gruppe | Art | Wofür |
|---|---|---|
| Gateway-Fahrplan | Road Gateway Schedule | direkte Verbindung zweier Gateways über die Straße |
| Gateway-Fahrplan | Sailing Schedule | Verbindung zweier See-Gateways, mit Lade- und Löschhäfen |
| Gateway-Fahrplan | Master Flight Schedule | Verbindung von Flughafen-Gateways; Anschlussflüge über Referenz auf mehrere Carrier-Flugpläne |
| Carrier-Fahrplan | Ocean Carrier Schedule | Standard-Stoppfolge eines Schiffs |
| Carrier-Fahrplan | Carrier Flight Schedule | Standard-Stoppfolge eines Flugzeugs, auch Anschlussflüge mit mehreren Stufen und Frachtführern |
| Carrier-Fahrplan | Road Schedule | Standard-Stoppfolge eines Lkw |

- **Gateway-Fahrpläne** verbinden zwei Gateways. Je Stufe kann man auf einen Carrier-Fahrplan verweisen; dann werden dessen Abfahrtsregeln und Reisen übernommen.
- **Carrier-Fahrpläne** müssen keine Gateways enthalten. Aus **Abfahrtsregeln** erzeugt das System Abfahrten automatisch, unter Beachtung von Transitdauer und Cut-off.
- Gateway-Fahrplan **direkt**: von A nach B ohne Wechsel der Verkehrsart (z. B. Gateway Nürnberg - Gateway Hamburg per Lkw). **Indirekt**: mit Wechsel (z. B. Gateway Hamburg - Gateway Kapstadt per Lkw und Schiff).

Die **Fahrplanart** (Schedule Type) ergibt sich aus Verkehrsart, Gateway, direkt und Referenz. In der Fahrplanart legt man auch fest, ob der Fahrplan **begrenzte Kapazitäten** und **Transportkosten** hat.

# Abfahrten

Es gibt **vier Wege** zu Fahrplanabfahrten:

1. manuell für ein bestimmtes Datum,
2. aus Abfahrtsregeln nach Muster, z. B. jeden Montag um 12 Uhr,
3. Upload mit Report `/SCMTMS/SCH_UPLOAD`,
4. Funktionsbaustein `/SCMTMS/BAPI_SCHEDULE_SAVEMULT`.

```diagram
Fahrplan : Stoppfolge, Gültigkeit
> Abfahrtsregel, manuell oder Upload
Abfahrten : konkrete Termine
> Planung nutzt
Transport auf dem Fahrplan
```

| Objekt | Zum Anlegen / Hochladen | Zum Löschen |
|---|---|---|
| Funktionsbaustein | `/SCMTMS/BAPI_SCHEDULE_SAVEMULT` (See, Luft, Straße) | `/SCMTMS/BAPI_SCHEDULE_DELMULTI` |
| Report | `/SCMTMS/SCH_UPLOAD` (Luft, Tabelle oder CSV) | `/SCMTMS/SCH_DELETION` |

# So sieht es in U20 aus

Standardrouten und Fahrpläne teilen sich in U20 dieselbe Customizing-Tabelle `/SCMTMS/C_SCHTY` "Fahrplanarten definieren". Das Feld `CAT` (Fahrplantyp) trennt sie: `S` Fahrplan, `D` Standardroute.

| Art | Typ | Verkehrszweig | Gateway | Direkt | Referenz |
|---|---|---|---|---|---|
| `1000` | `S` | `03` See | | | |
| `1100` | `S` | `05` Luft | | | |
| `1200` | `S` | `01` Straße | | | |
| `1300` | `S` | `02` Bahn | | | |
| `2000` | `S` | `03` See | X | | |
| `2100` | `S` | `03` See | X | | X |
| `2200` | `S` | `01` Straße | X | X | |
| `2500` | `S` | `05` Luft | X | | |
| `2600` | `S` | `05` Luft | X | | X |
| `3000` | `D` | `01` Straße | | | |

Die Spalten sind die Felder `CONSOLIDATION` ("Fahrplan verwendet Gateway"), `CONS_DIRECT` ("Direkt") und `REFERENCE` ("Referenz zu anderem Fahrplan") - genau die Merkmale aus dem Kurs. Weitere Felder: `USE_CAPA` (Kapazitäten verwenden), `USE_COSTS` (Transportkosten verwenden), `TOR_TYPE` (Belegart).

Die Fahrpläne und Routen selbst stehen in `/SCMTMS/D_SCHROT`, die Stoppfolge in `/SCMTMS/D_SCHLOC` ("Lokationsreihenfolge"), die Abfahrten in `/SCMTMS/D_SCHDEP`. In Mandant 510 gibt es z. B. Straßenfahrpläne der Arten `1200` und `ZFH1` und Standardrouten der Arten `3000` und `ZSR1`.

:::pitfall
Fahrplan und Standardroute sind dasselbe technische Objekt mit unterschiedlichem Fahrplantyp. Wer in `/SCMTMS/D_SCHROT` sucht, muss auf `SCH_CAT` achten (`S` oder `D`).
:::

# Im System

In U20 (Mandant 510), nur ansehen:

- `/SCMTMS/WD82C` "Fahrplan anzeigen", `/SCMTMS/WD83C` "Standardroute anzeigen".
- `/SCMTMS/SCH_TYPE` "Customizing für Fahrplanart definieren": Arten `2200` und `3000` vergleichen.
- `/SCMTMS/SCH_CRT_DEP` "Anlegen von Fahrplanabfahrt" (nicht ausführen).
- `SE16`: `/SCMTMS/C_SCHTY`, `/SCMTMS/D_SCHROT`.

# Quiz

:::quiz
Frage: Was gibt eine **Standardroute** vor?
- [ ] die Abfahrtszeiten eines Schiffs
- [x] eine feste Folge von Lokationen von Start zu Ziel
- [ ] die Frachtrate eines Frachtführers
:::

:::quiz
Frage: Welche Fahrplanart verbindet zwei See-Gateways mit Lade- und Löschhäfen?
- [ ] Ocean Carrier Schedule
- [x] Sailing Schedule
- [ ] Road Gateway Schedule
:::

:::quiz
Frage: Ein Gateway-Fahrplan führt von Hamburg nach Kapstadt per Lkw und Schiff. Wie heißt das?
- [ ] direkt
- [x] indirekt
- [ ] Referenz
:::

:::quiz
Frage: Woran unterscheidet U20 in `/SCMTMS/C_SCHTY` einen Fahrplan von einer Standardroute?
- [ ] an der Belegart
- [x] am Fahrplantyp `CAT` (`S` oder `D`)
- [ ] am Verkehrszweig
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Unsere Exporte nach Südafrika laufen immer gleich: per Lkw zum Hafen Hamburg, dann mit der Reederei nach Kapstadt. Die Reederei fährt jeden Montag. Wie bilden wir das in TM ab, und wie bekommen wir die Abfahrten ins System?"
:::

:::solution Musterantwort
1. **Weg festlegen:** eine **Standardroute** vom Werk nach Kapstadt mit Hamburg als Umschlaglokation. Je Stufe Verkehrsart (Straße, See), gegebenenfalls Frachtführer und Fahrplan angeben. Abweichungen kann der Planer von Hand ändern.
2. **Seestrecke:** ein **Ocean Carrier Schedule** der Reederei mit der Stoppfolge des Schiffs. Sollen Gateways (z. B. Containerfrachtstationen) dazwischen, ein **Sailing Schedule** mit Referenz auf den Carrier-Fahrplan; dann gehen Abfahrtsregeln und Reisen auf ihn über.
3. **Abfahrten:** eine **Abfahrtsregel** "jeden Montag", daraus erzeugt TM die Abfahrten unter Beachtung von Transitdauer und Cut-off. Alternativ per Upload (`/SCMTMS/SCH_UPLOAD` für Luft) oder per `/SCMTMS/BAPI_SCHEDULE_SAVEMULT`.
4. **Fahrplanart:** im Customizing legt man fest, ob Kapazitäten und Transportkosten im Fahrplan verwendet werden.
:::

# Quellen

- [SAP Learning S48600 U3 L5: Creating Default Routes and Schedules](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/creating-default-routes-and-schedules_d8f12e24-c293-412e-abf7-a78c9ce8dda6), gesehen am 03.12.2026
- [SAP Learning S4TM2 U2 L4: Default Routes and Schedules](https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/default-routes-and-schedules), gesehen am 03.12.2026
- U20 Mandant 510, gesehen am 03.12.2026: Tabellen `/SCMTMS/C_SCHTY`, `/SCMTMS/D_SCHROT`, `TVTRT`; Domäne `/SCMTMS/SCH_CAT` (`DD07T`); Feldtexte `DD03M`; Tabellentexte `DD02T`; Transaktionstexte `TSTCT`; Funktionsbausteine `TFDIR`; Reports `TADIR`.

## Karte
Frage: Was ist eine **Standardroute** (Default Route)?
Antwort: Eine feste Folge von Lokationen (oder Zonen) von einem Start zu einem Ziel; die Blaupause für den Warenfluss durch das Netz.
Quelle: SAP Learning S48600 U3 L5

## Karte
Frage: Was kann eine Standardroute bei intermodalen Transporten vorgeben?
Antwort: Die Reihenfolge der Umschlaglokationen.
Quelle: SAP Learning S48600 U3 L5

## Karte
Frage: Statt welcher Funktion und für welche Belege kann man Standardrouten nutzen?
Antwort: Statt Umschlagketten, bei Kundenaufträgen und Lieferungen, Speditionsaufträgen und Speditionsangeboten.
Quelle: SAP Learning S4TM2 U2 L4

## Karte
Frage: Was ist ein **Fahrplan** (Schedule) in TM?
Antwort: Eine Folge von Stopps (z. B. Häfen, Flughäfen, Gateways), gültig für einen Zeitraum, die Schiffe, Lkw oder Flugzeuge wiederkehrend ganz oder teilweise abfahren.
Quelle: SAP Learning S48600 U3 L5

## Karte
Frage: Welche 3 Zeitangaben bestimmen die Bewegung auf einem Fahrplan?
Antwort:
- Transitdauer zwischen den Stopps
- Cut-off-Zeiten
- Aufenthaltsdauer an jedem Stopp
Quelle: SAP Learning S48600 U3 L5

## Karte
Frage: Was ist ein **Gateway**?
Antwort: Ein Transport-Hub, an dem Fracht konsolidiert und dekonsolidiert wird, z. B. eine Containerfrachtstation.
Quelle: SAP Learning S4TM2 U2 L4; S48600 U3 L5

## Karte
Frage: Welche 3 Arten von Gateway-Fahrplänen gibt es?
Antwort:
- Road Gateway Schedule
- Sailing Schedule
- Master Flight Schedule
Quelle: SAP Learning S48600 U3 L5

## Karte
Frage: Welche 3 Arten von Carrier-Fahrplänen gibt es?
Antwort:
- Ocean Carrier Schedule (Schiff)
- Carrier Flight Schedule (Flugzeug)
- Road Schedule (Lkw)
Quelle: SAP Learning S48600 U3 L5; S4TM2 U2 L4

## Karte
Frage: Was bewirkt bei einem Gateway-Fahrplan die Referenz auf einen Carrier-Fahrplan?
Antwort: Abfahrtsregeln und Reisen des Carrier-Fahrplans werden übernommen.
Quelle: SAP Learning S48600 U3 L5

## Karte
Frage: Worin unterscheiden sich **direkte** und **indirekte** Gateway-Fahrpläne?
Antwort:
- direkt: von A nach B ohne Wechsel der Verkehrsart
- indirekt: mit Wechsel der Verkehrsart (z. B. Lkw und Schiff)
Quelle: SAP Learning S4TM2 U2 L4

## Karte
Frage: Auf welche 4 Wege entstehen Fahrplanabfahrten?
Antwort:
- manuell für ein Datum
- aus Abfahrtsregeln (z. B. jeden Montag 12 Uhr)
- Upload-Report `/SCMTMS/SCH_UPLOAD`
- Funktionsbaustein `/SCMTMS/BAPI_SCHEDULE_SAVEMULT`
Quelle: SAP Learning S4TM2 U2 L4

## Karte
Frage: Womit löscht man Fahrpläne?
Antwort: Report `/SCMTMS/SCH_DELETION` oder Funktionsbaustein `/SCMTMS/BAPI_SCHEDULE_DELMULTI`.
Quelle: SAP Learning S4TM2 U2 L4; U20 `TADIR`, `TFDIR`

## Karte
Frage: Welche 2 Dinge legt man in der Fahrplanart fest, außer Verkehrsart, Gateway, direkt und Referenz?
Antwort: Ob der Fahrplan begrenzte Kapazitäten und Transportkosten hat.
Quelle: SAP Learning S4TM2 U2 L4; U20 `/SCMTMS/C_SCHTY` (`USE_CAPA`, `USE_COSTS`)

## Karte
Frage: Welches Feld in `/SCMTMS/C_SCHTY` trennt Fahrplan und Standardroute, und welche Werte hat es?
Antwort: `CAT` (Fahrplantyp): `S` Fahrplan, `D` Standardroute.
Quelle: U20 Mandant 510, `/SCMTMS/C_SCHTY`, Domäne `/SCMTMS/SCH_CAT`

## Karte
Frage: Mit welchen Transaktionen zeigt man in U20 einen Fahrplan und eine Standardroute an?
Antwort:
- `/SCMTMS/WD82C` Fahrplan anzeigen
- `/SCMTMS/WD83C` Standardroute anzeigen
Quelle: U20 Mandant 510, Tabelle `TSTCT`
