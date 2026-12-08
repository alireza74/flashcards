---
bereich: SAP TM > Technik
lektion: T001 TM-Architektur in S/4HANA und die Pakete /SCMTMS/
nummer: T001
stufe: 1
quellen: SAP TM 9.x Enhancement Guide (2017) Kap. 3; U20 Mandant 510 (Tabellen TDEVC, TDEVCT)
---

# Lernziel

Nach dieser Lektion weißt du, aus welchen Frameworks TM technisch besteht, in welcher Softwarekomponente TM in S/4HANA steckt und wie die Paketstruktur `/SCMTMS/` aufgebaut ist.

# Die Frameworks hinter TM

Der Enhancement Guide beschreibt TM als Anwendung auf mehreren Frameworks:

| Schicht | Framework | Aufgabe |
|---|---|---|
| Business-Logik | **BOPF** (Business Object Processing Framework) | modelliert und implementiert die Business Objects |
| Oberfläche | **Web Dynpro ABAP** mit **FPM** (Floor Plan Manager) | modelliert und konfiguriert die Oberflächen |
| Verbindung | **FBI** (FPM BOPF Integration) | verbindet die BOs im Backend mit der FPM-Oberfläche |

```diagram
FPM-Oberfläche : Web Dynpro ABAP
> über FBI
BOPF Service Manager : die einzige API zu den BOs
> ruft
Business Objects : z. B. /SCMTMS/TOR, /SCMTMS/TRQ
> lesen und schreiben
Datenbanktabellen : z. B. /SCMTMS/D_TORROT
```

Für Erweiterungen nennt der Guide zusätzlich: BAdIs, Strategien des Process Controllers, Bedingungen (Conditions), Change Controller, implizite Erweiterungen und die BOPF Enhancement Workbench.

:::pitfall
Der Enhancement Guide ist für **SAP TM 9.x** (eigenständiges TM) geschrieben. Die Frameworks gelten auch in S/4HANA; Aussagen zur Integration (z. B. Stammdaten über CIF) gelten im eingebetteten TM nicht mehr. Darum wird hier jede Aussage in U20 geprüft.
:::

# TM in S/4HANA: Softwarekomponente und Pakete

In S/4HANA ist TM kein Add-on, sondern Teil der Softwarekomponente **`S4CORE`**. Alle TM-Pakete gehören zur Liefereinheit `S4CORE`.

Oberstes Paket ist das **Strukturpaket `/SCMTMS/TMS_DU_STRUCTURE`** ("Strukturpaket für DU Transportation Management"). Darunter liegen Hauptpakete, zum Beispiel:

| Paket | Text in U20 |
|---|---|
| `/SCMTMS/BUSINESS_OBJECTS` | TM: Business-Objekte |
| `/SCMTMS/COMMON` | Hauptpaket für allgemeine TMS-Objekte |
| `/SCMTMS/PRINTING` | Drucken in TMS |
| `/SCMTMS/SOA` | TM-Services |
| `/SCMTMS/EVENT_MANAGEMENT` | Integration mit SAP Event Management |
| `/SCMTMS/GATEWAY` | Gateway-Services |
| `SAP_TM` | TM-Objekte ohne Namensraum |
| `VDM_TM` | TM VDM (CDS) |
| `RAP_TM` | TM RAP Facades |
| `ODATA_TM` | TM OData Services |

Unter `/SCMTMS/BUSINESS_OBJECTS` liegen die Pakete der einzelnen BOs, zum Beispiel:

```diagram
/SCMTMS/TMS_DU_STRUCTURE : Strukturpaket, Liefereinheit S4CORE
> enthält
/SCMTMS/BUSINESS_OBJECTS : TM: Business-Objekte
> enthält
/SCMTMS/TOR : BO TO | /SCMTMS/TRQ : BO-Transportanfrage | /SCMTMS/INVOICING : Fakturierung | /SCMTMS/PLN : Planungsobjekte
```

:::important
Wer in U20 ein TM-Objekt sucht, schaut zuerst ins passende BO-Paket: Freight Order, Freight Unit und Freight Booking liegen alle in `/SCMTMS/TOR`, weil sie dasselbe BO `/SCMTMS/TOR` sind (siehe P003, T002).
:::

# Im System

In U20 (Mandant 510):

- ADT oder `SE80`: Paket `/SCMTMS/TMS_DU_STRUCTURE` öffnen und bis `/SCMTMS/TOR` aufklappen.
- `SE16`: Tabelle `TDEVC`, Feld `PARENTCL` = `/SCMTMS/BUSINESS_OBJECTS` - zeigt alle BO-Pakete.

# Quiz

:::quiz
Frage: Mit welchem Framework sind die TM-Business-Objects modelliert?
- [ ] FPM
- [x] BOPF
- [ ] RAP
:::

:::quiz
Frage: Zu welcher Softwarekomponente gehören die TM-Pakete in U20?
- [ ] SCMTMS
- [x] S4CORE
- [ ] SAP_BASIS
:::

:::quiz
Frage: Wofür steht **FBI** im TM-Umfeld?
- [ ] Freight Booking Integration
- [x] Floor Plan Manager BOPF Integration
- [ ] Function Builder Interface
:::

# Quellen

- SAP TM 9.x Enhancement Guide (2017), Kap. 3 "BOPF - Overview and Architecture" (abat-Ablage `TM/Schulungen/Entwicklung/TM9xEnhancementGuide_2017.pdf`).
- U20 Mandant 510, gesehen am 03.12.2026: Pakethierarchie und Liefereinheit (`TDEVC`), Pakettexte (`TDEVCT`).

## Karte
Frage: Welche drei Frameworks bilden laut Enhancement Guide die Basis von TM?
Antwort:
- BOPF: Business Objects
- Web Dynpro ABAP mit FPM: Oberflächen
- FBI: Verbindung zwischen BOs und FPM-Oberfläche
Quelle: TM 9.x Enhancement Guide, Kap. 3

## Karte
Frage: Wofür steht **FPM**, und wofür wird es in TM genutzt?
Antwort: **Floor Plan Manager** - für Modellierung, Implementierung und Konfiguration der Web-Dynpro-Oberflächen.
Quelle: TM 9.x Enhancement Guide, Kap. 3

## Karte
Frage: Was macht **FBI** (FPM BOPF Integration)?
Antwort: Es verbindet die Business Objects im Backend mit der FPM-Oberfläche.
Quelle: TM 9.x Enhancement Guide, Kap. 3

## Karte
Frage: Welche Erweiterungstechniken nennt der Enhancement Guide neben BOPF?
Antwort: BAdIs, Process-Controller-Strategien, Bedingungen (Conditions), Change Controller, implizite Erweiterungen, BOPF Enhancement Workbench.
Quelle: TM 9.x Enhancement Guide, Kap. 3

## Karte
Frage: In welcher Softwarekomponente bzw. Liefereinheit steckt TM in S/4HANA?
Antwort: `S4CORE`
Quelle: U20 Mandant 510, Tabelle `TDEVC`

## Karte
Frage: Wie heißt das oberste Strukturpaket von TM in S/4HANA?
Antwort: `/SCMTMS/TMS_DU_STRUCTURE`
Quelle: U20 Mandant 510, Tabelle `TDEVC`

## Karte
Frage: Unter welchem Paket liegen die Pakete der TM-Business-Objects, z. B. `/SCMTMS/TOR` und `/SCMTMS/TRQ`?
Antwort: `/SCMTMS/BUSINESS_OBJECTS` ("TM: Business-Objekte")
Quelle: U20 Mandant 510, Tabelle `TDEVC`

## Karte
Frage: Welche TM-Pakete ohne Namensraum gibt es unter `/SCMTMS/TMS_DU_STRUCTURE` für CDS, RAP und OData?
Antwort:
- `VDM_TM`: TM VDM (CDS)
- `RAP_TM`: TM RAP Facades
- `ODATA_TM`: TM OData Services
Quelle: U20 Mandant 510, Tabellen `TDEVC`, `TDEVCT`

## Karte
Frage: In welchem Paket liegt das BO für Freight Orders, Freight Units und Freight Bookings?
Antwort: `/SCMTMS/TOR` (Text "BO TO")
Quelle: U20 Mandant 510, Tabellen `TDEVC`, `TDEVCT`

## Karte
Frage: Warum muss man Aussagen aus dem TM 9.x Enhancement Guide in S/4HANA prüfen?
Antwort: Der Guide beschreibt das eigenständige TM 9.x. Die Frameworks sind gleich, aber z. B. die Stammdaten-Integration über CIF gibt es im eingebetteten TM nicht mehr.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.3; SAP Learning S4TM2 U2 L2
