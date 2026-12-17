---
bereich: SAP TM > Prozess
lektion: P051 Lieferungen aus TM erzeugen
nummer: P051
stufe: 3
quellen: SAP Learning S48600 U7 L1 "Creating Deliveries"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du erklären, wann TM Lieferungen anstößt, wie Lieferungsvorschläge entstehen und zusammengefasst werden, mit welchen Werkzeugen man sie erzeugt und wie Änderungen und Splits zwischen TM und Lieferung laufen.

# Wozu die Lieferung

Der Lieferbeleg steuert und überwacht die Teilprozesse des Versands: **Kommissionieren, Verpacken, Laden, Warenausgang buchen**. Er dient auch als Referenz für weitere Versandbelege, etwa den Bill of Lading.

Aus- und Anlieferungen entstehen in SAP S/4HANA bzw. SAP ERP. Im Side-by-Side-Szenario werden sie in TM als **DTR** (Delivery-Based Transportation Requirement) gespeichert.

# Zwei Szenarien

| Ausgelöst in | Ablauf |
|---|---|
| SAP S/4HANA / ERP | Die transportrelevante Lieferung erzeugt eine Freight Unit (Side-by-Side: DTR in TM). |
| TM | TM plant zuerst (auf Auftragsbasis) und stößt dann die Lieferung an. Mehrere Aufträge lassen sich so zu **einer Lieferung und einem Transport** zusammenplanen. |

# Lieferungserstellung aus TM

TM erzeugt **Lieferungsvorschläge** aus den Terminen und Mengen der Planung und berücksichtigt dabei Ressourcenverfügbarkeit und Transportdauern. Das geht auch **vor** der Planung.

1. TM sendet die Vorschläge; es entsteht ein Eintrag im **Anwendungsprotokoll**, die Freight Units erhalten einen **Sende-Zeitstempel**.
2. S/4HANA bzw. ERP legt die Lieferungen an. Es darf nach eigenen Splitkriterien **weiter splitten**, ändert aber **keine TM-Termine** und fasst **keine** Vorschläge zusammen.
3. Rückmeldung an TM mit der Anforderung, den lieferbasierten Transportbedarf anzulegen.
4. TM schreibt Meldungen und Liefernummern ins Protokoll, setzt einen **Bestätigungs-Zeitstempel** in den Freight Units und erzeugt bei Fehlern einen **Alert**.

Im Side-by-Side-Szenario gibt es zur Fehlerbehandlung zwei Arbeitsvorräte: OTRs ohne Antwort und OTRs mit Bestätigung, aber Fehler (Lieferungserstellung neu auslösen).

# Werkzeuge

- **Hintergrund:** Report **/SCMTMS/DLV_BATCH** mit Selektionskriterien oder Selektionsprofil, dazu optional ein **Lieferprofil** mit den Einstellungen zur Lieferungserstellung. In U20 gibt es dazu die gleichnamige Transaktion /SCMTMS/DLV_BATCH.
- **App Delivery Builder:** Belege über Profile selektieren, markieren, Vorschläge vor der Verarbeitung prüfen.
- **Aus Arbeitsvorräten:** OTR, Freight Unit, Freight Order, Ocean/Air Freight Booking; außerdem direkt in der Freight-Order-UI.
- **Nach der Planung** im Transportation Cockpit.

In U20 steht das Lieferprofil auch am Freight Order Type (Feld DLV_PROFILE, z. B. Typ YR01 mit ZLIEF_PROF).

# Woher die Daten kommen

| Daten | Quelle |
|---|---|
| Termine | Freight Order bzw. Freight Booking; ohne Planung aus der Freight Unit |
| Mengen | Freight Unit |
| ERP-Belegreferenzen | Auftrag bzw. OTR |

Ein Vorschlag ist eine Gruppe von Freight Units, die zusammen geliefert werden können.

# Zusammenfassen

- Nur Freight Units **derselben Freight Order bzw. desselben Bookings** kommen in einen Vorschlag. FUs verschiedener Aufträge lassen sich so zusammenfassen.
- Liegen die FUs eines Auftrags auf mehreren FOs, entstehen **mehrere Lieferungen**.
- Ist Auftragskombination nicht erlaubt, fasst TM die FUs nicht mit anderen Aufträgen zusammen, auch wenn sie auf derselben FO liegen.

Zusätzlich gleich sein müssen: ERP-System (nur Side-by-Side), Quellort, Zielort, Incoterms, Versandbedingungen, ERP-Belegart sowie Start- und Zielstopp (wenn schon geplant).

# Änderung und Split

**Änderung:** Wird eine Lieferung geändert oder gelöscht, passt TM die Freight Units an. Umgekehrt kann TM nach Planungsänderungen WA-Datum, Ladedatum, Transportbeginn und Liefertermin der **Auslieferung** aktualisieren, nachdem es den Lieferstatus geprüft hat.

:::pitfall
TM kann nur Auslieferungen aktualisieren, keine Anlieferungen.
:::

**Split aus TM:** Liegen die FUs einer Auslieferung nach der Planung auf verschiedenen FOs oder nur teilweise auf FOs, ist ein Split nötig, aber **nur, wenn die erste oder letzte Stage** der Transportkette betroffen ist. TM prüft den Lieferstatus; dann entsteht eine neue Auslieferung, die Positionen werden aus der Originallieferung entfernt.

Technisch ordnet TM die FUs zuerst der neuen Lieferung zu, aktualisiert dann die FUs der Originallieferung und entscheidet, ob die Planung behalten oder verworfen wird.

# Quiz

:::quiz
Frage: Was darf S/4HANA beim Anlegen der Lieferungen aus TM-Vorschlägen tun?
- [x] Weiter splitten
- [ ] Die vorgeschlagenen Termine ändern
- [ ] Vorschläge zusammenfassen
:::

:::quiz
Frage: Welche Freight Units kommen in denselben Lieferungsvorschlag?
- [ ] Alle FUs eines Auftrags, egal auf welcher FO
- [x] Nur FUs derselben Freight Order bzw. desselben Bookings (bei sonst gleichen Merkmalen)
- [ ] Alle FUs mit demselben Zielort
:::

:::quiz
Frage: Wann löst eine Planungsänderung in TM einen Liefersplit aus?
- [ ] Bei jeder Umplanung einer FU
- [x] Wenn die erste oder letzte Stage der Transportkette betroffen ist
- [ ] Nur bei Anlieferungen
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir wollen erst in TM planen und dann die Lieferungen erzeugen, möglichst nachts automatisch. Ein Kundenauftrag passt oft nicht auf einen LKW. Und wenn der Disponent später umplant, müssen die Termine in der Lieferung stimmen."
:::

:::solution Musterantwort
1. **Ablauf:** auftragsbasiert planen, TM erzeugt Lieferungsvorschläge aus Terminen und Mengen der Planung; S/4HANA legt die Lieferungen an, ändert die Termine nicht.
2. **Nachts:** Report /SCMTMS/DLV_BATCH als Hintergrundjob mit Selektionsprofil und Lieferprofil; tagsüber App Delivery Builder oder aus dem Cockpit.
3. **Auftrag auf mehreren LKW:** liegen die FUs auf mehreren FOs, entstehen mehrere Lieferungen, je FO ein Vorschlag.
4. **Umplanung:** TM aktualisiert WA-, Lade-, Transportbeginn- und Liefertermin der Auslieferung, wenn der Lieferstatus es zulässt; betrifft die Umplanung die erste oder letzte Stage und verteilt FUs einer Lieferung auf verschiedene FOs, splittet TM die Auslieferung.
5. **Kontrolle:** Anwendungsprotokoll und Zeitstempel in den FUs; Alert bei Fehlern.
:::

# Quellen

- SAP Learning, Kurs S48600, Unit 7, Lektion "Creating Deliveries", gelesen am 10.12.2026.
- U20 Mandant 510: TSTC (/SCMTMS/DLV_BATCH), /SCMTMS/C_TORTY Feld DLV_PROFILE, geprüft am 10.12.2026.

## Karte
Frage: Welche Teilprozesse steuert der Lieferbeleg?
Antwort: Kommissionieren, Verpacken, Laden und Warenausgang buchen; er ist zudem Referenz für Folgebelege wie den Bill of Lading.
Quelle: SAP Learning S48600 U7 L1

## Karte
Frage: Welchen Vorteil hat es, Lieferungen aus TM anzustoßen?
Antwort: Mehrere Aufträge lassen sich in TM zusammen planen und zu einer Lieferung und einem Transport zusammenfassen.
Quelle: SAP Learning S48600 U7 L1

## Karte
Frage: Worauf beruhen die Lieferungsvorschläge aus TM?
Antwort: Auf Terminen und Mengen aus der Planung unter Berücksichtigung von Ressourcenverfügbarkeit und Transportdauern; auch vor der Planung möglich.
Quelle: SAP Learning S48600 U7 L1

## Karte
Frage: Was darf S/4HANA mit TM-Lieferungsvorschlägen tun und was nicht?
Antwort: Weiter splitten ja; Termine ändern oder Vorschläge zusammenfassen nein.
Quelle: SAP Learning S48600 U7 L1

## Karte
Frage: Welche zwei Zeitstempel setzt TM in den Freight Units bei der Lieferungserstellung?
Antwort: Sende-Zeitstempel beim Senden der Vorschläge, Bestätigungs-Zeitstempel bei Eingang der Bestätigung.
Quelle: SAP Learning S48600 U7 L1

## Karte
Frage: Mit welchem Report erzeugt man Lieferungsvorschläge im Hintergrund?
Antwort: /SCMTMS/DLV_BATCH, mit Selektionskriterien oder Selektionsprofil und optional Lieferprofil.
Quelle: SAP Learning S48600 U7 L1; U20 Mandant 510 TSTC

## Karte
Frage: Von wo aus kann man Lieferungen interaktiv aus TM erzeugen?
Antwort: App Delivery Builder, Arbeitsvorräte (OTR, FU, FO, Ocean/Air Freight Booking), Freight-Order-UI, Transportation Cockpit nach der Planung.
Quelle: SAP Learning S48600 U7 L1

## Karte
Frage: Woher nimmt TM Termine und Mengen für Lieferungsvorschläge?
Antwort: Termine aus FO bzw. Freight Booking (ohne Planung aus der FU), Mengen aus der Freight Unit.
Quelle: SAP Learning S48600 U7 L1

## Karte
Frage: Was passiert, wenn die FUs eines Auftrags auf mehreren Freight Orders liegen?
Antwort: TM schlägt mehrere Lieferungen vor; ein Vorschlag enthält nur FUs derselben FO bzw. desselben Bookings.
Quelle: SAP Learning S48600 U7 L1

## Karte
Frage: Welche Merkmale müssen für einen gemeinsamen Lieferungsvorschlag gleich sein?
Antwort: ERP-System (Side-by-Side), Quellort, Zielort, Incoterms, Versandbedingungen, ERP-Belegart, Start- und Zielstopp (wenn geplant).
Quelle: SAP Learning S48600 U7 L1

## Karte
Frage: Welche Termine einer Lieferung kann TM nach Umplanung aktualisieren?
Antwort: WA-Datum, Ladedatum, Transportbeginn und Liefertermin, nur bei Auslieferungen und wenn der Lieferstatus es erlaubt.
Quelle: SAP Learning S48600 U7 L1

## Karte
Frage: Wann ist ein Liefersplit aus TM nötig?
Antwort: Wenn FUs einer Lieferung auf verschiedene FOs verteilt oder nur teilweise zugeordnet sind und die erste oder letzte Stage betroffen ist.
Quelle: SAP Learning S48600 U7 L1
