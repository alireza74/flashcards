---
bereich: SAP TM > Prozess
lektion: P014 Transportation Lanes
nummer: P014
stufe: 1
quellen: SAP Learning S48600 U3 L4 "Creating Transportation Lanes"; SAP Learning S4TM2 U2 L2 "Transportation Network"; U20 Mandant 510 (/SAPAPO/TRM, /SAPAPO/TRMCARR, /SAPAPO/TRTYPET, /SAPAPO/LOC, DD03M, TSTCT)
---

# Lernziel

Nach dieser Lektion kannst du erklären, was eine Transportation Lane ist, was sie steuert, wie man sie anlegt und wie sie sich von einer Trade Lane unterscheidet.

In P012 und P013 hast du Lokationen und Transportzonen kennengelernt. Die Lane verbindet sie.

# Was ist eine Transportation Lane?

Eine **Transportation Lane** (deutsch im System: **Transportbeziehung**) beschreibt die Beziehung zwischen

- zwei Lokationen,
- zwei Transportzonen oder
- einer Lokation und einer Transportzone.

Sie sagt: Diese Orte sind mit einem bestimmten **Transportmittel** (Means of Transport, MTr) **direkt erreichbar**. Frachtführer kann man bei Bedarf zuordnen.

Die Lane steuert drei Dinge:

1. welche Lokation Ware an welche andere Lokation weiterleiten kann,
2. welches Transportmittel dafür genutzt werden kann,
3. welcher Frachtführer ein Fahrzeug für dieses Transportmittel stellen kann.

:::important
Eine Lane zeigt **nur in eine Richtung**. Für die Gegenrichtung legt man eine zweite Lane an.
:::

# Lanes auf Zonenebene

Lanes pflegt man typischerweise **auf Zonenebene**. Stehen Zonen als Start, Ziel oder beides in der Lane, sinkt die Zahl der Lanes erheblich.

Eine Lane ist bestimmt durch:

- Start und Ziel
- Richtung
- verfügbare Transportmittel
- optional Frachtführer je Transportmittel

```diagram
Start : Lokation oder Zone
> Transportmittel : Dauer, Distanz, Kosten
Ziel : Lokation oder Zone
> optional
Frachtführer am Transportmittel : Priorität, Kosten, Geschäftsanteil
```

# Lanes anlegen

| Art | Was man angibt |
|---|---|
| Transportation Lane | Start- und Ziellokation oder -zone |
| Intra-Zone-Lane | eine Transportzone |
| Lokations-Lane | eine bestimmte Lokation |
| Massenpflege (Anlegen) | mehrere Lanes durch Kopieren einer vorhandenen Lane |

**Transportmittel zuordnen:** Für das Transportmittel pflegt man Attribute für die Transporte zwischen Start und Ziel, z. B. Dauer, Distanz und Kosten.

**Frachtführer zuordnen:** Frachtführer hängt man an das **Transportmittel** der Lane. Für diese Kombination pflegt man z. B. Transportkosten, Priorität, Geschäftsanteil (Share of Business) oder Kapazität für Transportallokationen.

:::pitfall
Eine Lane braucht **mindestens ein Transportmittel**. Und: Die automatische Frachtführerauswahl funktioniert nur, wenn Frachtführer den Transportmitteln der Lane zugeordnet sind.
:::

# Distanz und Dauer

Die Lane speichert **Distanz und Dauer je Transportmittel** (Distance and Duration Determination, DDD). Zwei Wege:

- **Kürzeste Distanz** (Standard): Luftlinie zwischen den Lokationen unter Berücksichtigung der Erdkrümmung, dazu ein transportmittelspezifischer Abweichungsfaktor.
- **Genaue Distanz:** über ein externes Geoinformationssystem (GIS), je Transportmittel. SAP-Hinweise dazu: 1685381 (GIS-Integration) und 2711181.

Ohne GIS ergibt sich die Dauer aus der Distanz der Lane und der **Durchschnittsgeschwindigkeit** des Transportmittels. Der **Distanzfaktor** schätzt aus der Luftlinie die tatsächlich gefahrene Strecke.

Darum brauchen die Lokationen gute Geokoordinaten (P012).

# Trade Lane - nicht verwechseln

Eine **Trade Lane** ist etwas anderes: eine abstrakte **Klassifikation** von Transporten, keine Verbindung zwischen Knoten des Netzes.

- Sie hat Verkehrsart und/oder Transportmittel und eine Richtung aus Orientierung, Start und Ziel.
- Orientierungen: Inbound, Outbound, From, To, Within, Along.
- Beispiele: alle Transporte von Hamburg nach New York; alle Transporte innerhalb Deutschlands; alle, die Bayern verlassen.
- Trade Lanes können Hierarchien bilden und sich überlappen.
- Heute sind sie eigene Stammdaten mit Arbeitsvorrat und Verwendungsnachweis.

:::exam
Trade Lanes **ersetzen keine** Transportation Lanes. Es gibt **keine direkte Verbindung** zwischen Trade Lane und Transportation Lane.
:::

# So sieht es in U20 aus

Transaktion `/SCMTMS/TL5` "Transportbeziehungen definieren". Die Daten stehen in:

| Tabelle | Inhalt (Text in U20) | wichtige Felder |
|---|---|---|
| `/SAPAPO/TRM` | Transportmittel für Transportbeziehungen | `LOCFR`, `LOCTO`, `TTYPE`, `DIST`, `DURAT`, `USAGE_CARRSEL` (Relevant für TDL-Auswahl) |
| `/SAPAPO/TRMCARR` | Transportdienstleister an Transportbeziehungen | `PARTNER`, `TTYPE`, `CARRPRIO` (Priorität TDL), `BUSNSSHARE` (Geschäftsanteil), `CARRCOST` |

Je Lane und Transportmittel gibt es eine Zeile in `/SAPAPO/TRM`. Beispiele aus Mandant 510:

| Von | Nach | Transportmittel |
|---|---|---|
| `SP_A001` (Versandstelle) | `ZIP_ZONE_1` (Zone) | `0001` Lastwagen, Frachtführer `0017386001` |
| `SP_A001` | `DE NORD` (Zone) | `Z020` Container Anhänger und `Z002` Motorwagen WB |

`LOCFR` und `LOCTO` enthalten nicht den Lokationsnamen, sondern die interne Lokations-ID (`LOCID` in `/SAPAPO/LOC`).

# Im System

In U20 (Mandant 510), nur ansehen:

- `/SCMTMS/TL5`: die Lane von `SP_A001` zur Zone `DE NORD` öffnen, Transportmittel und Frachtführer ansehen.
- `SE16`: `/SAPAPO/TRM` und `/SAPAPO/TRMCARR`.
- `/SAPAPO/TR_CD_TLANE` "Änderungsbelege Transportbeziehung".

# Quiz

:::quiz
Frage: Eine Lane führt von Werk A zur Zone Nord. Gilt sie auch für Transporte von Zone Nord nach Werk A?
- [ ] ja, Lanes gelten in beide Richtungen
- [x] nein, dafür braucht es eine zweite Lane
- [ ] nur, wenn ein Frachtführer zugeordnet ist
:::

:::quiz
Frage: Was braucht eine Transportation Lane mindestens?
- [ ] einen Frachtführer
- [x] ein Transportmittel
- [ ] eine Trade Lane
:::

:::quiz
Frage: Woran hängt man Frachtführer in einer Lane?
- [ ] an der Startlokation
- [x] am Transportmittel der Lane
- [ ] an der Trade Lane
:::

:::quiz
Frage: Wie ermittelt TM ohne GIS die Distanz einer Lane?
- [x] Luftlinie mit Erdkrümmung und transportmittelspezifischem Faktor
- [ ] aus der Trade Lane
- [ ] gar nicht, ohne GIS bleibt sie leer
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Wir liefern vom Werk Hamburg mit Planen-Lkw und Wechselbrücken nach ganz Norddeutschland. Zwei Spediteure fahren für uns, einer bevorzugt. Leergut kommt zurück ins Werk. Wie bilden wir das in TM ab - und reicht dafür eine Trade Lane 'Within Germany'?"
:::

:::solution Musterantwort
1. **Zone statt Einzelkunden:** eine Transportzone Norddeutschland (P013), Lane vom Werk zur Zone. Das spart viele Lanes.
2. **Transportmittel:** beide Transportmittel (Planen-Lkw, Wechselbrücken-Fahrzeug) an der Lane zuordnen; je Transportmittel Distanz, Dauer und Kosten.
3. **Frachtführer:** beide Spediteure an die Transportmittel der Lane hängen, mit Priorität und gegebenenfalls Geschäftsanteil. Ohne diese Zuordnung keine automatische Frachtführerauswahl.
4. **Rücktransport Leergut:** eine zweite Lane von der Zone zum Werk, denn Lanes zeigen nur in eine Richtung.
5. **Trade Lane:** reicht nicht. Sie klassifiziert Transporte nur (z. B. "Within Germany") und hat keine direkte Verbindung zur Transportation Lane. Für die Planung braucht man die Transportation Lanes.
:::

# Quellen

- [SAP Learning S48600 U3 L4: Creating Transportation Lanes](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/creating-transportation-lanes_b464e375-6a31-4c96-910e-d95562b3dbc7), gesehen am 03.12.2026
- [SAP Learning S4TM2 U2 L2: Transportation Network](https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/transportation-network) (Transportation and Trade Lane, Distance and Speed), gesehen am 03.12.2026
- U20 Mandant 510, gesehen am 03.12.2026: Tabellen `/SAPAPO/TRM`, `/SAPAPO/TRMCARR`, `/SAPAPO/TRTYPET`, `/SAPAPO/LOC`; Feldtexte `DD03M`; Tabellentexte `DD02T`; Transaktionstexte `TSTCT`.

## Karte
Frage: Was ist eine **Transportation Lane**?
Antwort: Die Beziehung zwischen zwei Lokationen, zwei Zonen oder Lokation und Zone, die ausdrückt, dass sie mit einem bestimmten Transportmittel direkt erreichbar sind.
Erklärung: Deutscher Systembegriff: Transportbeziehung.
Quelle: SAP Learning S48600 U3 L4; S4TM2 U2 L2

## Karte
Frage: Welche 3 Dinge steuert eine Transportation Lane?
Antwort:
- welche Lokation Ware an welche andere weiterleiten kann
- welches Transportmittel dafür genutzt wird
- welcher Frachtführer ein Fahrzeug dafür stellen kann
Quelle: SAP Learning S48600 U3 L4

## Karte
Frage: In welche Richtung gilt eine Transportation Lane?
Antwort: Nur in eine Richtung. Für die Gegenrichtung braucht man eine zweite Lane.
Quelle: SAP Learning S48600 U3 L4; S4TM2 U2 L2

## Karte
Frage: Warum pflegt man Transportation Lanes meist auf Zonenebene?
Antwort: Zonen als Start oder Ziel reduzieren die Zahl der zu pflegenden Lanes erheblich.
Quelle: SAP Learning S48600 U3 L4

## Karte
Frage: Welche 4 Angaben bestimmen eine Transportation Lane?
Antwort:
- Start und Ziel
- Richtung
- verfügbare Transportmittel
- optional Frachtführer je Transportmittel
Quelle: SAP Learning S48600 U3 L4

## Karte
Frage: Was gibt man bei einer **Intra-Zone-Lane** an, was bei einer **Lokations-Lane**?
Antwort:
- Intra-Zone-Lane: eine Transportzone
- Lokations-Lane: eine bestimmte Lokation
Quelle: SAP Learning S48600 U3 L4

## Karte
Frage: Was braucht eine Transportation Lane mindestens, und was braucht die automatische Frachtführerauswahl zusätzlich?
Antwort: Mindestens ein Transportmittel; für die automatische Frachtführerauswahl müssen Frachtführer den Transportmitteln zugeordnet sein.
Quelle: SAP Learning S48600 U3 L4

## Karte
Frage: Welche Attribute pflegt man für einen Frachtführer an einer Lane?
Antwort: Z. B. Transportkosten, Priorität, Geschäftsanteil (Share of Business), Kapazität für Transportallokationen - je Kombination Frachtführer und Transportmittel.
Quelle: SAP Learning S48600 U3 L4

## Karte
Frage: Wie ermittelt TM standardmäßig die Distanz einer Lane, und was ist genauer?
Antwort: Standard: Luftlinie mit Erdkrümmung plus transportmittelspezifischer Abweichungsfaktor. Genauer: externes GIS.
Quelle: SAP Learning S48600 U3 L4

## Karte
Frage: Wie berechnet TM ohne GIS die Dauer auf einer Lane?
Antwort: Aus der Distanz der Lane und der Durchschnittsgeschwindigkeit des Transportmittels.
Quelle: SAP Learning S4TM2 U2 L2

## Karte
Frage: Was ist eine **Trade Lane**?
Antwort: Eine abstrakte Klassifikation von Transporten (Verkehrsart/Transportmittel, Orientierung, Start, Ziel), keine Verbindung zwischen Netzknoten.
Quelle: SAP Learning S48600 U3 L4; S4TM2 U2 L2

## Karte
Frage: Welche 6 Orientierungen kann eine Trade Lane haben?
Antwort:
- Inbound
- Outbound
- From
- To
- Within
- Along
Quelle: SAP Learning S48600 U3 L4; S4TM2 U2 L2

## Karte
Frage: Ersetzt eine Trade Lane eine Transportation Lane?
Antwort: Nein. Es gibt keine direkte Verbindung zwischen Trade Lane und Transportation Lane.
Quelle: SAP Learning S48600 U3 L4

## Karte
Frage: Mit welcher Transaktion definiert man in U20 Transportation Lanes für TM?
Antwort: `/SCMTMS/TL5` "Transportbeziehungen definieren"
Quelle: U20 Mandant 510, Tabelle `TSTCT`

## Karte
Frage: In welchen Tabellen stehen Transportmittel und Frachtführer der Transportation Lanes?
Antwort:
- `/SAPAPO/TRM` Transportmittel für Transportbeziehungen
- `/SAPAPO/TRMCARR` Transportdienstleister an Transportbeziehungen
Quelle: U20 Mandant 510, `DD02T`
