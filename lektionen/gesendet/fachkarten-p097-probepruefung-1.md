---
bereich: SAP TM > Prozess
lektion: P097 Probeprüfung 1: Szenarien
nummer: P097
stufe: 3
quellen: Lektionen P009-P080 (Musterantworten der Szenario-Trainings und Karten) mit deren Quellen; keine neuen Fakten
---

# Lernziel

Diese Probeprüfung prüft, ob du Kundenfragen über alle Stufen hinweg beantworten und begründen kannst: Stammdaten, Integration, Planung, Frachtführer, Ausführung, Kosten und Abrechnung. Jede Aufgabe verbindet mehrere Stufen, wie in der Szenario-Prüfung.

# So arbeitest du

1. Nimm dir alle sechs Aufgaben am Stück vor, ohne nachzuschlagen.
2. Schreib je Aufgabe deine Antwort in Stichpunkten auf: **was** einstellen oder tun, **wo** (Beleg, Profil, Customizing) und **warum**.
3. Erst danach die Musterantworten öffnen. Zähle je Aufgabe die getroffenen Punkte.
4. Jeder verfehlte Punkt nennt in Klammern seine Lektion. Schreib diese Lektionsnummern auf - die Liste brauchst du in P099.

# Aufgabe 1: Neuer Großkunde

:::exam Kundenfrage
"Wir gewinnen einen Großkunden, der bei uns auch Leistungen einkauft. Seine Aufträge sollen schon so früh in TM geplant werden, dass wir zwei Wochen vorher den Lkw-Bedarf sehen. Er sitzt in Süddeutschland, wo wir schon viele Kunden haben. Was müssen wir anlegen und einstellen?"
:::

:::solution Musterantwort
1. **Ein Geschäftspartner** mit Kundenrollen `FLCU01`/`FLCU00` und Lieferantenrollen `FLVN01`/`FLVN00`, keine getrennten Stammsätze (P009).
2. **Lokation:** entsteht automatisch, sobald ein TM-relevanter Beleg sie braucht (P012).
3. **Netz:** liegt der Kunde in einer vorhandenen Transportzone, gelten deren Lanes auch für ihn (P013).
4. **Integration:** auftragsbasiert, das gibt früh eine Prognose des Transportbedarfs; braucht Advanced TM (P023).
5. **Steuerschlüssel** mit Auftragsintegration der Auftragsart zuordnen, je Verkaufsbereich und Versandbedingung, mit logistischem Integrationsprofil (P022, P023).
:::

# Aufgabe 2: Freight Units und Nachtplanung

:::exam Kundenfrage
"Manche Aufträge ergeben eine Freight Unit, die kein Lkw fasst. Kühl- und Trockenware dürfen nicht zusammen. Nachts soll das System alle offenen Freight Units planen, ohne die schon gebauten Touren zu löschen. Morgens bleiben aber immer einige Freight Units ungeplant - warum?"
:::

:::solution Musterantwort
1. **Zu große FU:** in der FUB-Regel kritische Menge und Split-Menge pflegen und "Item Split Allowed" setzen (P025).
2. **Trennen:** Kühl- und Trockenware per Inkompatibilität in der FUB-Regel; "Consolidate per Request (Compatible Parts)" fasst nur verträgliche Positionen zusammen (P024, P025).
3. **Nachtlauf:** Report `/SCMTMS/PLN_OPT` im Hintergrund mit Selektionsprofilen und Planungsprofil (P042).
4. **Touren schützen:** inkrementelle Planung in den Optimizer Settings - VSR ergänzt nur (P042).
5. **Ungeplante FUs:** der Optimierer minimiert Gesamtkosten; sind die Nichtlieferkosten niedriger als der Transport, plant er nicht. Nichtlieferkosten im Planungsprofil prüfen, Gründe im Explanation Tool (P041, P042).
:::

# Aufgabe 3: Frachtführer finden

:::exam Kundenfrage
"Unser Hausspediteur soll 60 % der Fahrten nach Süddeutschland bekommen, er hält sich aber nie daran. Sonderfahrten sollen zuerst ihm angeboten werden; antwortet er nicht in zwei Stunden, sollen fünf andere bieten, der günstigste gewinnt. Alles soll nachts ohne Klicken laufen."
:::

:::solution Musterantwort
1. **Spediteur an der Lane:** am Transportmittel der Lane mit Priorität, sonst keine automatische Frachtführerauswahl (P014).
2. **Anteil:** Business Share auf der Trade Lane mit Toleranz und Strafkosten; ohne Strafe wirkt er nicht (P046).
3. **Sonderfahrten:** Tendering Profile mit Schritt 1 Peer-to-Peer an den Hausspediteur, maximale Antwortdauer 2 Stunden, Schritt 2 Broadcast Best Offer (P047).
4. **Nachts:** `/SCMTMS/TSPS_OPT_BGD` mit Selection Profile, Aktion "besten Carrier zuordnen"; Tendering im Hintergrund über `/SCMTMS/TOR_TENDERING_BATCH`, `/SCMTMS/TEND_CONT_PROCESS` regelmäßig einplanen (P046, P047).
:::

# Aufgabe 4: Lager und Ausführung

:::exam Kundenfrage
"Unser EWM-Lager soll erst kommissionieren, wenn der Lkw in TM geplant ist. Der Warenausgang soll beim Ladeende gebucht werden, der Ladeschein beim Sichern gedruckt. Fehlen beim Laden Paletten, soll die Fahrt erst nach Klärung weiter abgerechnet werden."
:::

:::solution Musterantwort
1. **TU-basierte EWM-Integration:** die ODO bleibt gesperrt, bis TM den LoadingAppointmentRequest sendet; EWM legt die TU an und entsperrt (P052).
2. **Warenausgang:** Ereignis Loading End am Freight Order Type (`GOODS_ISSUE_EVENT`); nur FO der ersten Stage (P055).
3. **Ladeschein:** PPF-Aktionsprofil am FO-Typ, Aktionsdefinition mit Verarbeitung beim Sichern; PPF druckt nur gesicherte Daten (P056).
4. **Fehlmenge:** Istwerte im Tab Quantities, Diskrepanzarten mit Toleranzen im Diskrepanzprofil am FO-Typ; offene Abweichung setzt Ausführungs- und Fakturierungssperre (P058).
:::

# Aufgabe 5: Kosten für eine neue Einkaufsorganisation

:::exam Kundenfrage
"Eine neue Einkaufsorganisation soll in Freight Orders Kosten berechnen. Der Rahmenvertrag mit dem Hausspediteur gilt für alle Einkaufsorganisationen. Raten haben wir nur für Regionen. Eine Freight Order ohne Grundfracht darf nicht gesichert werden."
:::

:::solution Musterantwort
1. **Calculation Profile** und **Charges Profile** mit diesem Calculation Profile, der Purchasing Organization zugeordnet (P069).
2. **Freight Order Type:** Enable Charge Calculation, Calculate Charge After Each Save (P069).
3. **Rahmenvertrag:** Vereinbarungsart mit Multiple Parties Allowed, mehrere Purchasing Organizations eintragen (P068).
4. **Regionen:** Zonenhierarchie - TM sucht die Rate von der feinen Zone aufwärts (P070).
5. **Grundfracht Pflicht:** im Kalkulationsblatt Classification Mandatory (P067, P069).
:::

# Aufgabe 6: Abrechnung mit dem Spediteur

:::exam Kundenfrage
"Die Freight Order hat drei Stufen und stufenbasierte Kosten. Wir wollen sie nach MM buchen und nachts automatisch abrechnen. Manchmal bleibt die Buchung hängen. Ein Spediteur soll ohne eigene Rechnung bezahlt werden. Die Frachtkosten sollen in den Materialwert der angelieferten Ware."
:::

:::solution Musterantwort
1. **FSD** aus der Freight Order; im Hintergrund `/SCMTMS/SFIR_CREATE_BATCH`, Buchen nach MM `/SCMTMS/SFIR_TRANSFER_BATCH` (P076).
2. **MM-Belege:** so viele PO-Positionen wie Stages, je PO-Position ein SES (P077).
3. **Hängt die Buchung:** Reiter Application Log des FSD; bgRFC-Units mit `SBGRFCMON` überwachen (P077).
4. **Ohne Rechnung:** Evaluated Receipt Settlement; Flag ERS am Carrier (`BP`, Rolle FLVN01, Purchasing Data) (P078).
5. **Materialwert:** Kostenverteilung; verteilte Kosten gehen über LO Settlement Management in die Materialbewertung, Anzeige mit `WLFLTM2` (P080).
:::

# Quiz

:::quiz
Frage: Ein Business Share auf der Trade Lane wird nie eingehalten. Was fehlt am wahrscheinlichsten?
- [x] Strafkosten
- [ ] Ein Tendering Profile
- [ ] Eine Inkompatibilität
Erklärung: P046 - ohne Strafkosten wirkt der Business Share nicht.
:::

:::quiz
Frage: Ein FSD steht nach dem Buchen noch auf Posting Started. Womit überwachst du die Buchung?
- [ ] `WLFLTM2`
- [x] `SBGRFCMON`
- [ ] `MIRO`
Erklärung: P077 - das FSD wird per bgRFC nach MM gebucht.
:::

# Quellen

- Szenario-Trainings P021, P032, P050, P060, P074 und Lektionen P009-P080 (Musterantworten und Karten) mit deren Quellen: SAP Learning S48600, S4TM2, S4TM3; SAP-Hilfe 2025 FPS02; U20 Mandant 510.

## Karte
Frage: Welche Integrationsart braucht man, um den Lkw-Bedarf schon ab dem Kundenauftrag zu sehen, und welche Lizenz?
Antwort: Auftragsbasierte Integration; sie braucht Advanced TM.
Quelle: P023 (S4TM2 U3 L1)

## Karte
Frage: Welche Rollen braucht ein Geschäftspartner, der Kunde und zugleich Lieferant ist?
Antwort: Kundenrollen `FLCU01`/`FLCU00` und Lieferantenrollen `FLVN01`/`FLVN00` an einem Geschäftspartner.
Quelle: P009 (S48600 U2 L4, S4TM2 U2 L1)

## Karte
Frage: Was tun, wenn eine Freight Unit größer wird als jedes Fahrzeug?
Antwort: In der FUB-Regel kritische Menge und Split-Menge pflegen und "Item Split Allowed" setzen.
Quelle: P025 (S4TM2 U3 L2)

## Karte
Frage: Wie verhindert man, dass die nächtliche VSR-Planung bestehende Freight Orders löscht?
Antwort: Inkrementelle Planung in den Optimizer Settings.
Quelle: P042 (S4TM2 U6 L1)

## Karte
Frage: Warum lässt der VSR-Optimierer Freight Units ungeplant?
Antwort: Wenn deren Nichtlieferkosten niedriger sind als der Transport; er minimiert Gesamtkosten.
Quelle: P041 (S4TM2 U6 L1)

## Karte
Frage: Wie wird zuerst der Hausspediteur angefragt und nach zwei Stunden ohne Antwort eine Gruppe?
Antwort: Mehrstufiges Tendering Profile: Schritt 1 Peer-to-Peer mit 2 Stunden Antwortdauer, Schritt 2 Broadcast Best Offer.
Quelle: P047 (S48600 U6 L7, SAP-Hilfe "Tendering")

## Karte
Frage: Wie hält TM das EWM-Lager zurück, bis die Tour geplant ist?
Antwort: TU-basierte Integration: die ODO bleibt gesperrt, bis TM den LoadingAppointmentRequest sendet.
Quelle: P052 (S48600 U7 L2, S4TM2 U8 L2)

## Karte
Frage: Was setzt eine offene Abweichung (Discrepancy) an der Freight Order?
Antwort: Ausführungs- und Fakturierungssperre.
Quelle: P058 (S4TM2 U8 L6)

## Karte
Frage: Welche Einstellungen braucht eine neue Einkaufsorganisation für Kosten in Freight Orders?
Antwort:
- Calculation Profile
- Charges Profile, der Purchasing Organization zugeordnet
- Freight Order Type mit Enable Charge Calculation
Quelle: P069 (S4TM3 U3 L1)

## Karte
Frage: Wie viele PO-Positionen und SES entstehen beim Buchen eines FSD zu einer Freight Order mit 3 Stages und stufenbasierter Kostenberechnung?
Antwort: 3 PO-Positionen, je PO-Position ein SES.
Quelle: P077 (S4TM3 U4 L2)

## Karte
Frage: Wie zahlt man einen Spediteur ohne dessen Rechnung, und wo schaltet man es frei?
Antwort: Evaluated Receipt Settlement (ERS); Flag ERS im `BP`, Rolle FLVN01, Purchasing Data.
Quelle: P078 (S4TM3 U4 L3)

## Karte
Frage: Welche S/4HANA-Komponente bucht verteilte Frachtkosten in die Materialbewertung, und womit zeigt man die Belege an?
Antwort: LO Settlement Management; Anzeige mit `WLFLTM2`.
Quelle: P080 (S4TM3 U5 L1)
