---
bereich: SAP TM > Prozess
lektion: P016 Ressourcen und Kapazitäten
nummer: P016
stufe: 1
quellen: SAP Learning S48600 U4 L1 "Defining Transportation Capacities"; SAP Learning S4TM2 U2 L3 "Transportation Resources"; U20 Mandant 510 (Tabelle /SCMB/RESTMSHD, Domäne /SCMB/TMSRESTYPE, Tabellen /SCMB/C_RESCLS, /SCMB/C_RESCLST, Transaktionen /SCMTMS/RES01, /SCMTMS/WD81W)
---

# Lernziel

Nach dieser Lektion kannst du die vier Ressourcentypen in TM nennen, ihren Zweck erklären und sagen, wie Kapazität an einer Ressource beschrieben wird.

# Wozu Ressourcen?

**Ressourcen** (Resources) liefern die Kapazität, mit der Frachteinheiten transportiert, beladen und entladen werden. Die Planung berücksichtigt dabei Arbeitszeiten und freie Kapazitäten der Ressourcen, wenn sie Termine plant.

# Die vier Ressourcentypen

| Ressourcentyp | Wofür | Beispiele aus dem Kurs |
|---|---|---|
| Fahrzeugressource (Vehicle Resource) | bewegt Güter zwischen Lokationen | Lkw, Waggon, Flugzeug, Schiff |
| Handlingressource (Handling Resource) | Kapazität zum Be- und Entladen an einer Lokation | Tor, Laderampe, Gabelstapler |
| Kalenderressource (Calendar Resource) | Betriebszeiten einer Lokation | Schichten für Wareneingang und Warenausgang |
| Transporteinheitressource (Transportation Unit Resource) | bildet einen Container ab | Container |

```diagram
Kalenderressource : wann darf an der Lokation geladen werden?
> Ware wird geladen mit
Handlingressource : Tor, Rampe, Stapler
> auf
Fahrzeugressource | Transporteinheitressource : Lkw oder Container
> fährt durch
Transportnetz : von Lokation zu Lokation
```

# Fahrzeugressource und Kapazität

- Eine Fahrzeugressource steht für **eine Ladeeinheit**, zum Beispiel einen Auflieger, einen Container oder einen Waggon, mit fester Kapazität.
- Die Kapazität beschreibt man in **Dimensionen** mit Mengeneinheit, zum Beispiel Masse, Volumen oder Stückzahl (etwa Paletten).
- Bis zu **acht Dimensionen** sind möglich.

:::pitfall
Die Planung nutzt die Kapazität eines Fahrzeugs nur, wenn Dimension und Mengeneinheit zu denen in der **Frachteinheitsbildungsregel** passen. Ist die Kapazität in kg gepflegt, die Regel arbeitet aber mit anderen Einheiten, greift die Kapazität nicht.
:::

# Handlingressource

Eine Handlingressource ist eine Einrichtung an einer Lokation, mit der Güter auf Fahrzeuge geladen oder von ihnen entladen werden. Laut Kurs pflegt man dort unter anderem:

- Ressourcenvorlage (Template) zum Kopieren
- Kapazitätsprofil, zum Beispiel je Schicht unterschiedlich viele Tore
- Verfügbarkeit und Ausfallzeiten (Downtimes)
- Qualifikationen und Zusatzequipment
- Gruppierungsattribute

:::important
Die Kapazität einer Handlingressource ist geteilt: Die **verfügbare** Kapazität steht im Ressourcenstamm. Wie viel Kapazität ein Lade- oder Entladevorgang **verbraucht**, steht im Lokationsstamm, bei der Zuordnung der transportmittelspezifischen Handlingressource.
:::

# Kalenderressource

Eine Kalenderressource legt die **Betriebszeiten** einer Lokation fest. Nur in diesen Zeiten kann be- oder entladen werden. Man ordnet sie einer oder mehreren Lokationen zu, und zwar als:

- Betriebszeiten Eingang
- Betriebszeiten Ausgang
- transportmittelspezifische Betriebszeiten Eingang
- transportmittelspezifische Betriebszeiten Ausgang

Die Verfügbarkeit von Handling- und Kalenderressourcen wird über **Kapazitätsvarianten** und **Schichtfolgen** gesteuert.

# Beispiel aus U20

Ressourcen stehen in U20 in Tabelle `/SCMB/RESTMSHD`. Feld `RESTYPE` (Ressourcentyp) hat laut Domäne `/SCMB/TMSRESTYPE` diese Werte:

| Wert | Text in U20 |
|---|---|
| `09` | Fahrzeugressource |
| `12` | Transporteinheitressource |
| `13` | Handlingressource |
| `99` | Fahrer |

Zwei echte Ressourcen aus Mandant 510:

| Name | Ressourcentyp | Ressourcenklasse | Nutzlast |
|---|---|---|---|
| `H-SPR-01` | `09` Fahrzeugressource | `01` LKW | 3.100 kg |
| `CONTAINER S1` | `12` Transporteinheitressource | `70` Wechselbrücke | 13.000 kg |

Die **Ressourcenklasse** (Feld `RES_CLASS`) hängt am Ressourcentyp (Tabelle `/SCMB/C_RESCLS`, Texte in `/SCMB/C_RESCLST`). Mehr dazu in P017.

:::pitfall
In U20 gibt es im Feld Ressourcentyp **keinen Wert für Kalenderressourcen**, und in `/SCMB/RESTMSHD` fand sich **keine** Handlingressource (`13`). Die Kurse nennen vier Typen; wo Kalenderressourcen in U20 gespeichert sind, wurde hier nicht ermittelt.
:::

# Im System

In U20 (Mandant 510):

- `/SCMTMS/RES01` "TM-Ressourcenpflege": eine Ressource wie `H-SPR-01` anzeigen.
- `/SCMTMS/WD81W` "Ressourcen": der Arbeitsvorrat für Ressourcen.
- `/SCMTMS/RESCP` "Ressourcen kopieren" und `/SCMB/TMSRESCPT` "Ressource aus Vorlage kopieren".
- `SE16`: Tabelle `/SCMB/RESTMSHD`, Felder `RESTYPE`, `RES_CLASS`, `PAYLOAD_WEIGHT`.

# Quiz

:::quiz
Frage: Welcher Ressourcentyp legt die **Betriebszeiten** einer Lokation fest?
- [ ] Handlingressource
- [x] Kalenderressource
- [ ] Fahrzeugressource
:::

:::quiz
Frage: Wann nutzt die Planung die Kapazität einer Fahrzeugressource?
- [ ] immer, sobald eine Kapazität gepflegt ist
- [x] nur, wenn Dimension und Mengeneinheit zur Frachteinheitsbildungsregel passen
- [ ] nur bei Fahrzeugen mit acht Dimensionen
:::

:::quiz
Frage: Welchen Ressourcentyp hat in U20 der Wert `12` im Feld `RESTYPE`?
- [ ] Fahrzeugressource
- [ ] Handlingressource
- [x] Transporteinheitressource
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Wir haben 20 Lkw, ein Lager mit vier Toren, die nur von 6 bis 22 Uhr laden, und eigene Wechselbrücken. Welche Stammdaten brauchen wir dafür in TM?"
:::

:::solution Musterantwort
1. **Lkw:** je Lkw eine **Fahrzeugressource** mit Kapazität (z. B. Gewicht, Volumen, Paletten). Wichtig: Dimensionen und Mengeneinheiten so pflegen, wie die Frachteinheitsbildungsregel rechnet, sonst nutzt die Planung die Kapazität nicht.
2. **Wechselbrücken:** als **Transporteinheitressourcen**; in U20 gibt es dafür die Ressourcenklasse `70` Wechselbrücke.
3. **Tore:** eine **Handlingressource** am Lager. Verfügbare Kapazität im Ressourcenstamm, verbrauchte Kapazität je Lade-/Entladevorgang im Lokationsstamm.
4. **Ladezeiten 6 bis 22 Uhr:** eine **Kalenderressource** mit Schichten, der Lokation als Betriebszeiten für Eingang und/oder Ausgang zugeordnet.
:::

# Quellen

- [SAP Learning S48600 U4 L1: Defining Transportation Capacities](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/defining-transportation-capacities_a23e8193-5976-4d5d-98ef-0cfc2671b58b) - gesehen am 03.12.2026
- [SAP Learning S4TM2 U2 L3: Transportation Resources](https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/transportation-resources) - gesehen am 03.12.2026
- U20 Mandant 510, gesehen am 03.12.2026: Tabelle `/SCMB/RESTMSHD` (Ressourcen `H-SPR-01`, `CONTAINER S1`), Domäne `/SCMB/TMSRESTYPE`, Tabellen `/SCMB/C_RESCLS` und `/SCMB/C_RESCLST`, Transaktionstexte `/SCMTMS/RES01`, `/SCMTMS/WD81W`, `/SCMTMS/RESCP`, `/SCMB/TMSRESCPT` (`TSTCT`).

## Karte
Frage: Welche 4 Ressourcentypen nennen die TM-Kurse?
Antwort:
- Fahrzeugressource (Vehicle Resource)
- Handlingressource (Handling Resource)
- Kalenderressource (Calendar Resource)
- Transporteinheitressource (Transportation Unit Resource)
Quelle: SAP Learning S48600 U4 L1; S4TM2 U2 L3

## Karte
Frage: Wofür braucht die Planung in TM Ressourcen?
Antwort: Sie liefern die Kapazität für Transport, Beladen und Entladen der Frachteinheiten; die Terminplanung berücksichtigt ihre Arbeitszeiten und freien Kapazitäten.
Quelle: SAP Learning S48600 U4 L1

## Karte
Frage: Was stellt eine **Fahrzeugressource** dar?
Antwort: Eine bewegliche Ressource, die Güter zwischen Lokationen transportiert; sie steht für eine Ladeeinheit (z. B. Auflieger, Container, Waggon) mit fester Kapazität.
Quelle: SAP Learning S48600 U4 L1

## Karte
Frage: In wie vielen Dimensionen kann man die Kapazität einer Fahrzeugressource beschreiben, und welche Beispiele gibt es?
Antwort: Bis zu acht Dimensionen mit Mengeneinheit, z. B. Masse, Volumen, Stückzahl (Paletten).
Quelle: SAP Learning S4TM2 U2 L3; S48600 U4 L1

## Karte
Frage: Warum kann die Planung eine gepflegte Fahrzeugkapazität ignorieren?
Antwort: Sie nutzt die Kapazität nur, wenn Dimension und Mengeneinheit zu denen in der Frachteinheitsbildungsregel passen.
Quelle: SAP Learning S4TM2 U2 L3

## Karte
Frage: Was ist eine **Handlingressource**? Nenne Beispiele.
Antwort: Eine Einrichtung an einer Lokation, mit der Güter auf Fahrzeuge geladen oder entladen werden, z. B. Tor, Laderampe, Gabelstapler.
Quelle: SAP Learning S48600 U4 L1; S4TM2 U2 L3

## Karte
Frage: Wo steht bei einer Handlingressource die **verfügbare** und wo die **verbrauchte** Kapazität?
Antwort:
- verfügbar: im Ressourcenstamm
- verbraucht je Lade-/Entladevorgang: im Lokationsstamm (Zuordnung der transportmittelspezifischen Handlingressource)
Quelle: SAP Learning S4TM2 U2 L3

## Karte
Frage: Was legt eine **Kalenderressource** fest?
Antwort: Die Betriebszeiten einer Lokation; nur in diesen Zeiten kann be- oder entladen werden.
Quelle: SAP Learning S48600 U4 L1; S4TM2 U2 L3

## Karte
Frage: Als welche 4 Arten von Betriebszeiten kann man eine Kalenderressource einer Lokation zuordnen?
Antwort:
- Eingang
- Ausgang
- transportmittelspezifisch Eingang
- transportmittelspezifisch Ausgang
Quelle: SAP Learning S4TM2 U2 L3

## Karte
Frage: Womit wird die Verfügbarkeit von Handling- und Kalenderressourcen gesteuert?
Antwort: Über Kapazitätsvarianten und Schichtfolgen.
Quelle: SAP Learning S4TM2 U2 L3

## Karte
Frage: Was bildet eine **Transporteinheitressource** in TM ab?
Antwort: Eine bestimmte Transporteinheit wie einen Container, mit Kapazität und Verfügbarkeit.
Quelle: SAP Learning S48600 U4 L1; S4TM2 U2 L3

## Karte
Frage: In welcher Tabelle stehen in U20 die TM-Ressourcen, und welches Feld enthält den Ressourcentyp?
Antwort: Tabelle `/SCMB/RESTMSHD`, Feld `RESTYPE`.
Quelle: U20 Mandant 510, Tabelle `/SCMB/RESTMSHD`

## Karte
Frage: Welche Werte hat der Ressourcentyp (Domäne `/SCMB/TMSRESTYPE`) in U20?
Antwort:
- `09` Fahrzeugressource
- `12` Transporteinheitressource
- `13` Handlingressource
- `99` Fahrer
Quelle: U20 Mandant 510, Domäne `/SCMB/TMSRESTYPE`

## Karte
Frage: Mit welcher Transaktion pflegt man in U20 TM-Ressourcen?
Antwort: `/SCMTMS/RES01` "TM-Ressourcenpflege"
Erklärung: Arbeitsvorrat Ressourcen: `/SCMTMS/WD81W`.
Quelle: U20 Mandant 510, Tabelle `TSTCT`

## Karte
Frage: Wofür ist die Transaktion `/SCMB/TMSRESCPT`?
Antwort: Ressource aus Vorlage kopieren.
Quelle: U20 Mandant 510, Tabelle `TSTCT`
