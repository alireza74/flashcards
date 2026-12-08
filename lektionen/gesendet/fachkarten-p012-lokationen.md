---
bereich: SAP TM > Prozess
lektion: P012 Lokationen
nummer: P012
stufe: 1
quellen: SAP Learning S48600 U3 L2 "Creating Locations", U3 L3 (Umschlaglokation); SAP Learning S4TM2 U2 L2 "Transportation Network"; U20 Mandant 510 (/SAPAPO/LOC, Domänen /SAPAPO/C_LOCTYPE und D_GEOPREC, GEOCODERS, GEOCD2CLS, /SAPAPO/CREATE_LOCATION, TSTCT)
datum: 2026-12-03
---

# Lernziel

Nach dieser Lektion kannst du erklären, was eine Lokation (Location) ist, auf welchen drei Wegen sie entsteht, was eine Einmal-Lokation ist und warum gute Geokoordinaten wichtig sind.

In P011 hast du die Lokation als Baustein des Transportnetzes kennengelernt. Jetzt geht es um die Lokation selbst.

# Was ist eine Lokation?

Eine **Lokation** ist ein logischer oder physischer Ort, an dem Produkte oder Ressourcen mengenmäßig geführt werden. Für TM heißt das:

- Jede Freight Unit hat eine Start- und eine Ziellokation.
- Unterwegs kann sie durch weitere Lokationen laufen (Umschlag).
- In Lokationen wird be- und entladen.

Eine Lokation hat einen **Namen** und einen **Lokationstyp** (Location Type). Der Typ ordnet die Lokation nur ein. Er **steuert keine Geschäftsprozesse**.

# Lokationstypen

P011 zeigte die wichtigsten Typen. Die Domäne `/SAPAPO/C_LOCTYPE` in U20 kennt noch mehr. Die im Kurs genannten:

| Typ | Text in U20 | Typ | Text in U20 |
|---|---|---|---|
| `1001` | Produktionswerk | `1120` | Bahnhof |
| `1002` | Distributionszentrum | `1130` | Containerfrachtstation |
| `1003` | Versandstelle | `1140` | Hub |
| `1005` | Transportzone | `1150` | Gateway |
| `1021` | Geschäftspartner | `1160` | Containerdepot |
| `1030` | Terminal | `1170` | Lager |
| `1040` | Filiale | `1180` | Spediteurlager |
| `1100` | Hafen | `1200` | Ladestelle |
| `1110` | Flughafen | | |

:::important
Auch eine **Transportzone** steht als Lokation mit Typ `1005` in der Tabelle `/SAPAPO/LOC`. In U20 gibt es dort z. B. `DE NORD`, `DEUTSCHLAND` und `ZIP_ZONE_1` mit Typ `1005`. Mehr dazu in P013.
:::

# Wie entstehen Lokationen?

```diagram
Werk / Versandstelle : Report anlegen, Report ändern
> oder
Geschäftspartner : Report oder BAdI
> oder
TM-relevanter Beleg : automatisch beim Anlegen oder Ändern
> ergibt
Lokation : mit Typ und Adresse
```

1. **Report `/SAPAPO/CREATE_LOCATION`** ("Lokationen für Geschäftspartner, Werke und Versandstellen anlegen"). Man wählt Werke, Versandstellen und Geschäftspartner aus. Für alle ohne Lokation legt der Report eine an. Er übernimmt die Adresse, berechnet Geokoordinaten, legt bei Bedarf die Transportzonen-Lokation an und aktualisiert die Zuordnung Lokation - Zone. Wahlweise nur für die Standardadresse oder auch für Lieferadressen.
2. **Automatisch aus Belegen**: Beim Anlegen oder Ändern eines TM-relevanten Belegs prüft das System, ob alle nötigen Lokationen da sind, und legt fehlende an. Belege: Kundenauftrag, Bestellung, Umlagerungsbestellung, Auslieferung, Anlieferung.
3. **Beim Sichern des Geschäftspartners** über das BAdI **`/SAPAPO/LOC_CREATE`**. Darin legt man fest, wann eine Lokation angelegt oder geändert wird. Ändert sich danach die Adresse des Partners, wird die Lokation automatisch nachgezogen.

# Lokationen von Geschäftspartnern

- Ein Geschäftspartner kann mehrere Standard- und Lieferadressen haben; eine gültige Standardadresse braucht er immer.
- Zu jeder relevanten Adresse kann es eine eigene Lokation geben. Die **Adressnummer** der Lokation ist dieselbe wie beim Geschäftspartner.
- Kommt ein Kundenauftrag oder eine Auslieferung, sucht TM die passende Lokation über die Adresse und beachtet dabei die Gültigkeit der Adresse.

# Einmal-Lokationen (One-Time Locations)

Orte, die man nicht dauerhaft als Stammdaten führen will, werden als **Einmal-Lokation** gespeichert, z. B. beim Anlegen eines Speditionsauftrags (Forwarding Order). Das System erzeugt sie aus Einmal-Adressdaten. Kennzeichen: Name, Adresse, Kommunikationsdaten. Zu einer Einmal-Lokation kann man eine Notiz anlegen, höchstens eine je Lokation und Sprache. Laut Kurs braucht man dafür einen eigenen Nummernkreis (SAP-Hinweis 2981536).

# Umschlaglokation (Transshipment Location)

Eine Umschlaglokation wird **einer anderen Lokation oder einer Transportzone zugeordnet**. Ist sie einer Zone zugeordnet, gilt sie als Umschlaglokation für alle Lokationen dieser Zone.

# Geokodierung

**Geokodierung** heißt: aus der Adresse die Koordinaten (Längen- und Breitengrad) bestimmen. Die Koordinaten sind die Grundlage für Distanz und Dauer und für die Kartenanzeige.

- Ohne weitere Software bestimmt der SAP-Geokodierer die Koordinate nur auf Ebene **Land/Region**. Das reicht, wenn man keine Distanzen, Zeiten oder Karten braucht.
- Koordinaten für volle Adressen liefert externe Geokodierungs-Software (je nach ihren Fähigkeiten). Der Kurs nennt u. a. Google, Here und PTV.
- In der Lokation stehen die Koordinaten im Bereich **Geographical Data** (geografische Daten). Man kann sie von Hand überschreiben. Das Feld **Präzision** zeigt, wie genau das Ergebnis ist.

## So sieht es in U20 aus

| Lokation | Typ | Präzision (`PRECISID`) | Geokodierer (`SRCID`) |
|---|---|---|---|
| `SP_1010` | `1003` Versandstelle | `1200` Hausnummer (exakt) | `ZPTV` |
| `SP_A001` | `1003` Versandstelle | `1100` Hausnummer (interpoliert) | `ZPTV` |
| `IMPORT GMBH` | `1001` Produktionswerk | `0300` Land | `SAP0` |
| `PORT_CNSHA` | `1100` Hafen | `0300` Land | `SAP0` |

In `GEOCD2CLS` steht zu `SAP0` der Text "SAP Geocoder (Country/Region level)". `ZPTV` ist dort eine PTV-Anbindung von abat (Text "Abat PTV TM Integration V1 & V2"). In `GEOCODERS` ist je Land festgelegt, welche Geokodierer in welcher Reihenfolge laufen.

:::pitfall
Land-Präzision kann weit danebenliegen. In U20 hat `PORT_CNSHA` (Hafen Shanghai) mit `SAP0` die Koordinaten 105 / 35 - dieselben wie `IMPORT GMBH`. Die zweite Hafen-Lokation `CNSHA` hat 122,4 / 30,7. Wer mit Distanzen plant, muss die Präzision prüfen.
:::

# Im System

In U20 (Mandant 510):

- `/SCMTMS/LOC3` "Lokationen definieren" oder `/SAPAPO/LOC3` "Stammdaten: Lokationen": eine Lokation öffnen, Typ und geografische Daten ansehen.
- `SE38`: Report `/SAPAPO/CREATE_LOCATION` (nur ansehen, nicht ausführen).
- `/SAPAPO/MASSGEOCODE` "Lokation: Massengeokodierung" und `/SAPAPO/UPDT_GEOCODE` "Geodaten f. Lokationen neu berechnen" - die Werkzeuge für die Geokodierung vieler Lokationen.
- `SE16`: Tabelle `/SAPAPO/LOC`, Felder `LOCNO`, `LOCTYPE`, `PRECISID`, `SRCID`.

# Quiz

:::quiz
Frage: Was steuert der **Lokationstyp**?
- [ ] welche Planungsprofile gelten
- [x] nichts - er ordnet die Lokation nur ein
- [ ] welche Frachtführer die Lokation anfahren
Erklärung: Laut Kurs dienen Lokationstypen nur als Referenz, nicht zur Steuerung von Prozessen.
:::

:::quiz
Frage: Womit legt man Lokationen für viele Werke, Versandstellen und Geschäftspartner auf einmal an?
- [x] Report `/SAPAPO/CREATE_LOCATION`
- [ ] BAdI `/SAPAPO/LOC_CREATE`
- [ ] Transaktion `/SCMTMS/WD82V`
:::

:::quiz
Frage: Eine Lokation hat Präzision `0300`. Was heißt das?
- [ ] Koordinate auf Hausnummer genau
- [ ] Koordinate auf Postleitzahl genau
- [x] Koordinate nur auf Land genau
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Wir legen täglich neue Kunden als Geschäftspartner an. Müssen wir für jeden Kunden in TM von Hand eine Lokation anlegen? Und warum zeigt die Karte manche Kunden mitten im Land statt an ihrer Adresse?"
:::

:::solution Musterantwort
1. **Kein Handanlegen nötig.** Drei Wege: Lokationen entstehen automatisch, sobald ein TM-relevanter Beleg (Kundenauftrag, Bestellung, Lieferung) sie braucht. Für viele Partner auf einmal gibt es den Report `/SAPAPO/CREATE_LOCATION`. Soll die Lokation schon beim Sichern des Partners entstehen, implementiert man das BAdI `/SAPAPO/LOC_CREATE`; Adressänderungen werden dann nachgezogen.
2. **Karte:** Die Lage kommt aus der Geokodierung. Der SAP-Standard-Geokodierer liefert nur Land/Region. Darum liegen solche Kunden in der Mitte des Landes oder der Region.
3. **Lösung:** Präzision der Lokationen prüfen, eine Geokodierungs-Software für volle Adressen anbinden (z. B. PTV), dann neu geokodieren. Einzelne Koordinaten kann man auch von Hand überschreiben.
4. **Warum wichtig:** Koordinaten sind die Basis für Distanz, Dauer und Kartenanzeige in der Planung.
:::

# Quellen

- [SAP Learning S48600 U3 L2: Creating Locations](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/creating-locations_d2c92015-66a6-4114-92cb-5d346dd5cd29), gesehen am 03.12.2026
- [SAP Learning S48600 U3 L3: Creating Transportation Zones](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/creating-transportation-zones_f395b510-0858-47dd-a6a4-011b2f8ccfbc) (Abschnitt Umschlaglokation), gesehen am 03.12.2026
- [SAP Learning S4TM2 U2 L2: Transportation Network](https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/transportation-network) (Location Master, Geocoding Locations), gesehen am 03.12.2026
- U20 Mandant 510, gesehen am 03.12.2026: Tabelle `/SAPAPO/LOC`, Domänen `/SAPAPO/C_LOCTYPE` und `D_GEOPREC` (`DD07T`), Tabellen `GEOCODERS`, `GEOCD2CLS`, Programm `/SAPAPO/CREATE_LOCATION`, BAdI `/SAPAPO/LOC_CREATE` (`BADI_SPOT`, Erweiterungsspot `/SAPAPO/ENH_LOC_CREATE`), Transaktionstexte (`TSTCT`).

## Karte
Frage: Was ist eine **Lokation** in TM?
Antwort: Ein logischer oder physischer Ort, an dem Produkte oder Ressourcen mengenmäßig geführt werden - Start, Ziel oder Umschlagpunkt eines Transports.
Quelle: SAP Learning S48600 U3 L2

## Karte
Frage: Welche zwei Angaben braucht man mindestens, um eine Lokation zu definieren?
Antwort: Name und Lokationstyp.
Quelle: SAP Learning S48600 U3 L2

## Karte
Frage: Steuert der Lokationstyp Geschäftsprozesse?
Antwort: Nein. Er ordnet die Lokation nur ein (Referenz).
Quelle: SAP Learning S48600 U3 L2

## Karte
Frage: Welche Lokationstypen haben Transportzone, Hafen und Hub?
Antwort:
- Transportzone: `1005`
- Hafen: `1100`
- Hub: `1140`
Quelle: SAP Learning S48600 U3 L2; U20 Domäne `/SAPAPO/C_LOCTYPE`

## Karte
Frage: Auf welchen 3 Wegen entstehen Lokationen in TM?
Antwort:
- Report `/SAPAPO/CREATE_LOCATION` (Werke, Versandstellen, Geschäftspartner)
- automatisch aus TM-relevanten Belegen
- beim Sichern des Geschäftspartners über BAdI `/SAPAPO/LOC_CREATE`
Quelle: SAP Learning S48600 U3 L2

## Karte
Frage: Was macht der Report `/SAPAPO/CREATE_LOCATION` für jedes ausgewählte Objekt ohne Lokation?
Antwort: Legt die Lokation mit der vorhandenen Adresse an, berechnet Geokoordinaten, legt bei Bedarf die Transportzonen-Lokation an und aktualisiert die Zuordnung Lokation - Zone.
Quelle: SAP Learning S48600 U3 L2

## Karte
Frage: Aus welchen Belegen kann TM Lokationen automatisch anlegen?
Antwort: Kundenauftrag, Bestellung, Umlagerungsbestellung, Auslieferung, Anlieferung.
Quelle: SAP Learning S48600 U3 L2

## Karte
Frage: Wofür ist das BAdI `/SAPAPO/LOC_CREATE`?
Antwort: Um beim Sichern eines Geschäftspartners automatisch eine Lokation anzulegen oder zu ändern; Bedingungen legt man im BAdI fest.
Quelle: SAP Learning S48600 U3 L2; U20 `BADI_SPOT` (Spot `/SAPAPO/ENH_LOC_CREATE`)

## Karte
Frage: Was ist eine **Einmal-Lokation** (One-Time Location)?
Antwort: Eine nicht dauerhaft gespeicherte Lokation, die das System aus Einmal-Adressdaten erzeugt, z. B. beim Anlegen eines Speditionsauftrags.
Quelle: SAP Learning S48600 U3 L2

## Karte
Frage: Wie findet TM zu einem Kundenauftrag die richtige Lokation eines Geschäftspartners mit mehreren Adressen?
Antwort: Über die Adressdaten; die Lokation hat dieselbe Adressnummer wie der Partner, und die Gültigkeit der Adresse wird beachtet.
Quelle: SAP Learning S48600 U3 L2

## Karte
Frage: Was bewirkt es, eine Umschlaglokation einer **Transportzone** zuzuordnen?
Antwort: Sie gilt dann als Umschlaglokation für alle Lokationen dieser Zone.
Quelle: SAP Learning S48600 U3 L3

## Karte
Frage: Was ist **Geokodierung**?
Antwort: Die Bestimmung von Längen- und Breitengrad aus der Adresse einer Lokation.
Quelle: SAP Learning S4TM2 U2 L2

## Karte
Frage: Wie genau geokodiert der SAP-Standard-Geokodierer?
Antwort: Nur auf Ebene Land/Region. Für volle Adressen braucht man externe Geokodierungs-Software.
Quelle: SAP Learning S4TM2 U2 L2; U20 Tabelle `GEOCD2CLS` (`SAP0`)

## Karte
Frage: Was zeigt das Feld **Präzision** einer Lokation, und welche Werte gibt es z. B.?
Antwort: Wie genau die Geokoordinate ist, z. B. `0300` Land, `0600` Postleitzahl, `1100` Hausnummer (interpoliert), `1200` Hausnummer (exakt).
Quelle: SAP Learning S4TM2 U2 L2; U20 Domäne `D_GEOPREC`

## Karte
Frage: In welcher Tabelle legt man je Land fest, welche Geokodierer in welcher Reihenfolge laufen?
Antwort: `GEOCODERS`
Quelle: U20 Mandant 510, Tabelle `GEOCODERS` (Felder Land, Reihenfolge, Geokodierer-ID)

## Karte
Frage: Mit welcher Transaktion pflegt man in U20 Lokationen für TM?
Antwort: `/SCMTMS/LOC3` "Lokationen definieren" (auch `/SAPAPO/LOC3` "Stammdaten: Lokationen")
Quelle: U20 Mandant 510, Tabelle `TSTCT`

## Karte
Frage: Warum sind gute Geokoordinaten für TM wichtig?
Antwort: Sie sind die Grundlage für die Ermittlung von Distanz und Dauer und für die Kartenanzeige.
Quelle: SAP Learning S4TM2 U2 L2
