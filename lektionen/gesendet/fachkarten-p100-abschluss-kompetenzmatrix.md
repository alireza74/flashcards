---
bereich: SAP TM > Prozess
lektion: P100 Abschluss: Kompetenzmatrix
nummer: P100
stufe: 3
quellen: Lernziele, Musterantworten und Karten der Lektionen P001-P099 mit deren Quellen; keine neuen Fakten
---

# Lernziel

Zum Abschluss der Spur P prüfst du mit der Kompetenzmatrix selbst, was du einem Kunden sicher erklären kannst und wo noch eine Lücke ist. Die Karten fassen den Weg durch TM noch einmal als Ganzes zusammen.

# Das Gesamtbild

```diagram
Kundenauftrag, Bestellung, Lieferung : Bedarf
> Freight Unit, im embedded TM direkt
Planung : Transportation Cockpit, VSR
> Frachtbeleg
Freight Order : Straße, Schiene | Freight Booking : See, Luft
Ausführung : Status manuell, SAP EM, GTT
> Kosten aus dem Frachtbeleg
Freight Settlement Document
> Buchung nach MM
PO und SES : Rechnungsprüfung MIRO
```

Dahinter stehen die 5 Stufen des TM-Prozesses (P003): Bedarfs- und Auftragsmanagement, Transportplanung, Transportausführung, Frachtkosten und Abrechnung, Analytics und Collaboration.

# Kompetenzmatrix

Bewerte jede Zeile ehrlich: **sicher** (ich kann es einem Kunden erklären und begründen), **unsicher** (ich kenne die Begriffe, aber nicht das Warum) oder **Lücke**. Für jede Zeile mit "unsicher" oder "Lücke" die Lektionen lesen und die genannte Übung ohne Musterantwort lösen.

| Kompetenz | Lektionen | Übung |
|---|---|---|
| TM einordnen: Basic Shipping, Advanced TM, embedded | P001-P004 | P098 A1 |
| Apps, Rollen, Arbeitsvorräte | P005-P006 | P021 |
| Stammdaten: Geschäftspartner, Material, Frachtführer | P007-P010 | P097 A1 |
| Transportnetz: Lokationen, Zonen, Lanes, Routen, Fahrpläne | P011-P015 | P021, P096 S1 |
| Ressourcen, Bedingungen, Inkompatibilitäten | P016-P020 | P021, P099 |
| Transportrelevanz, Integration auftrags-/lieferbasiert | P022-P023 | P032, P097 A1 |
| Freight Units, FUB-Regeln, Verpackung | P024-P028 | P032, P097 A2 |
| Lieferungen aus TM, Change Controller | P029-P030 | P098 A2 |
| Transportbelege und Planungsprofile | P031-P036 | P050, P096 S2 |
| Cockpit, interaktiv planen, Terminierung | P037-P040 | P050 |
| VSR-Optimierer, Hubs, Ladeplanung | P041-P044 | P097 A2, P098 A3 |
| Freight Booking, Carrier Selection, Tendering, Service Orders, Short-Cut | P045-P049 | P096, P097 A3 |
| Lieferungen, Lager, TU, ASR, Be- und Entladen | P051-P055 | P060, P097 A4 |
| Output, Track and Trace, Abweichungen, Überwachung | P056-P059 | P060, P098 A4 |
| Kosten-Stammdaten: Skalen, Charge Types, Ratentabellen | P061-P066 | P074, P098 A5 |
| Kalkulationsblatt, Vereinbarung, Customizing, Findung | P067-P071 | P074, P097 A5 |
| Sonderkosten, Kosten im Frachtbeleg | P072-P075 | P074 |
| Abrechnung: FSD, MM, Rechnungsprüfung, Korrektur | P076-P079 | P097 A6, P096 S5 |
| Kostenverteilung, Weiterberechnung an SD | P080-P082 | P098 A6 |
| Strategischer Frachteinkauf | P083-P086 | P098 A7 |
| LSP-Prozess | P087 | P088 |
| Customizing-Landkarte, Organisation, Analytics | P089-P091 | Szenario-Übungen der Lektionen |
| Fallstudien Outbound, Inbound, See/Luft | P094-P096 | P096 |

:::important Vor der Anmeldung zur Prüfung
Prüfungsformat, Dauer und Anmeldung stehen in dieser Lektion bewusst nicht: Sie können sich ändern. Lies sie vor der Anmeldung auf der offiziellen SAP-Seite der Zertifizierung nach.
:::

# Quiz

:::quiz
Frage: Welche Belege sind in TM Bedarf und Kapazität zugleich?
- [ ] Freight Order und Freight Booking
- [x] Container Unit und Trailer Unit
- [ ] Freight Unit und Service Order
Erklärung: P031, P053 - für die Freight Units darin sind sie Kapazität, selbst müssen sie transportiert werden.
:::

:::quiz
Frage: Woraus entstehen im embedded TM die Freight Units?
- [ ] Aus OTR und DTR
- [x] Direkt aus Aufträgen und Lieferungen
- [ ] Aus der Forwarding Order
Erklärung: P004 - OTR/DTR gibt es im dezentralen TM; die Forwarding Order ist die Quelle beim LSP.
:::

# Quellen

- Lektionen P001-P099 mit deren Quellen: SAP Learning S48600, S4TM2, S4TM3; SAP-Hilfe S/4HANA 2025 FPS02; U20 Mandant 510.

## Karte
Frage: Welcher Hauptbeleg gehört zu welcher Stufe des TM-Prozesses (4 Stufen ohne Analytics)?
Antwort:
- Bedarf: Freight Unit
- Planung: Freight Order oder Freight Booking
- Ausführung: Status am Frachtbeleg, manuell oder per SAP EM / GTT
- Abrechnung: Freight Settlement Document
Quelle: P003 (S48600 U1 L1), P004 (SAP-Hilfe "Freight Settlement Document")

## Karte
Frage: In welcher Reihenfolge entstehen die Belege bei auftragsbasierter Integration im embedded TM bis zur Rechnungsprüfung?
Antwort:
1. Kundenauftrag
2. Freight Unit (direkt, ohne OTR)
3. Freight Order
4. Lieferung, von TM nach dem Planungsergebnis erzeugt
5. Freight Settlement Document
6. PO und SES in MM, Rechnungsprüfung in `MIRO`
Quelle: P003 (S48600 U1 L1), P004 (SAP-Hilfe "Integration with Transportation Management"), P076 (S4TM3 U4 L1)

## Karte
Frage: Welche TM-Belege sind Bedarf, welche Kapazität, welche beides?
Antwort:
- Bedarf: Freight Unit
- Kapazität: Freight Order, Freight Booking
- beides: Container Unit, Trailer Unit
Quelle: P031 (S48600 U6 L1), P053 (S4TM2 U8 L1)

## Karte
Frage: Woher kommt der Transportbedarf beim Verlader im embedded TM, woher beim Logistikdienstleister?
Antwort:
- Verlader: direkt aus SD-, MM- und LE-Belegen
- LSP: Forwarding Order und Forwarding Quotation
Quelle: P003 (S48600 U1 L1), P004 (S4TM2 U1 L1)

## Karte
Frage: Auf welche 3 Arten wählt TM einen Frachtführer aus, und was gilt davon für Freight Bookings?
Antwort: Manuell, mit Optimierung, per Tendering; für Freight Bookings kein Tendering, nur Carrier Selection.
Quelle: P003 (S48600 U1 L1), P034 (S4TM2 U4 L1)

## Karte
Frage: Welche 2 Profile braucht jede Planung, und was legen sie fest?
Antwort:
- Selektionsprofil: was geplant wird
- Planungsprofil: wie geplant wird
Quelle: P033 (S48600 U6 L2, S4TM2 U4 L1)

## Karte
Frage: Wie hängen die Stammdaten der Kostenberechnung zusammen?
Antwort: Freight Agreement -> Calculation Sheets -> Charge Types -> Rate Tables -> Scales.
Quelle: P061 (S48600 U8 L1, S4TM3 U1 L1)

## Karte
Frage: Wohin gehen beim Buchen eines FSD mit Kostenverteilung die Gesamtkosten, wohin die verteilten Kosten?
Antwort:
- Gesamtkosten: nach MM (PO und SES)
- verteilte Kosten: an LO Settlement Management, weiter an CO/CO-PA oder Materialbewertung
Quelle: P080 (S48600 U8 L4, S4TM3 U5 L1)

## Karte
Frage: Auf welcher Ebene verteilt TM Frachtkosten, damit die SD-Faktura sie an den Kunden weiterberechnen kann?
Antwort: Auf die Lieferpositionen.
Quelle: P082 (S4TM3 U5 L3)

## Karte
Frage: Was ist das Ergebnis des Strategic Freight Procurement, und wo wird es in TM genutzt?
Antwort: Freight Agreements; sie sind die Grundlage der Kostenberechnung in den Frachtbelegen.
Quelle: P083 (S4TM3 U6 L1), P061 (S4TM3 U1 L1)
