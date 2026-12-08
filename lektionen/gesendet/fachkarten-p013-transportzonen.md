---
bereich: SAP TM > Prozess
lektion: P013 Transportzonen
nummer: P013
stufe: 1
quellen: SAP Learning S48600 U3 L3 "Creating Transportation Zones"; SAP Learning S4TM2 U2 L2 "Transportation Network"; U20 Mandant 510 (/SCMB/ZONE, /SCMB/ZONE_D, /SCMB/ZONE_P, /SCMB/ZONE_R, /SAPAPO/LOC, /SAPAPO/RELDHZON, Domäne /SCMB/DO_TYPE_ZONE, T005U, TSTCT)
datum: 2026-12-03
---

# Lernziel

Nach dieser Lektion kannst du erklären, wozu Transportzonen (Transportation Zones) dienen, die vier Zonenarten unterscheiden und sagen, was eine Zonenhierarchie bringt.

# Wozu Transportzonen?

Eine **Transportzone** fasst mehrere Lokationen zusammen. Der Nutzen:

- **Weniger Stammdaten.** Eigenschaften der Zone gelten für alle Lokationen darin. Statt Lanes je Lokation pflegt man Lanes je Zone (P014).
- **Einfacheres Netz.** Zonen sind typischerweise Start und Ziel von Transportation Lanes.

Eine Zone kann enthalten: einzelne Lokationen, Einmal-Lokationen und Unterzonen. Beispiel aus dem Kurs: Alle Lokationen, die vom selben Lager beliefert werden, bilden eine Zone.

# Keine Adresse, aber Koordinaten

Eine Zone ist kein physischer Ort und hat **keine Adresse**. Koordinaten kann sie trotzdem haben, auf zwei Wegen:

1. Das System **schätzt den Mittelpunkt** aus den Koordinaten aller Lokationen der Zone.
2. Man **gibt die Koordinaten von Hand** ein.

In U20 heißt die Transaktion dazu `/SAPAPO/LOCTZCALC` "Transportzonenkoordinaten berechnen".

# Die vier Zonenarten

Eine Zone wird durch **Name und Art** eindeutig bestimmt.

| Art | Wie Lokationen hineinkommen |
|---|---|
| **Direkte Zone** | Jede Lokation wird mit Namen eingetragen. |
| **Postleitzahlenzone** | Postleitzahlbereich je Land. |
| **Regionenzone** | Land und Region. Nur das Land eingetragen: alle Regionen des Landes gehören dazu. |
| **Mischzone** | beliebige Kombination der anderen Arten. |

:::important
Laut S4TM2 veröffentlichen viele US-Lkw-Frachtführer Tarife und Laufzeiten für **dreistellige Postleitzahlbereiche** (z. B. 170-173). Postleitzahlenzonen bilden genau das ab.
:::

## So sieht es in U20 aus

| Zone | Inhalt in U20 | Tabelle |
|---|---|---|
| `DE NORD` | Regionen DE 01, 02, 03, 04, 11, 12, 13, 15 (Schleswig-Holstein, Hamburg, Niedersachsen, Bremen, Berlin, Brandenburg, Mecklenburg-Vorpommern, Sachsen-Anhalt) **und** eine direkt zugeordnete Lokation | `/SCMB/ZONE_R`, `/SCMB/ZONE_D` |
| `ZIP_ZONE_1` | US-Postleitzahlbereiche, z. B. 94022-94024, 95101-95196 | `/SCMB/ZONE_P` |
| `DEUTSCHLAND` | Land DE ohne Region, also ganz Deutschland | `/SCMB/ZONE_R` |
| `FRANKREICH` | Land FR ohne Region | `/SCMB/ZONE_R` |

`DE NORD` mischt Regionen und eine direkt zugeordnete Lokation - eine Mischzone. Den Zonenkopf mit der Zonenart enthält `/SCMB/ZONE`; die Zonenarten stehen in der Domäne `/SCMB/DO_TYPE_ZONE` (`D` Direkte Zone, `P` Postleitzahlenzone, `R` Regionenzone, `M` Mischzone; außerdem `L` Streckenzone, die der Kurs nicht behandelt). In U20 haben alle angesehenen Zonen die Art `M`, auch `ZIP_ZONE_1`, `DEUTSCHLAND` und `FRANKREICH`. Jede Zone steht zusätzlich als Lokation mit Typ `1005` in `/SAPAPO/LOC`.

```diagram
DE NORD : Mischzone
> enthält
Regionen DE 01, 02, 03 ... | eine Lokation : direkt zugeordnet
> darin liegen
alle Lokationen mit Adresse in diesen Regionen
```

# Zonenhierarchie

Eine **Zonenhierarchie** ordnet Zonen einander zu. Alle Lokationen einer Unterzone gehören damit auch zur Oberzone, und Eigenschaften der Oberzone gehen auf die unteren Ebenen über.

Regeln:
- Eine Zone darf nicht sich selbst zugeordnet werden.
- Eine Zone darf keiner Zone zugeordnet werden, die sie selbst schon enthält.
- Eine Zone kann beliebig vielen Oberzonen zugeordnet sein; eine Lokation beliebig vielen Zonen.
- Eine Zone kann keiner Lokation zugeordnet werden.

Wer nutzt die Hierarchie?
- der **VSR-Optimierer** beim Optimierungslauf,
- die **Lane-Ermittlung** bei der Suche nach einer passenden Transportation Lane,
- die **Ermittlung von Umschlaglokationen** für eine Lokation.

In SAP Fiori findet man sie unter Master Data > **Define Zone Hierarchy**.

:::pitfall
In U20 Mandant 510 ist die Tabelle `/SAPAPO/RELDHZON` ("Kanten in Transportzonenhierarchien") leer - dort ist keine Zonenhierarchie gepflegt. Wer sie üben will, findet in U20 kein fertiges Beispiel.
:::

# Im System

In U20 (Mandant 510):

- `/SCMTMS/ZONE` "Transportzonen definieren": Zone `DE NORD` öffnen und Regionen und Lokationen ansehen.
- `/SAPAPO/LOCTZCALC` "Transportzonenkoordinaten berechnen" (nur ansehen).
- `SE16`: `/SCMB/ZONE` (Kopf), `/SCMB/ZONE_D` (direkte Lokationen), `/SCMB/ZONE_P` (Postleitzahlen), `/SCMB/ZONE_R` (Regionen).

# Quiz

:::quiz
Frage: Welche Zonenart nutzt man, wenn Frachtführer ihre Tarife nach Postleitzahlbereichen veröffentlichen?
- [ ] Direkte Zone
- [x] Postleitzahlenzone
- [ ] Regionenzone
:::

:::quiz
Frage: In einer Regionenzone ist nur das Land `DE` ohne Region eingetragen. Was gehört dazu?
- [ ] nichts, die Region fehlt
- [x] alle Regionen von Deutschland
- [ ] nur die Hauptstadt-Region
:::

:::quiz
Frage: Welche Zuordnung ist in einer Zonenhierarchie **nicht** erlaubt?
- [ ] Zone A in Oberzone B und Oberzone C
- [ ] Lokation X in Zone A und Zone B
- [x] Zone A einer Lokation zuordnen
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Wir beliefern 3.000 Kunden in ganz Deutschland vom Werk Hamburg. Müssen wir für jeden Kunden eine eigene Transportation Lane anlegen? Und wie bilden wir ab, dass ein Frachtführer nur den Norden fährt?"
:::

:::solution Musterantwort
1. **Nein, Zonen nutzen.** Kunden werden zu Transportzonen gruppiert. Lanes pflegt man vom Werk zur Zone; sie gelten dann für alle Lokationen der Zone. Das spart Stammdaten.
2. **Zonenart wählen:** Für "Norden" eine **Regionenzone** mit den nördlichen Bundesländern (in U20 z. B. `DE NORD`). Rechnet der Frachtführer nach PLZ-Gebieten, eine **Postleitzahlenzone**. Einzelne Sonderfälle direkt zuordnen - die Mischung ergibt eine **Mischzone**.
3. **Hierarchie:** Zonen wie `DE NORD`, `DE MITTE`, `DE SÜD` unter eine Zone Deutschland hängen. Die Lane-Ermittlung, der VSR-Optimierer und die Ermittlung der Umschlaglokationen werten die Hierarchie aus.
4. **Frachtführer:** Die Zuordnung des Frachtführers erfolgt an der Lane Werk - `DE NORD` (P014).
:::

# Quellen

- [SAP Learning S48600 U3 L3: Creating Transportation Zones](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/creating-transportation-zones_f395b510-0858-47dd-a6a4-011b2f8ccfbc), gesehen am 03.12.2026
- [SAP Learning S4TM2 U2 L2: Transportation Network](https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/transportation-network) (Transportation Zone, Zone Hierarchy), gesehen am 03.12.2026
- U20 Mandant 510, gesehen am 03.12.2026: Tabellen `/SCMB/ZONE`, `/SCMB/ZONE_D`, `/SCMB/ZONE_P`, `/SCMB/ZONE_R`, `/SAPAPO/LOC`, `/SAPAPO/RELDHZON`, `T005U`; Domäne `/SCMB/DO_TYPE_ZONE` (`DD07T`); Transaktionstexte (`TSTCT`).

## Karte
Frage: Was ist eine **Transportzone**?
Antwort: Ein Objekt, das mehrere Lokationen zusammenfasst; ihre Eigenschaften gelten für alle Lokationen darin.
Quelle: SAP Learning S48600 U3 L3

## Karte
Frage: Was ist der Hauptnutzen von Transportzonen?
Antwort: Weniger Stammdaten - vor allem, weil man Transportation Lanes je Zone statt je Lokation pflegt.
Quelle: SAP Learning S4TM2 U2 L2; S48600 U3 L3

## Karte
Frage: Was kann eine Transportzone enthalten?
Antwort: Einzelne Lokationen, Einmal-Lokationen und Unterzonen.
Quelle: SAP Learning S48600 U3 L3

## Karte
Frage: Hat eine Transportzone eine Adresse? Hat sie Koordinaten?
Antwort: Keine Adresse, weil sie kein physischer Ort ist. Koordinaten ja: vom System als Mittelpunkt ihrer Lokationen geschätzt oder von Hand eingegeben.
Quelle: SAP Learning S48600 U3 L3

## Karte
Frage: Welche 4 Arten von Transportzonen gibt es?
Antwort:
- Direkte Zone
- Postleitzahlenzone
- Regionenzone
- Mischzone
Quelle: SAP Learning S48600 U3 L3

## Karte
Frage: Was ist eine **Mischzone**?
Antwort: Eine Zone, die die anderen Zonenarten beliebig kombiniert (z. B. Regionen plus direkt zugeordnete Lokationen).
Quelle: SAP Learning S48600 U3 L3

## Karte
Frage: Was gilt in einer Regionenzone, wenn nur ein Land ohne Region eingetragen ist?
Antwort: Alle Regionen dieses Landes gehören zur Zone.
Quelle: SAP Learning S48600 U3 L3; U20 Zone `DEUTSCHLAND` (`/SCMB/ZONE_R`)

## Karte
Frage: Was bewirkt eine **Zonenhierarchie**?
Antwort: Alle Lokationen einer Unterzone gehören auch zur Oberzone, und Eigenschaften der Oberzone gehen auf die unteren Ebenen über.
Quelle: SAP Learning S48600 U3 L3; S4TM2 U2 L2

## Karte
Frage: Welche 2 Zuordnungen verbietet die Zonenhierarchie?
Antwort:
- eine Zone sich selbst zuordnen
- eine Zone einer Zone zuordnen, die sie schon enthält
Quelle: SAP Learning S48600 U3 L3

## Karte
Frage: Welche 3 Funktionen werten die Zonenhierarchie aus?
Antwort:
- VSR-Optimierer
- Lane-Ermittlung
- Ermittlung von Umschlaglokationen
Quelle: SAP Learning S48600 U3 L3

## Karte
Frage: In welchen Tabellen stehen Transportzonen und ihr Inhalt?
Antwort:
- `/SCMB/ZONE` Kopf mit Zonenart
- `/SCMB/ZONE_D` direkt zugeordnete Lokationen
- `/SCMB/ZONE_P` Postleitzahlbereiche
- `/SCMB/ZONE_R` Länder und Regionen
Quelle: U20 Mandant 510, Tabellen `/SCMB/ZONE*` (Inhalte angesehen)

## Karte
Frage: Welchen Lokationstyp hat eine Transportzone in `/SAPAPO/LOC`?
Antwort: `1005` Transportzone
Quelle: U20 Mandant 510, Tabelle `/SAPAPO/LOC`; Domäne `/SAPAPO/C_LOCTYPE`

## Karte
Frage: Mit welcher Transaktion definiert man in U20 Transportzonen für TM?
Antwort: `/SCMTMS/ZONE` "Transportzonen definieren"
Quelle: U20 Mandant 510, Tabelle `TSTCT`
