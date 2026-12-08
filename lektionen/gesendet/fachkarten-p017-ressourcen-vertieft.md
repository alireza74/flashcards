---
bereich: SAP TM > Prozess
lektion: P017 Ressourcen vertieft: Fahrzeug- und Equipmenttypen, Kombinationen
nummer: P017
stufe: 1
quellen: SAP Learning S4TM2 U2 L3 "Transportation Resources"; U20 Mandant 510 (/SCMB/C_RESCLS, /SCMB/C_RESCLST, /SCMB/RESTMSHD, /SCMB/EQUI_TYPE, /SCMB/EQUI_CODE, /SCMB/C_EQUI_MOT, DD03M)
---

# Lernziel

Nach dieser Lektion kannst du erklären, wie Fahrzeugressourcen über Transportmittel und Verkehrsart eingeordnet werden, was aktive und passive Ressourcen sind, wozu Transportmittel-Kombinationen, Multiressourcen und Ladeabteile dienen und wie Equipmentgruppen und Equipmentarten Container beschreiben.

In P016 hast du die vier Ressourcentypen kennengelernt. Jetzt geht es um die Merkmale, mit denen man eine Ressource genauer beschreibt.

# Fahrzeug, Transportmittel, Verkehrsart

- **Fahrzeuggruppe und Fahrzeugtypen** legen Merkmale wie die physischen Eigenschaften einer Fahrzeugart fest.
- Jedes Fahrzeug ist einem **Transportmittel** (Means of Transport, MTr) zugeordnet. Transportmittel sind Gruppen von Fahrzeugressourcen.
- Dem Transportmittel ist die **Verkehrsart** (Transportation Mode) zugeordnet. Sie sagt, wie transportiert wird, z. B. auf See.

```diagram
Fahrzeugressource : z. B. ein Lkw
> gehört zu
Transportmittel : Gruppe von Fahrzeugressourcen
> hat
Verkehrsart : z. B. Straße, See
```

# Aktiv und passiv

| Art | Bedeutung | Beispiel |
|---|---|---|
| **aktiv** | fährt selbst | Lkw mit Motor |
| **passiv** | fährt nicht selbst | leerer Anhänger ohne Zugmaschine |

# Fahrzeugressource anlegen

Vorher müssen **Transportmittel** und **Fabrikkalender** definiert sein. Empfohlen sind Ressourcenname, Kalender mit Zeitzone und eine Kapazität.

Pflicht für die Kapazität sind diese Felder zusammen:

- Fabrikkalender
- kontinuierliche Dimension
- Kapazität
- Mengeneinheit

# Kombinationen und Multiressourcen

Eine **Transportmittel-Kombination** (MTr-Kombination) ist eine Instanz eines Transportmittels oder eine Gruppe identischer Instanzen, die Transportleistung erbringen. Sie bildet Kapazität und Verfügbarkeit der Fahrzeuge ab.

- Typischer Fall: **Lkw mit Anhänger**.
- Man legt die Anzahl je Transportmittel fest, z. B. ein Lkw und zwei Anhänger.
- Man legt **maximale Kapazitäten** der Kombination fest, auch in mehreren Mengeneinheiten.
- Frei definierbare **Attribute** (Code und Text im Customizing) steuern Kompatibilitäten und Inkompatibilitäten.
- **Kuppel- und Entkuppeldauer** gibt man je passivem Transportmittel an.

Eine **Multiressource** modelliert eine externe Flotte in einem Schritt.

# Ladeabteile (Compartments)

Ladeabteile teilen ein Fahrzeug oder einen Anhänger in kleinere Einheiten, jeweils mit eigener Kapazitätsgrenze.

- Es gibt **flexible** und **feste** Abteile.
- **Inkompatibilitäten** können bestimmte Frachteinheiten von bestimmten Abteilen fernhalten, z. B. wegen der Temperatur.
- Gefahrgut lässt sich bestimmten Bereichen des Lkw zuordnen.
- Nutzen laut Kurs: bessere Planung für Öl und Gas, Chemie, Handel und Konsumgüter.

# Equipmentgruppe und Equipmentart

Für Transporteinheitressourcen (z. B. Container) legen **Equipmentgruppe** und **Equipmentart** die Merkmale fest, etwa physische Eigenschaften. Damit kann man:

- die Art als **Vorlage** nutzen: ihre Attribute werden in eine neue Ressource kopiert,
- eine bestimmte Art im **Speditionsauftrag** oder **Buchungsauftrag** anfordern.

Eine Transporteinheitressource stellt einen einzelnen Container dar und kann mit Bezug auf eine Equipmentgruppe angelegt werden. Ihre Parameter: Kapazität, Mindestanzahl Plomben, physische Eigenschaften, Ausfallzeiten, Gruppierungsattribute, alternative Namen.

:::important
Wie bei Fahrzeugen gilt: Bis zu acht Dimensionen beschreiben die Kapazität, Masse und Volumen sind vorbelegt. Die Planung berücksichtigt die Kapazität nur, wenn Dimensionen und Mengeneinheiten zu denen in der Frachteinheiten-Bildungsregel passen.
:::

# So sieht es in U20 aus

**Ressourcenklasse.** Tabelle `/SCMB/C_RESCLS` ordnet jeder Ressourcenklasse einen Ressourcentyp zu (Texte in `/SCMB/C_RESCLST`):

| Ressourcentyp | Ressourcenklassen in Mandant 510 |
|---|---|
| `09` Fahrzeug | `01` LKW, `02` Anhänger, `03` Lokomotive, `04` Waggon, `05` Schiff, `06` Flugzeug, `80` Planen-Lkw mit Anh.-Kupplung, `81` Container-Lkw, `90` Planen-Anhänger, `91` Container-Chassi, `71` Wechselbrücke |
| `12` Transporteinheit | `10` Container, `11` Luftfrachtcontainer (ULD), `12` Box, `70` Wechselbrücke |
| `13` Handling | `20` Tore, `21` Transportwagen, `22` Gabelstapler |
| `99` Fahrer | `30` Fahrer |

**Equipmentgruppe** steht in `/SCMB/EQUI_TYPE`, mit je einer Ressourcenklasse für Transporteinheit, Handling und Fahrzeug. Beispiele: `ANH` (Fahrzeugklasse `02`), `LKW` (Fahrzeugklasse `01`), `LEI` (Handlingklasse `21`), `C01` (Klasse `10`), `CN`, `ULD`.

**Equipmentart** steht in `/SCMB/EQUI_CODE`, Schlüssel Gruppe plus Art. Beispiel `CN` / `20G0`:

| Merkmal | Wert |
|---|---|
| Ladegewicht | 29.930 kg |
| Ladevolumen | 32 m³ |
| Innenmaß | 5.867 x 2.330 x 2.330 mm |
| Eigengewicht | 2.570 kg |
| TEU | 1 |

`CN` / `22R1` ist temperiert (-35 bis 30 Grad C). Die Art `ANH` / `ANHÄNGER` verweist auf das Transportmittel `Z030`. Tabelle `/SCMB/C_EQUI_MOT` "Equipmentgruppen pro Verkehrszweig" ordnet die Gruppen `C01`, `CN` und `ULD` Verkehrszweigtypen zu.

**In der Ressource** (`/SCMB/RESTMSHD`) stehen die Felder `EQUITYPE` "Equipmentgruppe", `EQUISZTP` "Equipmentart", `EXT_TTYPE_FLG` "Multi-Ressource", `EXT_TTYPE_NUM` "Anzahl der Einzelressourcen", `CMPROFILE` "Ladeabteilprofil" und `DFLT_TRAILER` "Standard-Anhängerressource". Beispiele: `BI-AP 01` ist eine Fahrzeugressource der Klasse `02` Anhänger; `TRUCK00` ist eine Transporteinheitressource der Klasse `10` mit gesetztem Kennzeichen Multi-Ressource.

:::pitfall
"Equipmentgruppe" heißt technisch `EQUI_TYPE`, "Equipmentart" heißt `EQUI_CODE` bzw. im Ressourcenfeld `EQUISZTP`. Nicht vom Feldnamen auf die Bedeutung schließen.
:::

# Im System

In U20 (Mandant 510), nur ansehen:

- `SE16`: `/SCMB/C_RESCLS` und `/SCMB/C_RESCLST` (Ressourcenklassen).
- `SE16`: `/SCMB/EQUI_TYPE` und `/SCMB/EQUI_CODE`, Gruppe `CN` (Container).
- `SE16`: `/SCMB/RESTMSHD`, Felder `NAME`, `RES_CLASS`, `EXT_TTYPE_FLG`, `EQUITYPE`, `EQUISZTP`.

# Quiz

:::quiz
Frage: Was ist eine **passive** Fahrzeugressource?
- [ ] ein Lkw ohne Fahrer
- [x] eine Ressource, die nicht selbst fährt, z. B. ein Anhänger ohne Zugmaschine
- [ ] eine gesperrte Ressource
:::

:::quiz
Frage: Womit modelliert man eine **externe Flotte** in einem Schritt?
- [ ] mit einer MTr-Kombination
- [x] mit einer Multiressource
- [ ] mit einem Ladeabteil
:::

:::quiz
Frage: Wo gibt man bei einer MTr-Kombination die **Kuppel- und Entkuppeldauer** an?
- [ ] je aktivem Transportmittel
- [x] je passivem Transportmittel
- [ ] in der Frachteinheiten-Bildungsregel
:::

:::quiz
Frage: In welcher U20-Tabelle stehen die **Equipmentarten** mit Maßen und Gewichten?
- [ ] `/SCMB/EQUI_TYPE`
- [x] `/SCMB/EQUI_CODE`
- [ ] `/SCMB/C_RESCLS`
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Wir fahren mit eigenen Zugmaschinen und je zwei Anhängern. Ein Teil der Ware ist gekühlt und darf nicht neben Gefahrgut stehen. Außerdem buchen Kunden bei uns bestimmte Containerarten. Wie bilden wir das in TM ab?"
:::

:::solution Musterantwort
1. **Fahrzeuge:** Zugmaschine als **aktive**, Anhänger als **passive** Fahrzeugressource, jeweils einem Transportmittel zugeordnet. Vorher Transportmittel und Fabrikkalender anlegen; Kapazität mit Dimension und Mengeneinheit pflegen, passend zur Frachteinheiten-Bildungsregel.
2. **Zug mit Anhängern:** eine **MTr-Kombination** mit einem Lkw und zwei Anhängern, maximaler Kapazität und Kuppel-/Entkuppeldauer je Anhänger.
3. **Kühlware und Gefahrgut:** **Ladeabteile** mit eigenen Kapazitätsgrenzen; **Inkompatibilitäten** halten Frachteinheiten von bestimmten Abteilen fern, Gefahrgut kommt in festgelegte Bereiche.
4. **Containerarten:** **Equipmentgruppe** und **Equipmentart** pflegen; der Kunde fordert die Art im Speditions- oder Buchungsauftrag an. Einzelne Container als Transporteinheitressource mit Bezug auf die Equipmentgruppe.
:::

# Quellen

- [SAP Learning S4TM2 U2 L3: Transportation Resources](https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/transportation-resources), gesehen am 03.12.2026
- U20 Mandant 510, gesehen am 03.12.2026: Tabellen `/SCMB/C_RESCLS`, `/SCMB/C_RESCLST`, `/SCMB/RESTMSHD`, `/SCMB/EQUI_TYPE`, `/SCMB/EQUI_CODE`, `/SCMB/C_EQUI_MOT`; Feldtexte `DD03M`; Domänen `DD01L`.

## Karte
Frage: Wie hängen Fahrzeugressource, **Transportmittel** und **Verkehrsart** zusammen?
Antwort: Jedes Fahrzeug ist einem Transportmittel zugeordnet (Transportmittel = Gruppe von Fahrzeugressourcen). Dem Transportmittel ist die Verkehrsart zugeordnet, z. B. See.
Quelle: SAP Learning S4TM2 U2 L3

## Karte
Frage: Was unterscheidet **aktive** und **passive** Fahrzeugressourcen?
Antwort:
- aktiv: fährt selbst (Lkw mit Motor)
- passiv: fährt nicht selbst (leerer Anhänger ohne Zugmaschine)
Quelle: SAP Learning S4TM2 U2 L3

## Karte
Frage: Was muss vor dem Anlegen einer Fahrzeugressource definiert sein?
Antwort: Transportmittel und Fabrikkalender.
Quelle: SAP Learning S4TM2 U2 L3

## Karte
Frage: Welche 4 Felder sind zusammen Pflicht für die Kapazität einer Fahrzeugressource?
Antwort:
- Fabrikkalender
- kontinuierliche Dimension
- Kapazität
- Mengeneinheit
Quelle: SAP Learning S4TM2 U2 L3

## Karte
Frage: Was ist eine **Transportmittel-Kombination** (MTr-Kombination)?
Antwort: Eine Instanz eines Transportmittels oder eine Gruppe identischer Instanzen, die Transportleistung erbringen; bildet Kapazität und Verfügbarkeit von Fahrzeugen ab, z. B. Lkw mit Anhänger.
Quelle: SAP Learning S4TM2 U2 L3

## Karte
Frage: Was legt man in einer MTr-Kombination fest?
Antwort:
- Anzahl je Transportmittel (z. B. 1 Lkw, 2 Anhänger)
- maximale Kapazitäten, auch in mehreren Mengeneinheiten
- frei definierbare Attribute für (In-)Kompatibilitäten
- Kuppel-/Entkuppeldauer je passivem Transportmittel
Quelle: SAP Learning S4TM2 U2 L3

## Karte
Frage: Wofür nutzt man eine **Multiressource**?
Antwort: Um eine externe Flotte in einem Schritt zu modellieren.
Quelle: SAP Learning S4TM2 U2 L3

## Karte
Frage: Was sind **Ladeabteile** (Compartments), und welchen Nutzen haben sie?
Antwort: Teilung von Fahrzeug oder Anhänger in kleinere Einheiten mit eigener Kapazitätsgrenze; flexibel oder fest; über Inkompatibilitäten Frachteinheiten fernhalten (z. B. Temperatur); Gefahrgut bestimmten Bereichen zuordnen.
Quelle: SAP Learning S4TM2 U2 L3

## Karte
Frage: Wozu dienen **Equipmentgruppe** und **Equipmentart** bei Transporteinheitressourcen?
Antwort: Sie legen Merkmale wie physische Eigenschaften fest; die Art dient als Vorlage (Attribute werden kopiert) und kann im Speditions- oder Buchungsauftrag angefordert werden.
Quelle: SAP Learning S4TM2 U2 L3

## Karte
Frage: Welche Parameter hat eine Transporteinheitressource laut Kurs?
Antwort: Kapazität, Mindestanzahl Plomben, physische Eigenschaften, Ausfallzeiten, Gruppierungsattribute, alternative Namen.
Quelle: SAP Learning S4TM2 U2 L3

## Karte
Frage: Welche Tabelle ordnet in U20 jeder **Ressourcenklasse** einen Ressourcentyp zu?
Antwort: `/SCMB/C_RESCLS` (Texte in `/SCMB/C_RESCLST`), z. B. `02` Anhänger zu Typ `09`, `10` Container zu Typ `12`.
Quelle: U20 Mandant 510, `/SCMB/C_RESCLS`, `/SCMB/C_RESCLST`

## Karte
Frage: In welchen U20-Tabellen stehen **Equipmentgruppen** und **Equipmentarten**?
Antwort:
- Equipmentgruppe: `/SCMB/EQUI_TYPE`
- Equipmentart: `/SCMB/EQUI_CODE` (Schlüssel Gruppe plus Art, mit Maßen und Gewichten)
Quelle: U20 Mandant 510, `DD01L`, `DD03M`

## Karte
Frage: Welche Felder in `/SCMB/RESTMSHD` kennzeichnen eine Multiressource?
Antwort: `EXT_TTYPE_FLG` "Multi-Ressource" und `EXT_TTYPE_NUM` "Anzahl der Einzelressourcen".
Quelle: U20 Mandant 510, `DD03M`
