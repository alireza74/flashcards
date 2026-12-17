---
bereich: SAP TM > Prozess
lektion: P060 Szenario-Training 4: Ausführung
nummer: P060
stufe: 3
quellen: Lektionen P051-P059 (Musterantworten und Karten) mit deren Quellen; keine neuen Fakten
---

# Lernziel

Nach diesem Training kannst du Kundenfragen beantworten, bei denen Lieferungen, Lagerintegration, Transportation Units, ASR, Be- und Entladen, Output Management, Ereignisverfolgung und Abweichungen zusammenspielen. Genau so fragt die Szenario-Prüfung.

# So arbeitest du

Lies jede Kundenfrage und antworte zuerst selbst in 3-5 Punkten. Erst dann die Musterantwort öffnen. Jeder Punkt nennt in Klammern die Lektion, aus der er stammt. Wo du danebenlagst, diese Lektion wiederholen.

Faustregel: **Wer erzeugt die Lieferung? Welches Lager, welche Integration? Welches Ereignis löst was aus? Wer wird wann informiert? Was passiert, wenn es anders kommt als geplant?**

# Szenario 1: Erst planen, dann liefern

:::exam Kundenfrage
"Wir planen in TM und wollen die Lieferungen nachts automatisch erzeugen. Unser automatisiertes EWM-Lager soll erst anfangen, wenn der LKW feststeht. Ein LKW fährt bei uns nur einen Ladeort an, ein Kundenauftrag passt aber oft nicht auf einen LKW."
:::

:::solution Musterantwort
1. **Lieferungen aus TM:** auftragsbasiert planen; TM erzeugt Lieferungsvorschläge, S/4HANA legt die Lieferungen an; nachts Report /SCMTMS/DLV_BATCH mit Selektions- und Lieferprofil (P051).
2. **Auftrag auf mehreren LKW:** liegen die FUs auf mehreren FOs, entstehen mehrere Lieferungen, je FO ein Vorschlag (P051).
3. **Lager wartet:** TU-basierte EWM-Integration; die ODO bleibt gesperrt, bis TM nach Statussetzen den LoadingAppointmentRequest sendet; EWM legt die TU an und entsperrt (P052).
4. **Ein Ladeort pro LKW** passt: Multi-Pick/Multi-Drop wird bei der TU-Integration nicht unterstützt (P052).
5. **Rückmeldung:** Abfahrt in EWM -> LoadingAppointmentNotification, FO auf In Execution (P052).
:::

# Szenario 2: Laden und Entladen am selben Werk

:::exam Kundenfrage
"Unser Werk hat ein EWM-Lager und einen Lagerort nur mit Bestandsführung. Ein LKW lädt Fertigware und bringt Rohmaterial. Der Warenausgang soll bei Ladeende gebucht werden, und die Lieferscheine der Lieferanten kommen als PDF."
:::

:::solution Musterantwort
1. **ASR** statt TU-Integration: eine FO mit EWM- und IM-geführten Lagerorten, Laden und Entladen am selben Ort (P054).
2. **Stammdaten:** ASR am Ort aktivieren, Loading Point als Ort mit Typ 1200, IM-Lagerort mit Platzhalter-Lager (P054).
3. **Torarbeit:** App Load or Unload Freight Orders für EWM- und IM-Lieferungen, WA/WE buchen (P055).
4. **Warenausgang:** Ereignis Loading End am Freight Order Type (GOODS_ISSUE_EVENT); nur FO der ersten Stage, alle kommissionierrelevanten Positionen kommissioniert (P055).
5. **PDF-Lieferscheine:** Intelligent Goods Receipt an der Consignment Order (S/4HANA Cloud Private Edition) (P055).
:::

# Szenario 3: Trailer verfolgen und Papiere drucken

:::exam Kundenfrage
"Unsere Trailer werden von wechselnden Zugmaschinen bewegt. Für jede Straßen-Freight-Order soll beim Sichern automatisch ein Ladedokument entstehen, und wir wollen in unserem eigenen S/4HANA sehen, ob die Transporte pünktlich sind."
:::

:::solution Musterantwort
1. **Trailer Unit:** Trailer ist Bedarf und Kapazität; je Zugmaschinen-Abschnitt eine Road FO als Mover (P053).
2. **Ladedokument:** PPF-Aktionsprofil am FO-Typ (z. B. /SCMTMS/TOR, /SCMTMS/TOR_PRINT_ROAD); Aktionsdefinition mit Verarbeitung beim Sichern; PPF druckt nur gesicherte Daten (P056).
3. **Verfolgung:** Execution Tracking with External Event Management am FO-Typ; SAP EM läuft on-premise, auch auf demselben System (P057).
4. **Event Handler:** Application Object Type am Typ; TM legt je FO einen Event Handler mit erwarteten Ereignissen an (P057).
5. **Pünktlichkeit:** EM vergleicht Ist- mit erwarteten Ereignissen; Alerts bei Abweichung (P057).
:::

# Szenario 4: Schüttgut und Verspätung

:::exam Kundenfrage
"Bei Schüttgut stimmt das Gewicht bei Abholung selten. Fehlt Ware, soll der Rest trotzdem fahren. Verspätet sich ein Transport, sollen die Kunden informiert werden, und unsere Spediteure melden den Status über ihre eigenen Systeme."
:::

:::solution Musterantwort
1. **Abweichung erfassen:** Istwerte im Tab Quantities; Diskrepanzarten mit Toleranzen im Diskrepanzprofil am FO-Typ (P058).
2. **Sperre:** offene Abweichung setzt Ausführungs- und Fakturierungssperre an der FO (P058).
3. **Rest fährt:** betroffene FU ausplanen; Abweichung und Sperre bleiben an der FU (P058).
4. **Spediteure:** Global Track and Trace, Anbindung per Public API oder EDI 213/214 (P059).
5. **Kunden informieren:** Delay aktualisiert die erwartete Ankunftszeit in TM, Event-to-Action-Skript benachrichtigt; alternativ Notify-Funktion von SAP EM (P059, P057).
:::

# Szenario 5: Druck, Warenausgang und Beschädigung

:::exam Kundenfrage
"Das Ladedokument darf nur für nicht stornierte Aufträge gedruckt werden. Der Warenausgang soll bei Ladeende laufen. Wenn beim Laden Beschädigung festgestellt wird, darf der LKW nicht als ladebereit gelten."
:::

:::solution Musterantwort
1. **Nur nicht storniert:** Einplanbedingung der PPF-Aktion (das Warum) (P056).
2. **Zeitpunkt:** Startbedingung bzw. Verarbeitung beim Sichern (das Wann) (P056).
3. **Warenausgang:** Ereignis Loading End am Freight Order Type; nur FO der ersten Stage (P055).
4. **Beschädigung:** andere Abweichung im Tab Discrepancies, mit Foto als Anlage (P058).
5. **Nicht ladebereit:** bei offener Abweichung kein Status Freight Ready for (Un-)Loading (P058).
:::

# Quiz

:::quiz
Frage: Ein LKW soll an einem Werk laden und entladen (Multi-Pick/Multi-Drop). Welche Integration passt?
- [ ] TU-basierte EWM-Integration
- [x] Advanced Shipping and Receiving
- [ ] Stockroom Management
:::

:::quiz
Frage: Der Kunde will kein Cloud-Abo, aber Ereignisverfolgung. Was passt?
- [x] SAP Event Management, auch auf demselben S/4HANA-System
- [ ] SAP Business Network Global Track and Trace
- [ ] Nur Output Management
:::

# Quellen

- Lektionen P051-P059 dieser Reihe mit den dort genannten Quellen (SAP Learning S48600 U7 L1-L5, S4TM2 U8 L1-L6, SAP-Hilfe, U20 Mandant 510).

## Karte
Frage: Wie erzeugt man Lieferungen aus TM nachts automatisch?
Antwort: Report /SCMTMS/DLV_BATCH als Hintergrundjob mit Selektions- und Lieferprofil.
Quelle: P051 (S48600 U7 L1)

## Karte
Frage: Was passiert, wenn die FUs eines Auftrags auf mehreren FOs liegen?
Antwort: Es entstehen mehrere Lieferungen, je FO ein Vorschlag.
Quelle: P051 (S48600 U7 L1)

## Karte
Frage: Wann entsperrt EWM bei TU-basierter Integration die Auslieferung?
Antwort: Wenn TM nach Statussetzen den LoadingAppointmentRequest sendet und EWM die TU angelegt hat.
Quelle: P052 (S48600 U7 L2)

## Karte
Frage: Welche Integration wählt man für Laden und Entladen am selben Werk mit EWM- und IM-Lagerort?
Antwort: Advanced Shipping and Receiving; die TU-Integration unterstützt kein Multi-Pick/Multi-Drop.
Quelle: P052, P054 (S48600 U7 L2, S4TM2 U8 L3)

## Karte
Frage: Welche FO darf den Warenausgang auslösen, und mit welchem Ereignis?
Antwort: Die FO der ersten Stage, z. B. mit Loading End (Feld GOODS_ISSUE_EVENT am FO-Typ).
Quelle: P055 (S48600 U7 L3, U20)

## Karte
Frage: Wie bekommt eine Straßen-FO ihr Ladedokument beim Sichern?
Antwort: PPF-Aktionsprofil am FO-Typ, Aktionsdefinition mit Verarbeitung beim Sichern; das PPF druckt nur gesicherte Daten.
Quelle: P056 (S48600 U7 L4, S4TM2 U8 L4, U20)

## Karte
Frage: Welche PPF-Bedingung verhindert Druck für stornierte Aufträge, welche bestimmt den Zeitpunkt?
Antwort: Einplanbedingung (Warum) bzw. Startbedingung (Wann).
Quelle: P056 (S48600 U7 L4)

## Karte
Frage: Was braucht man, damit TM Event Handler in SAP EM anlegt?
Antwort: Execution Tracking with External Event Management und einen Application Object Type am Belegtyp.
Quelle: P057 (S4TM2 U8 L5, U20)

## Karte
Frage: Wie fährt die Restladung trotz fehlender Ware weiter?
Antwort: Betroffene FU ausplanen; Abweichung und Sperre bleiben an der FU.
Quelle: P058 (S4TM2 U8 L6)

## Karte
Frage: Was verhindert eine offene Abweichung beim Laden?
Antwort: Den Status Freight Ready for (Un-)Loading und den Wareneingang; an der FO besteht Ausführungs- und Fakturierungssperre.
Quelle: P058 (S4TM2 U8 L6)

## Karte
Frage: Wie melden Spediteure Ereignisse an Global Track and Trace, und was bewirkt ein Delay?
Antwort: Per Public API oder EDI 213/214; ein Delay aktualisiert die erwartete Ankunftszeit in TM.
Quelle: P059 (S48600 U7 L5)

## Karte
Frage: SAP EM oder Global Track and Trace - was ist der Hauptunterschied?
Antwort: GTT ist Cloud mit eigener Lizenz; SAP EM gibt es auch on-premise auf demselben S/4HANA-System.
Quelle: P057, P059 (S48600 U7 L5)
