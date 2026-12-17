---
bereich: SAP TM > Prozess
lektion: P058 Discrepancy Management
nummer: P058
stufe: 3
quellen: SAP Learning S4TM2 U8 L6 "Discrepancy Management"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du Mengen- und andere Abweichungen unterscheiden, das Diskrepanzprofil einrichten, Abweichungen in FO, FB und TU erfassen und erklären, welche Sperren entstehen und wie man Abweichungen auflöst.

# Warum Abweichungen

Manchmal kennt man die Ist-Menge vorher nicht genau, z. B. bei Schüttgut. Zu Beginn der Ausführung muss sie erfasst werden; das nennt TM **Discrepancy Handling**. Abweichungen können die Wahl des Fahrzeugs oder die Frachtkosten ändern. Deshalb klärt man sie mit dem Versender, bevor der Transport weitergeht.

Ablauf: Die Mengen stehen im Forwarding Order, daraus entstehen Freight Units, die geplant werden. Bei der Übernahme prüft der Frachtführer Ist- gegen Sollmengen und meldet das dem Spediteur, der die Ist-Mengen in den Positionen der Freight Order erfasst.

| Art | Beispiele |
|---|---|
| **Mengenabweichung** | Menge, Bruttogewicht oder Volumen kleiner oder größer als erwartet; unerwartete Fracht |
| **andere Abweichung** | Fracht beschädigt, Dokumente fehlen, Gefahrgut nicht als solches gekennzeichnet, Verpackung beschädigt, überdimensionale oder hochwertige Fracht, andere Equipment- oder Packstückart |

# Customizing

Transportation Management > Freight Order Management > **Define Discrepancy Profile**:

- **Diskrepanzarten** mit vordefiniertem Ereignis und Unterkategorie; unter den Arten desselben Ereignisses eine **Standardart**; untere und obere **Toleranz**.
- **Diskrepanzprofile** mit Arten je Stoppkategorie; das Profil hängt man an Freight-Order-, Freight-Booking- und Transportation-Unit-Typen.

In U20 liegen die Arten in /SCMTMS/C_DSCTY: Ereignis (ASSOC_EVENT, z. B. GEN_DISCRP oder REPORT_QUANTITY), Standardart, Toleranzen, Unterkategorie und NO_BLOCK (leer = Art führt zu Sperre, X = keine Sperre). Unterkategorien sind u. a. 01 Fehlende Fracht, 02 Unerwartete Fracht, 03 Beschädigte Fracht, 04 Gefahrgut, 09 Unverzollte Ware, 10 Zu klären.

# Erfassen

- Mengenabweichung im Tab **Items** von FO, FB oder TU, Istwerte im Tab **Quantities** der Positionsdetails.
- Andere Abweichung im Tab Items, Details im Tab **Discrepancies** der Positionsdetails; dort auch Anlagen (Spalte Attachments) und Notizen.
- Daten können auch aus **SAP EWM** kommen und automatisch oder manuell übernommen werden.

# Sperren

Solange eine Abweichung offen ist, sperrt TM die folgenden Stufen automatisch:

- **Freight Unit:** weitere Planung und Ausführung gesperrt
- **FO, FB, TU:** Ausführungs- und Fakturierungssperre
- kein Status **Freight Ready for (Un-)Loading**, keine Wareneingangsbuchung, kein Cargo-Receipt-Status

Ein Ankreuzfeld im Beleg verhindert, dass eine Sperre gesetzt wird. Man kann betroffene Freight Units auch aus FO, FB oder TU **ausplanen** (im Beleg oder im Transportation Cockpit): Abweichung und Sperre bleiben an der FU, der Rest der Ladung kann weiter.

# Auflösen

Kundenservice oder Disponent klären mit dem Auftraggeber: Auftragsdaten an die Istdaten anpassen oder eine **Nachlieferung** planen. Hilfen: POWL für Diskrepanzen, Istdaten in den Forwarding Order kopieren, Forwarding Order nach Ausführungsbeginn ändern, manueller FU-Split nach Ausführungsbeginn, manuelle Korrekturen.

| Aktion | erlaubt |
|---|---|
| Resolve | für alle Arten; nicht für Missing Cargo, wenn Quantity Update = Split Predecessor Document |
| Resolve missing cargo (retain FU item / delete FU item) | Missing Cargo, nur wenn Quantity Update = Split Predecessor Document |
| Resolve unexpected cargo (assign FWO item) | nur Unterkategorie Unexpected Cargo |
| Undo Resolve | Status Resolved; bei Missing Cargo nur, wenn Quantity Update nicht Split Predecessor Document ist |

# Quiz

:::quiz
Frage: Welche Sperre setzt eine offene Abweichung an einer Freight Order?
- [ ] Planungssperre
- [x] Ausführungs- und Fakturierungssperre
- [ ] Keine, nur einen Hinweis
:::

:::quiz
Frage: Wo hängt man das Diskrepanzprofil an?
- [x] An Freight-Order-, Freight-Booking- und Transportation-Unit-Typen
- [ ] Am Forwarding Order Type
- [ ] An der Diskrepanzart
:::

:::quiz
Frage: Was passiert, wenn man eine FU mit Abweichung aus der FO ausplant?
- [ ] Die Abweichung wird gelöscht
- [x] Abweichung und Sperre bleiben an der FU, die FO kann weiter
- [ ] Die FO bleibt gesperrt
:::

# Szenario-Übung

:::exam Kundenfrage
"Bei Schüttgut stimmt das Gewicht bei der Abholung fast nie genau. Kleine Abweichungen sollen den Transport nicht aufhalten, größere aber schon, und wir wollen bei fehlender Ware die Rest-Ladung trotzdem losschicken. Beschädigungen sollen mit Foto dokumentiert werden."
:::

:::solution Musterantwort
1. **Profil:** Define Discrepancy Profile; Diskrepanzarten für Mengenabweichung mit unterer und oberer Toleranz; Profil am FO-Typ. Wie TM Abweichungen innerhalb der Toleranz behandelt, beschreibt der Kurs nicht: im System prüfen.
2. **Erfassen:** Istwerte im Tab Quantities der Position; Beschädigung im Tab Discrepancies mit Foto als Anlage.
3. **Sperre:** offene Abweichung setzt Ausführungs- und Fakturierungssperre; Arten, die nicht sperren sollen, entsprechend einstellen (U20: NO_BLOCK).
4. **Rest-Ladung:** betroffene FU aus der FO ausplanen; Abweichung bleibt an der FU, die FO kann weiter.
5. **Klären:** mit dem Auftraggeber Auftragsdaten anpassen oder Nachlieferung planen; Missing Cargo je nach Quantity Update mit Resolve missing cargo auflösen.
:::

# Quellen

- SAP Learning, Kurs S4TM2, Unit 8, Lektion "Discrepancy Management", gelesen am 10.12.2026.
- U20 Mandant 510: /SCMTMS/C_DSCTY, Domänen /SCMTMS/DISCREPANCY_SUBCATEGOR und /SCMTMS/DISCREPANCY_BLOCK, geprüft am 10.12.2026.

## Karte
Frage: Was ist Discrepancy Handling in TM?
Antwort: Das Erfassen der Ist-Mengen bei Ausführungsbeginn, wenn sie von den Sollmengen abweichen, z. B. bei Schüttgut.
Quelle: SAP Learning S4TM2 U8 L6

## Karte
Frage: Warum muss man Abweichungen mit dem Versender klären?
Antwort: Sie können die Wahl des Fahrzeugs oder die Frachtkosten ändern.
Quelle: SAP Learning S4TM2 U8 L6

## Karte
Frage: Welche zwei Arten von Abweichungen unterscheidet TM?
Antwort: Mengenabweichungen (Menge, Gewicht, Volumen, unerwartete Fracht) und andere Abweichungen (z. B. Beschädigung, fehlende Dokumente, falsche Packstückart).
Quelle: SAP Learning S4TM2 U8 L6

## Karte
Frage: Was definiert man in Define Discrepancy Profile?
Antwort: Diskrepanzarten mit Ereignis, Unterkategorie, Standardart und Toleranzen sowie Profile mit Arten je Stoppkategorie.
Quelle: SAP Learning S4TM2 U8 L6

## Karte
Frage: Wo erfasst man eine Mengenabweichung?
Antwort: Im Tab Items von FO, FB oder TU; die Istwerte im Tab Quantities der Positionsdetails.
Quelle: SAP Learning S4TM2 U8 L6

## Karte
Frage: Wo erfasst man andere Abweichungen wie Beschädigung?
Antwort: Im Tab Discrepancies der Positionsdetails, mit Anlagen und Notizen.
Quelle: SAP Learning S4TM2 U8 L6

## Karte
Frage: Welche Sperren setzt eine offene Abweichung?
Antwort: An der FU Planungs- und Ausführungssperre; an FO, FB und TU Ausführungs- und Fakturierungssperre.
Quelle: SAP Learning S4TM2 U8 L6

## Karte
Frage: Was geht bei offener Abweichung außerdem nicht?
Antwort: Status Freight Ready for (Un-)Loading, Wareneingang und Cargo-Receipt-Status.
Quelle: SAP Learning S4TM2 U8 L6

## Karte
Frage: Wie lässt man die restliche Ladung trotz Abweichung weiterfahren?
Antwort: Betroffene FU aus FO, FB oder TU ausplanen; Abweichung und Sperre bleiben an der FU.
Quelle: SAP Learning S4TM2 U8 L6

## Karte
Frage: Wie kann der Kundenservice eine Abweichung lösen?
Antwort: Mit dem Auftraggeber die Auftragsdaten an die Istdaten anpassen oder eine Nachlieferung planen.
Quelle: SAP Learning S4TM2 U8 L6

## Karte
Frage: Wann gibt es Resolve missing cargo (retain/delete FU item)?
Antwort: Nur bei Unterkategorie Missing Cargo, wenn Quantity Update im Profil Split Predecessor Document ist; dann ist normales Resolve nicht möglich.
Quelle: SAP Learning S4TM2 U8 L6

## Karte
Frage: Wo liegen in U20 die Diskrepanzarten und wie steuert man die Sperre?
Antwort: In /SCMTMS/C_DSCTY; Feld NO_BLOCK leer = Art führt zu Sperre, X = keine Sperre.
Quelle: U20 Mandant 510 /SCMTMS/C_DSCTY
