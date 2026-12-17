---
bereich: SAP TM > Prozess
lektion: P046 Frachtführerauswahl (Carrier Selection)
nummer: P046
stufe: 3
quellen: SAP Learning S48600 U6 L7 "Selecting Carriers and Tendering", S4TM2 U7 L1 "Carrier Selection"; SAP-Hilfe 2025 FPS02 "Carrier Selection", "Selection of Carriers"
---

# Lernziel

Nach dieser Lektion kannst du erklären, wie TM einer FO oder einem Booking einen Carrier zuordnet, welche Optimierungsoptionen es gibt (Strategie, Allocations, Business Shares), wie Strafkosten wirken und wie man Carrier Selection startet.

# Worum es geht

Ist die FO gebaut, muss der Verlader den Partner wählen, der die Ware bewegt. Das ist die **Carrier Selection**.

- **Carrier:** der Partner, an den die FO vergeben wird
- **Executing Carrier:** eigene Partnerrolle, falls der Carrier die Ausführung an Dritte weitergibt

Carrier Selection ordnet **subcontracting-fähigen Belegen** (z. B. FO, Freight Booking) manuell oder automatisch einen Carrier zu. Ziel: **niedrigste Kosten** unter Beachtung der Restriktionen.

| Art | Verhalten |
|---|---|
| Manuell | Carrier selbst zuordnen; bei aktiver Allocation-Prüfung Warnung, wenn Kapazität fehlt oder Regeln verletzt sind |
| Automatisch | eigene Optimierung über alle gewählten Belege; ist kein Carrier verfügbar, wird keiner zugeordnet. Nicht für Consignment Orders |

Ergebnis der automatischen Auswahl ist eine **Carrier-Ranking-Liste**, sichtbar in der FO.

# Voraussetzungen

- **Transportation Lanes** mit Transportmittel und Carriern
- Belegtyp als subcontracting-relevant gekennzeichnet (für FOs: *Define Freight Order Types*)
- **Carrier Selection Settings** (App *Create Carrier Selection Settings*), für die automatische Auswahl Pflicht. Dort auch der Prozess: reguläre Carrier Selection, Tendering oder Direct Shipment Options.

# Strategie: Kosten oder Priorität

Strategien stehen in der **Transportation Lane** oder in den **Carrier Selection Settings**. Das System sucht je FO zuerst die passende Lane; so gelten in einem Lauf unterschiedliche Einstellungen.

Werte des Felds *Strategy*: **Kosten**, **Priorität**, **Kosten plus Priorität**, **Kosten mal Priorität** oder *Use Transportation Lane Settings* (z. B. Priorität auf einer Lane, Kosten auf einer anderen).

- **Priorität:** Carrier mit höchster Priorität unter den Restriktionen
- **Kosten:** niedrigste Gesamtkosten; entweder interne Kosten oder Charges aus dem Charge Management

:::pitfall
Interne Kosten sind keine echten Kosten. Sie dienen nur der Gewichtung in der Carrier Selection.
:::

# Transportation Allocations

Eine Allocation ist die **geplante Kapazität** eines Carriers auf einer **Trade Lane** in einem Gültigkeitszeitraum, mit Min/Max je Region und Transportmittel. Eigenes Business Object.

- Dimensionen z. B. Volumen, Gewicht, TEU; Zeit-**Buckets** gleicher Granularität
- passende Frachtbelege verbrauchen die Buckets; der Verbrauch wird asynchron fortgeschrieben
- Trade Lane: Along, From, To, Inbound, Outbound

Allocation-Typen im Customizing *Planning > General Settings > Define Transportation Allocation Types*: u. a. Air Freight Agreement Allocation, Flight Schedule-Based Allocation und eine Art je Trade Lane, die die Carrier Selection nutzt.

# Business Shares

Ziele: festen Partnern Prozentanteile geben, Frachtvertragsverhandlung stützen, **keine Abhängigkeit von einem Lieferanten**, Kapazität je Relation beachten.

- Buckets: täglich, wöchentlich, monatlich, quartalsweise, jährlich
- **Toleranz** in %, **Strafe** als Zahl
- innerhalb der Toleranz kein Einfluss auf das Ranking
- Strafkosten = Strafe x Abweichung außerhalb der Toleranz

Beispiel: Strafe 1000, Toleranz 10 %, Überschreitung 12 % -> 2 x 1000 = **2000**.

| Strafe | wird belastet |
|---|---|
| Shortfall (Unterschreitung) | allen anderen Carriern, nicht dem gewählten |
| Excess (Überschreitung) | dem betrachteten Carrier |

Business Shares lohnen nur mit Strafkosten; Toleranzen geben dem Optimierer Spielraum. Bei mehreren Währungen rechnet das System in der **Common Currency** (Settings > Advanced Settings); die Ranking-Liste zeigt die Währung des Carriers aus dem Freight Agreement.

# Wichtige Felder der Carrier Selection Settings

- **Allocation Usage**, **BS Usage:** ja, nein oder je Lane entscheiden
- **Strategy**, **Planning Strategy** (Standard **TSPS_DEF**), **Optimizer Runtime** in Sekunden
- **Consider Manual Assignments as Fixed**, Action for Manual Rankings
- **Transportation Charge Interpretation:** was bei Kosten 0 gilt
- **Action after Carrier Selection Run:** besten Carrier zuordnen oder nichts tun (Entscheidung beim Disponenten)
- Check Incompatibilities, Consider Hierarchy, Continuous Move Type

# Starten

- interaktiv: aus der FO, einem Arbeitsvorrat oder dem Transportation Cockpit; App **Carrier Selection**
- in einer Planungsstrategie: Methode VSR_TSPS in **VSR_1STEP** (VSR-Optimierung plus Carrier Selection)
- Hintergrund: **/SCMTMS/PLN_OPT** mit passender Strategie, Report **/SCMTMS/TSPS_OPT_BGD**, oder Strategie **Carr_Sel** als Creation Strategy im FO-Typ

/SCMTMS/TSPS_OPT_BGD erzeugt das Ranking, ordnet auf Wunsch den besten Carrier zu und stößt auf Wunsch Tendering an, wenn kein Carrier zugeordnet wurde.

**Freight Bookings:** Carrier Selection geht auch hier, beachtet aber nur **Transportation Allocations**, keine Business Shares und keine Continuous Moves. Genutzt wird Carrier Selection vor allem im Landverkehr.

# Quiz

:::quiz
Frage: Welche Strafe trifft wen bei Business Shares?
- [x] Shortfall-Strafe alle anderen Carrier, Excess-Strafe den betrachteten Carrier
- [ ] Beide Strafen immer den gewählten Carrier
- [ ] Strafen wirken auch innerhalb der Toleranz
:::

:::quiz
Frage: Was beachtet Carrier Selection für Freight Bookings?
- [ ] Business Shares und Continuous Moves
- [x] Nur Transportation Allocations
- [ ] Keine Restriktionen
:::

# Szenario-Übung

:::exam Kundenfrage
"Unser Rahmenvertrag sagt: Spedition A bekommt 75 % der Ladungen Hamburg-Frankfurt, Spedition B 25 %. Spedition B kann außerdem nur zwei Lkw pro Tag stellen. Wir wollen jede Nacht automatisch den günstigsten Carrier zuordnen, aber manuell gesetzte Carrier sollen bleiben."
:::

:::solution Musterantwort
1. **Anteile:** Business Share auf der Trade Lane mit wöchentlichem Bucket (A 75 %, B 25 %), Toleranz und Strafkosten pflegen; ohne Strafe wirkt der Business Share nicht.
2. **Zwei Lkw je Tag:** Transportation Allocation für Carrier B mit täglichem Bucket; Allocation Usage in den Settings einschalten.
3. **Günstigster Carrier:** Strategie Kosten (interne Kosten oder Charges aus Charge Management).
4. **Nachtlauf:** /SCMTMS/TSPS_OPT_BGD mit Selection Profile; Action after Carrier Selection Run = besten Carrier zuordnen.
5. **Manuelle Zuordnungen:** Consider Manual Assignments as Fixed setzen.
:::

# Quellen

- SAP Learning, Kurs S48600, Unit 6, Lektion "Selecting Carriers and Tendering", gelesen am 10.12.2026.
- SAP Learning, Kurs S4TM2, Unit 7, Lektion "Carrier Selection", gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "Carrier Selection", "Selection of Carriers", gelesen am 10.12.2026.

## Karte
Frage: Was unterscheidet Carrier und Executing Carrier?
Antwort: Carrier: Partner, an den die FO vergeben wird. Executing Carrier: eigene Rolle, wenn der Carrier die Ausführung an Dritte weitergibt.
Quelle: SAP Learning S48600 U6 L7

## Karte
Frage: Was ist das Ziel der Carrier Selection?
Antwort: Subcontracting-fähigen Belegen (FO, Booking) manuell oder automatisch den Carrier mit den niedrigsten Kosten unter Beachtung der Restriktionen zuordnen.
Quelle: SAP-Hilfe 2025 FPS02 "Carrier Selection"

## Karte
Frage: Was passiert bei automatischer Carrier Selection, wenn kein Carrier verfügbar ist?
Antwort: Das System ordnet keinen Carrier zu.
Quelle: SAP-Hilfe 2025 FPS02 "Carrier Selection"

## Karte
Frage: Welche Werte kennt das Feld Strategy in den Carrier Selection Settings?
Antwort: Kosten, Priorität, Kosten plus Priorität, Kosten mal Priorität, oder Entscheidung je Transportation Lane.
Quelle: SAP Learning S4TM2 U7 L1

## Karte
Frage: Was sind interne Kosten in der Carrier Selection?
Antwort: Keine echten Kosten, nur Gewichtung für die Auswahl.
Quelle: SAP Learning S4TM2 U7 L1

## Karte
Frage: Was ist eine Transportation Allocation?
Antwort: Geplante Kapazität eines Carriers auf einer Trade Lane im Gültigkeitszeitraum, in Dimensionen (z. B. Gewicht, TEU) und Zeit-Buckets; Belege verbrauchen sie.
Quelle: SAP Learning S4TM2 U7 L1

## Karte
Frage: Wozu dienen Business Shares?
Antwort: Carriern feste Prozentanteile geben, Vertragsverhandlung stützen, Abhängigkeit von einem Lieferanten vermeiden.
Quelle: SAP Learning S4TM2 U7 L1

## Karte
Frage: Strafe 1000, Toleranz 10 %, Überschreitung 12 %: Wie hoch ist die Excess-Strafe?
Antwort: 2000 (2 % außerhalb der Toleranz x 1000).
Quelle: SAP Learning S48600 U6 L7

## Karte
Frage: Wem werden Shortfall- und Excess-Strafe zugerechnet?
Antwort: Shortfall allen anderen Carriern als dem gewählten; Excess dem betrachteten Carrier.
Quelle: SAP Learning S4TM2 U7 L1

## Karte
Frage: Welche Standard-Planungsstrategie nutzt Carrier Selection, und welche kombiniert VSR und Carrier Selection?
Antwort: TSPS_DEF; VSR_1STEP (mit Methode VSR_TSPS).
Quelle: SAP Learning S4TM2 U7 L1; SAP-Hilfe 2025 FPS02 "Carrier Selection"

## Karte
Frage: Wie startet man Carrier Selection im Hintergrund?
Antwort: /SCMTMS/PLN_OPT mit Strategie inkl. Carrier Selection, Report /SCMTMS/TSPS_OPT_BGD oder Strategie Carr_Sel als Creation Strategy im FO-Typ.
Quelle: SAP Learning S4TM2 U7 L1

## Karte
Frage: Was macht /SCMTMS/TSPS_OPT_BGD?
Antwort: Ermittelt verfügbare Carrier und Ranking, ordnet auf Wunsch den besten zu, stößt auf Wunsch Tendering an, wenn keiner zugeordnet wurde.
Quelle: SAP-Hilfe 2025 FPS02 "Selection of Carriers"

## Karte
Frage: Was beachtet Carrier Selection bei Freight Bookings?
Antwort: Nur Transportation Allocations, keine Business Shares und keine Continuous Moves.
Quelle: SAP Learning S4TM2 U7 L1
