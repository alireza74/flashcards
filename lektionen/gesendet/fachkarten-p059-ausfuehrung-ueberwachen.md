---
bereich: SAP TM > Prozess
lektion: P059 Ausführung überwachen
nummer: P059
stufe: 3
quellen: SAP Learning S48600 U7 L5 "Monitoring the Execution of the Freight Documents"; SAP Learning S4TM2 U8 L5 "Track & Trace"
---

# Lernziel

Nach dieser Lektion kannst du die vier Ereignisarten der Ausführungsüberwachung unterscheiden, Management by Exception an einem Beispiel erklären und beschreiben, wie SAP Business Network Global Track and Trace mit TM zusammenarbeitet.

# Ereignisarten

Ein Transport läuft über viele Partner und Systeme. Um ihn zu überwachen, vergleicht man erwartete mit tatsächlichen Ereignissen:

| Ereignisart | Bedeutung |
|---|---|
| **Regular Event** | erwartet und im Zeitfenster eingetreten |
| **Overdue Event** | erwartet, aber außerhalb des Zeitfensters eingetreten; kann Folgeereignisse verschieben |
| **Unexpected Event** | nicht erwartet, z. B. LKW-Panne; kann einen Alert auslösen |
| **Unreported Event** | erwartet, aber nicht gemeldet; nach einem Zeitlimit kann eine Nachricht oder Aktion folgen |

# Management by Exception

Visibility-Prozesse bringen vorkonfigurierten Inhalt für die Transportausführung mit; man überwacht damit z. B. Freight Units, Freight Orders und Freight Bookings.

Beispiel: Beim Laden meldet ERP oder EWM eine Verzögerung. Das löst einen Alert aus, und der Planer passt den Plan an, damit der Container das Schiff noch erreicht. Später zeigen GPS-Daten, dass das Schiff die Hälfte der Strecke noch nicht erreicht hat; der Kundenservice wird informiert und meldet die Verzögerung dem Kunden.

Durch die Alerts muss niemand jeden Auftrag beobachten; das Team kümmert sich um die **Ausnahmen**.

# Global Track and Trace

**SAP Business Network** ist ein Cloud-Dienst, über den Logistikpartner zusammenarbeiten: einmal anbinden, mit vielen verbinden. **Global Track and Trace (GTT)** ist mit S/4HANA TM integriert:

- Objekte wie Kunden- und Bestellaufträge, Freight Units, Tracking Units oder Shipments gehen per **IDoc** an GTT, mit geplanten und Ist-Meilensteinen (Ankunft, Abfahrt, Warenausgang, Wareneingang).
- Logistikdienstleister binden sich per **Public API** oder **EDI 213 und 214** an; optional verteilen **Visibility Provider** (Zusatzlizenz) die Tracking-Anfragen.
- Ereignisse auf Shipment-Ebene werden mit Lieferungen und Aufträgen verknüpft; eine **Impact-Analyse** zeigt Sendungen, die "running late" oder "delayed" sind.
- Regeln erkennen Bedingungen wie Verspätung oder Beschädigung; **Event-to-Action-Skripte** bestimmen Empfänger und Inhalt von Benachrichtigungen oder aktualisieren Backend-Systeme.

Nutzen laut Kurs: Risikominderung durch datenbasierte Entscheidungen, effizientere Abläufe einschließlich Bestandsmanagement, besserer Kundenservice durch schnellere Problemlösung.

| App | Rolle |
|---|---|
| Track Shipment | Transportplaner |
| Monitor Outbound Deliveries | Versand |
| Track Sales Order Fulfillment, Track Purchase Order Fulfillment (inkl. Umlagerungsbestellungen) | Vertrieb, Einkauf |
| Monitor Inbound ASN | Wareneingang |

Wer welche Sendung sieht, steuert die **User Attribute Authorization**. Eigene Felder, Event Types und Event-to-Action-Skripte erweitern die Standard-Apps.

Beispiel Kundenauftrag: Geplante Meilensteine sind Warenausgang und Proof of Delivery (je Benachrichtigung), Qualitätsprüfung (Benachrichtigung, wenn ein KPI nicht erfüllt ist) und Wareneingang (Kundenumfrage). Als Ist-Ereignisse können eine Bestätigung (Kunde benachrichtigen) und eine Verzögerung kommen; die Verzögerung aktualisiert die erwartete Ankunftszeit in TM.

# Quiz

:::quiz
Frage: Ein erwarteter Meilenstein wird nie gemeldet. Welche Ereignisart ist das?
- [ ] Overdue Event
- [ ] Unexpected Event
- [x] Unreported Event
:::

:::quiz
Frage: Wie binden sich Logistikdienstleister an Global Track and Trace an?
- [x] Per Public API oder EDI 213 und 214
- [ ] Nur per IDoc aus S/4HANA
- [ ] Über PPF-Aktionen
:::

# Szenario-Übung

:::exam Kundenfrage
"Unsere Vertriebsleute wollen sehen, wo die Ware zu ihren Kundenaufträgen gerade ist, und unsere Spediteure sollen den Status melden, ohne in unser S/4HANA zu kommen. Bei Verspätung soll die Ankunftszeit in TM automatisch angepasst werden und der Kunde eine Nachricht bekommen."
:::

:::solution Musterantwort
1. **Lösung:** SAP Business Network Global Track and Trace (Cloud, eigene Lizenz), integriert mit S/4HANA TM.
2. **Vertrieb:** App Track Sales Order Fulfillment; Sichtbarkeit über User Attribute Authorization.
3. **Spediteure:** Anbindung per Public API oder EDI 213/214, optional über Visibility Provider.
4. **Verspätung:** Ist-Ereignis Delay aktualisiert die erwartete Ankunftszeit in TM; Event-to-Action-Skript benachrichtigt den Kunden.
5. **Ausnahmen:** Impact-Analyse zeigt Sendungen "running late"/"delayed"; das Team arbeitet nur die Ausnahmen ab.
:::

# Quellen

- SAP Learning, Kurs S48600, Unit 7, Lektion "Monitoring the Execution of the Freight Documents", gelesen am 10.12.2026.
- SAP Learning, Kurs S4TM2, Unit 8, Lektion "Track & Trace", gelesen am 10.12.2026.

## Karte
Frage: Was ist ein Overdue Event?
Antwort: Ein erwartetes Ereignis, das außerhalb des geplanten Zeitfensters eintritt; es kann Folgeereignisse verschieben.
Quelle: SAP Learning S48600 U7 L5

## Karte
Frage: Was ist ein Unexpected Event?
Antwort: Ein nicht erwartetes Ereignis, z. B. eine LKW-Panne; es kann einen Alert auslösen.
Quelle: SAP Learning S48600 U7 L5

## Karte
Frage: Was ist ein Unreported Event?
Antwort: Ein erwartetes Ereignis, das nicht gemeldet wird; nach einem Zeitlimit kann eine Nachricht oder Aktion folgen.
Quelle: SAP Learning S48600 U7 L5

## Karte
Frage: Was bedeutet Management by Exception bei der Ausführung?
Antwort: Alerts melden Abweichungen, sodass das Team nicht jeden Auftrag beobachtet, sondern nur Ausnahmen bearbeitet.
Quelle: SAP Learning S48600 U7 L5

## Karte
Frage: Wie kommen TM-Objekte zu Global Track and Trace?
Antwort: Per IDoc, mit geplanten und Ist-Meilensteinen wie Ankunft, Abfahrt, Warenausgang, Wareneingang.
Quelle: SAP Learning S48600 U7 L5

## Karte
Frage: Wie melden Logistikdienstleister Ereignisse an Global Track and Trace?
Antwort: Per Public API oder EDI 213 und 214, optional über Visibility Provider.
Quelle: SAP Learning S48600 U7 L5

## Karte
Frage: Wozu dient die Impact-Analyse in Global Track and Trace?
Antwort: Sie zeigt Sendungen, die "running late" oder "delayed" sind, verknüpft mit Lieferungen und Aufträgen.
Quelle: SAP Learning S48600 U7 L5

## Karte
Frage: Was steuern Event-to-Action-Skripte?
Antwort: Empfänger und Inhalt von Benachrichtigungen bzw. Folgeaktionen wie Backend-Updates.
Quelle: SAP Learning S48600 U7 L5, S4TM2 U8 L5

## Karte
Frage: Welche GTT-App nutzt der Transportplaner, welche der Wareneingang?
Antwort: Track Shipment bzw. Monitor Inbound ASN.
Quelle: SAP Learning S48600 U7 L5

## Karte
Frage: Was steuert die User Attribute Authorization in GTT?
Antwort: Wer welche Sendung bzw. welchen verfolgten Prozess sehen darf.
Quelle: SAP Learning S48600 U7 L5

## Karte
Frage: Was passiert im GTT-Beispiel bei einem Ist-Ereignis Delay?
Antwort: Die erwartete Ankunftszeit in S/4HANA TM wird aktualisiert.
Quelle: SAP Learning S48600 U7 L5

## Karte
Frage: Welche drei Nutzen nennt der Kurs für Global Track and Trace?
Antwort: Risikominderung durch datenbasierte Entscheidungen, effizientere Abläufe inkl. Bestandsmanagement, besserer Kundenservice durch schnellere Problemlösung.
Quelle: SAP Learning S48600 U7 L5
