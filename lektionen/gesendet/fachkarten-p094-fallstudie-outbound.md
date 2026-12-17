---
bereich: SAP TM > Prozess
lektion: P094 Fallstudie Outbound (Verkauf, Lkw)
nummer: P094
stufe: 3
quellen: Lektionen P022-P082 (Musterantworten und Karten) mit deren Quellen; keine neuen Fakten
---

# Lernziel

Du gehst einen Outbound-Prozess von Anfang bis Ende durch: vom Kundenauftrag über Freight Unit, Planung, Frachtführer, Lieferung, Lager und Ausführung bis zu Abrechnung und Weiterberechnung an den Kunden. Jeder Schritt ist eine Kundenfrage, wie in der Szenario-Prüfung.

# So arbeitest du

Lies jede Kundenfrage und antworte zuerst selbst in 3-5 Punkten. Erst dann die Musterantwort öffnen. Jeder Punkt nennt in Klammern die Lektion, aus der er stammt. Wo du danebenlagst, diese Lektion wiederholen.

# Der Fall

Ein Hersteller mit **Embedded TM** verkauft ab seinem **Werk Hamburg** an Kunden in ganz Deutschland. Transportiert wird per **Lkw**: kleine Aufträge mit eigener Flotte, große als Komplettladung, ein Teil über Spediteure. Am Ende sollen die Frachtkosten dem Kunden in Rechnung gestellt werden.

```diagram
Kundenauftrag : VA01
> Freight Unit Building
Freight Unit
> Planung (Cockpit, VSR)
Freight Order : Lkw
> Carrier Selection, Tendering
Lieferung | Lager | Ausführung
> Kostenberechnung
Freight Settlement Document : MM
> Kostenverteilung
SD-Faktura
```

# Szenario 1: Vom Auftrag zur Freight Unit

:::exam Kundenfrage
"Unsere Kundenaufträge sollen in TM geplant werden, und zwar so früh, dass wir zwei Wochen vorher den Lkw-Bedarf sehen. Ein Auftrag hat oft 60 Paletten, ein Lkw fasst 24. Kühl- und Trockenware dürfen nicht zusammen. Aufträge über 20 Tonnen sind immer eine volle Lkw-Ladung."
:::

:::solution Musterantwort
1. **Auftragsbasiert integrieren:** TM plant auf Basis der Kundenaufträge, das gibt früh eine Prognose des Transportbedarfs; braucht Advanced Transportation Management (P023).
2. **Steuerschlüssel** mit Auftragsintegration der Auftragsart zuordnen, mit logistischem Integrationsprofil; im Embedded-System entstehen die Freight Units direkt aus dem Auftrag, ohne OTR (P022, P023).
3. **60 Paletten:** in der FUB-Regel kritische Menge und Split-Menge als Obergrenze je FU, "Item Split Allowed" setzen (P025).
4. **Kühl/Trocken:** Inkompatibilität in der FUB-Regel; "Consolidate per Request (Compatible Parts)" fasst nur verträgliche Positionen zusammen (P024, P025).
5. **Über 20 t:** Short-Cut-Prozess; Bedingung zur Belegtyp-Ermittlung in den Advanced Settings der FUB-Regel: über 20 t Freight-Order-Art, sonst Freight-Unit-Art. Beiladungen in diese FOs gehen nicht (P049).
:::

# Szenario 2: Planung

:::exam Kundenfrage
"Unsere Disponenten sollen morgens nur die Freight Units der nächsten drei Arbeitstage und nur Lkw aus dem eigenen Werk sehen, Aufträge auf einer Zeitachse zuordnen und danach terminierte FOs haben. Nachts soll das System automatisch planen, ohne die Touren vom Tag zu löschen. Für Kunden im Süden soll es selbst wählen, ob direkt oder über unseren Hub Nürnberg."
:::

:::solution Musterantwort
1. **Was sehen:** Selektionsprofil mit Quelllokation Werk und relativem Bedarfshorizont drei Tage mit Fabrikkalender (P035).
2. **Welche Lkw:** Kapazitätsselektionseinstellungen im Planungsprofil, Ressourcen nach Lokation (P036); beides zusammen im Profil- und Layoutset (P035, P037).
3. **Zeitachse und Terminierung:** Seitenlayout mit Gantt-Diagramm; Strategie VSRI_SCH statt VSRI_DEF im Planungsprofil (P037, P038).
4. **Nachtlauf:** `/SCMTMS/PLN_OPT` im Hintergrund; inkrementelle Planung in den Optimizer Settings, VSR ergänzt nur (P042).
5. **Hub:** Nürnberg als Umschlagort der Transportzone, Lanes Hamburg -> Nürnberg und Nürnberg -> Zone; VSR wählt den Umschlag, wenn er günstiger ist (P043).
:::

# Szenario 3: Frachtführer finden

:::exam Kundenfrage
"Laut Rahmenvertrag bekommt Spedition A 75 % der Ladungen, Spedition B 25 %, nachts automatisch zugeordnet; manuell gesetzte Carrier sollen bleiben. Sonderfahrten bieten wir zuerst unserem Hausspediteur an; antwortet er nicht in zwei Stunden, sollen fünf andere bieten. Kleine Spediteure haben kein EDI."
:::

:::solution Musterantwort
1. **Anteile:** Business Share auf der Trade Lane mit Toleranz und Strafkosten; ohne Strafe wirkt er nicht (P046).
2. **Nachts:** `/SCMTMS/TSPS_OPT_BGD` mit Selection Profile, Action after Carrier Selection Run = besten Carrier zuordnen; Consider Manual Assignments as Fixed setzen (P046).
3. **Hausspediteur zuerst:** mehrstufiges Tendering Profile, Schritt 1 Peer-to-Peer mit maximaler Antwortdauer 2 Stunden, Schritt 2 Broadcast Best Offer (P047).
4. **Ohne EDI:** E-Mail-Tendering oder SAP Business Network Freight Collaboration (P047).
:::

# Szenario 4: Lieferung, Lager, Ausführung

:::exam Kundenfrage
"Lieferungen sollen erst nach der Tourenplanung entstehen, nachts automatisch. Unser EWM-Lager soll erst anfangen, wenn der Lkw feststeht. Beim Sichern der Freight Order soll ein Ladedokument entstehen, aber nicht für stornierte. Wir wollen sehen, ob die Transporte pünktlich sind, und fehlt beim Laden Ware, soll der Rest trotzdem fahren."
:::

:::solution Musterantwort
1. **Lieferungen aus TM:** TM erzeugt Lieferungsvorschläge, S/4HANA legt die Lieferungen an; nachts `/SCMTMS/DLV_BATCH` mit Selektions- und Lieferprofil. Liegt ein Auftrag auf mehreren FOs, entstehen mehrere Lieferungen (P029, P051).
2. **Lager wartet:** TU-basierte EWM-Integration; die ODO bleibt gesperrt, bis TM den LoadingAppointmentRequest sendet (P052).
3. **Ladedokument:** PPF-Aktionsprofil am FO-Typ, Verarbeitung beim Sichern; "nicht storniert" ist die Einplanbedingung (P056).
4. **Pünktlichkeit:** Execution Tracking with External Event Management am FO-Typ; EM vergleicht Ist- mit erwarteten Ereignissen und meldet Abweichungen (P057).
5. **Fehlmenge:** Diskrepanzprofil am FO-Typ; offene Abweichung sperrt die FO; betroffene FU ausplanen, der Rest fährt (P058).
:::

# Szenario 5: Kosten, Abrechnung, Weiterberechnung

:::exam Kundenfrage
"Die Frachtkosten sollen schon in der Freight Order stehen, der Spediteur soll über MM bezahlt werden, und die Kosten wollen wir dem Kunden auf der Rechnung weiterberechnen. Was ist einzurichten, welche Belege entstehen?"
:::

:::solution Musterantwort
1. **Kosten in der FO:** Kostenberechnung an der Freight-Order-Art aktivieren, Charges Profile der Einkaufsorganisation zuordnen (`PPOME`), Calculation Profile pflegen; TM findet das Freight Agreement und rechnet mit dem Kalkulationsblatt (P075).
2. **Abrechnung:** Freight Settlement Document aus der FO; beim Buchen entstehen in MM Bestellung (PO) und Leistungserfassungsblatt (SES); die Carrier-Rechnung wird in `MIRO` geprüft (P076).
3. **MM-Integration:** MM-Einkaufsorganisation in `PPOME` (Feld BSG Org. Unit); Charge Types auf MM-Leistungsstamm und Kontierungstyp mappen (P077).
4. **Weiterberechnung:** TM verteilt die FO-Kosten auf die Lieferpositionen; Konditionsart mit Konditionsfunktion `FCTM`, Kopiersteuerung Lieferung -> Faktura mit Preisquelle `I` (P082).
:::

:::pitfall
Liegt eine Lieferung auf zwei Freight Orders, können die Frachtkosten nicht in die Faktura übernommen werden (P082). Das hängt mit Szenario 4 zusammen: Lieferungen entstehen je Freight Order.
:::

:::quiz
Frage: Im Embedded-TM mit auftragsbasierter Integration: woraus entstehen die Freight Units?
- [ ] aus einem OTR
- [x] direkt aus dem Kundenauftrag
- [ ] aus der Auslieferung
- [ ] aus der Freight Order
Erklärung: Ohne OTR (P023).
:::

:::quiz
Frage: Welche Belege entstehen in MM, wenn ein Freight Settlement Document gebucht wird?
- [ ] Kundenauftrag und Faktura
- [x] Bestellung (PO) und Leistungserfassungsblatt (SES)
- [ ] Lieferung und Warenausgang
Erklärung: Gegen PO und SES prüft MM die Carrier-Rechnung (P076).
:::

## Karte
Frage: In welcher Reihenfolge laufen die Belege im Outbound-Prozess mit TM (Lkw, auftragsbasiert)?
Antwort:
1. Kundenauftrag
2. Freight Unit
3. Freight Order
4. Lieferung
5. Freight Settlement Document
6. SD-Faktura mit Frachtkosten
Erklärung: Lieferungen entstehen nach der Planung aus TM-Vorschlägen; das FSD bucht nach MM.
Quelle: P023, P029, P076, P082 (S4TM2 U3 L1, S48600 U7 L1, S48600 U8 L3, S4TM3 U5 L3)

## Karte
Frage: Wie trennt die FUB-Regel automatisch Komplettladungen über 20 t von kleinen Aufträgen?
Antwort: Bedingung zur Belegtyp-Ermittlung in den Advanced Settings der FUB-Regel: über 20 t Freight-Order-Art (Short-Cut), sonst Freight-Unit-Art.
Erklärung: Direkt erzeugten FOs kann man keine weiteren FUs hinzufügen.
Quelle: P049 (S4TM2 U7 L3, Hilfe "Freight Unit Building Rule")

## Karte
Frage: Was setzt man in der FUB-Regel, damit ein 60-Paletten-Auftrag auf mehrere Freight Units aufgeteilt wird?
Antwort: Kritische Menge und Split-Menge als Obergrenze je FU, dazu "Item Split Allowed".
Quelle: P025 (S4TM2 U3 L2, S48600 U5 L2)

## Karte
Frage: Mit welchem Report plant der VSR-Optimierer nachts, und wie verhindert man, dass er Tagestouren löscht?
Antwort: `/SCMTMS/PLN_OPT`; in den Optimizer Settings inkrementelle Planung, VSR ergänzt nur.
Quelle: P042 (S4TM2 U6 L1, S48600 U6 L4)

## Karte
Frage: Welcher Report ordnet nachts Carrier zu, und welche Einstellung schützt manuell gesetzte Carrier?
Antwort: `/SCMTMS/TSPS_OPT_BGD`; Consider Manual Assignments as Fixed.
Quelle: P046 (S48600 U6 L7, S4TM2 U7 L1)

## Karte
Frage: Wie bietet man eine Fahrt zuerst einem Hausspediteur und nach Fristablauf mehreren Spediteuren an?
Antwort: Mehrstufiges Tendering Profile: Schritt 1 Peer-to-Peer mit maximaler Antwortdauer, Schritt 2 Broadcast Best Offer.
Quelle: P047 (S48600 U6 L7, Hilfe "Tendering")

## Karte
Frage: Mit welchem Report erzeugt TM nachts Lieferungen aus geplanten Freight Units?
Antwort: `/SCMTMS/DLV_BATCH` mit Selektionsprofil und Lieferprofil.
Quelle: P029, P051 (S48600 U7 L1)

## Karte
Frage: Wie erreicht man, dass das EWM-Lager erst arbeitet, wenn der Lkw feststeht?
Antwort: TU-basierte EWM-Integration: die ODO bleibt gesperrt, bis TM den LoadingAppointmentRequest sendet.
Quelle: P052 (S48600 U7 L2, S4TM2 U8 L2)

## Karte
Frage: Was macht man im Outbound, wenn beim Laden Ware fehlt, der Rest aber fahren soll?
Antwort: Abweichung über das Diskrepanzprofil erfassen; die betroffene FU ausplanen, der Rest fährt.
Erklärung: Eine offene Abweichung setzt Ausführungs- und Fakturierungssperre; sie bleibt an der ausgeplanten FU.
Quelle: P058 (S4TM2 U8 L6)

## Karte
Frage: Welche 3 Einstellungen braucht die Kostenberechnung in der Freight Order?
Antwort:
- Kostenberechnung an der Freight-Order-Art aktivieren
- Charges Profile der Einkaufsorganisation zuordnen (`PPOME`)
- Calculation Profile pflegen
Quelle: P075 (S48600 U8 L2)

## Karte
Frage: Welche 2 SD-Einstellungen holen TM-Frachtkosten in die Faktura?
Antwort:
- Konditionsart mit Konditionsfunktion `FCTM`
- Kopiersteuerung Lieferung -> Faktura mit Preisquelle `I`
Erklärung: TM verteilt die Kosten vorher auf die Lieferpositionen.
Quelle: P082 (S4TM3 U5 L3, SAP-Hilfe "Billing of Freight Costs")

## Karte
Frage: Was gilt für die Frachtkosten in der SD-Faktura, wenn eine Lieferung auf zwei Freight Orders liegt?
Antwort: Sie können nicht in die Faktura übernommen werden.
Quelle: P082 (S4TM3 U5 L3, SAP-Hilfe "Billing of Freight Costs")
