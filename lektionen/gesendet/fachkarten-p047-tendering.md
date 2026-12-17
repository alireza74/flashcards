---
bereich: SAP TM > Prozess
lektion: P047 Ausschreibung (Tendering)
nummer: P047
stufe: 3
quellen: SAP Learning S48600 U6 L7 "Selecting Carriers and Tendering", S4TM2 U7 L1 "Carrier Selection"; SAP-Hilfe 2025 FPS02 "Tendering" (Prozess und Hintergrundfunktion), "Tendering Profile"
---

# Lernziel

Nach dieser Lektion kannst du erklären, wie TM eine FO oder ein Booking bei Carriern ausschreibt, welche Tendering-Arten es gibt, was ein Tendering Profile enthält und wie Carrier antworten.

# Was Tendering ist

Nach der Carrier Selection muss der gewählte Carrier angesprochen werden: **Order Tendering**. Tendering ist ein **Bieterverfahren**: Ein oder mehrere Carrier geben für die Leistung aus der FO ein Angebot ab; der Auftraggeber wählt durch Bewertung der Angebote.

| Art | Inhalt |
|---|---|
| Long-term Tendering | Verträge für längere Zeit (z. B. ein Jahr); gehört zum Strategic Freight Management |
| Short-term Tendering | je Auftrag = **Order Tendering**; Thema dieser Lektion |

# Rollen

- **Transportation Dispatcher:** verantwortet die FO
- **Tendering Manager:** konfiguriert und führt das Tendering aus, holt ein akzeptables Angebot ein
- **Carrier:** gibt das Angebot ab

Bei **einer** FO wählt der Dispatcher manuell oder automatisch; manuell konfiguriert und startet dann der Tendering Manager. Bei **mehreren** FOs nur **automatisches Tendering**.

# Tendering-Arten

| Typ | Ablauf |
|---|---|
| Peer-to-Peer | **nacheinander**: Freight RFQ an einen Carrier, warten auf Freight Quotation (FQ) oder max. Antwortzeit, dann nächster Carrier. Varianten: Response Required, No Response Required |
| Broadcast | **gleichzeitig** an alle vorgewählten Carrier. Varianten: **Best Offer** (nach Ablauf günstigstes akzeptables Angebot) oder **First Acceptable Offer** (erstes akzeptables gewinnt) |

Endet ein Schritt ohne akzeptables Angebot, folgt der nächste konfigurierte Schritt.

**Direct Tendering:** Road FO oder Ocean FB geht **ohne RFQ** direkt an einen Carrier. Er bestätigt oder lehnt ab; lehnt er nicht innerhalb der Frist ab, bekommt er in der Regel den Zuschlag.

:::pitfall
Für Ocean Freight Bookings gibt es nur Direct Tendering.
:::

# Tendering Profile und Tendering Plan

Das **Tendering Profile** enthält die Basisdaten, ist **Voraussetzung für automatisches Tendering** und kann auch beim manuellen Anlegen eines **Tendering Plans** geladen werden. Es kann **mehrstufig** sein, z. B. erst Peer-to-Peer, dann Broadcast.

Inhalt je Schritt:

- Tendering-Typ (die vier Varianten oben)
- Prozessmodus: Freight RFQ Based mit manueller oder automatischer Vergabe (nur FO) oder Direct Tendering
- Carrier (optional) über Strategie: aus der **Ranking-Liste**, aus der Transportation Lane (nur FO), zugeordneter Carrier der FO, manuell
- **relatives Preislimit**, **maximale Antwortdauer**, manuelle Bewertung, Preisdetails, Sichtbarkeit

Profil anlegen: App *Create Tendering Profile* oder einen bestehenden Plan mit *Save as Tendering Profile* sichern. Laden: manuell (*Load*) oder automatisch nach FO-/FB-Typ bzw. Customizing (*Load and Determine*).

# Starten

- **Automatisch aus dem Beleg:** Edit-Bild der FO/FB, Button **Subcontracting > Automatic Tendering**; Status des Subcontracting: **In Tendering**
- **Manuell:** Tendering Manager eintragen, ggf. Profil wählen, Schritte im Plan pflegen (Typ, Antwortzeit, absolutes Preislimit, Carrier ...), erste bzw. alle RFQs veröffentlichen
- **Laufend:** Report **/SCMTMS/TEND_CONT_PROCESS** regelmäßig einplanen
- **Hintergrund ohne Carrier Selection:** **/SCMTMS/TOR_TENDERING_BATCH** (Performance, Speicher): freigegebene FOs auf In Tendering setzen, Plan optional automatisch anlegen, oder aktive Tenderings abbrechen
- **Mit Carrier Selection:** /SCMTMS/TSPS_OPT_BGD (siehe P046)

Voraussetzung: Customizing für FO-/FB-Typ und Tendering sowie ein konsistenter Tendering Plan.

# Wie Carrier antworten

- **E-Mail** (nativ): RFQ per Mail, der Carrier antwortet mit normalem Mail-Client; die Antwort wird per PI zur Quotation. Annehmen, mit Grund ablehnen oder mit Änderungen annehmen.
- **EDI:** Eine Kopie der FO für den Carrier wird gespeichert (was ihm mitgeteilt wurde). RFQ per PI, beim Carrier als Forwarding Quotation; Antwort zurück als Quotation.
- **SAP Business Network Freight Collaboration:** Carrier beantworten RFQs im Webportal oder per API (API braucht eigene Integration); jeder Carrier sieht nur ihm angebotene Ladungen; Zuschläge laufen über das Netzwerk. Vorteil: einmal integrieren statt je Carrier.

Der **Change Controller** kann ein Tendering stoppen, wenn sich die FO stark ändert.

# Quiz

:::quiz
Frage: Was unterscheidet Broadcast Best Offer von First Acceptable Offer?
- [x] Best Offer wählt nach Ablauf der Antwortzeit das günstigste akzeptable Angebot, First Acceptable Offer nimmt das erste akzeptable
- [ ] Best Offer sendet nacheinander, First Acceptable Offer gleichzeitig
- [ ] Es gibt keinen Unterschied in der Vergabe
:::

:::quiz
Frage: Welches Tendering ist für Ocean Freight Bookings möglich?
- [ ] Peer-to-Peer
- [ ] Broadcast Best Offer
- [x] Nur Direct Tendering
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir wollen jede Straßen-FO zuerst unserem Hausspediteur anbieten. Antwortet er nicht in zwei Stunden, sollen fünf weitere Spediteure gleichzeitig bieten, und der günstigste soll gewinnen. Kleine Spediteure haben kein EDI. Und das soll ohne Klicken für alle FOs laufen."
:::

:::solution Musterantwort
1. **Mehrstufiges Tendering Profile:** Schritt 1 Peer-to-Peer an den Hausspediteur, maximale Antwortdauer 2 Stunden; Schritt 2 Broadcast Best Offer an die fünf Spediteure (Carrier z. B. aus der Ranking-Liste).
2. **Ohne EDI:** E-Mail-Tendering (Antwort im Mail-Client) oder SAP Business Network Freight Collaboration (Webportal).
3. **Automatisch:** Profil per Customizing je FO-Typ ermitteln lassen; mehrere FOs gehen nur mit automatischem Tendering; /SCMTMS/TEND_CONT_PROCESS regelmäßig einplanen; Start im Hintergrund über /SCMTMS/TOR_TENDERING_BATCH oder zusammen mit Carrier Selection über /SCMTMS/TSPS_OPT_BGD.
:::

# Quellen

- SAP Learning, Kurs S48600, Unit 6, Lektion "Selecting Carriers and Tendering", gelesen am 10.12.2026.
- SAP Learning, Kurs S4TM2, Unit 7, Lektion "Carrier Selection", gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "Tendering" (zwei Seiten), "Tendering Profile", gelesen am 10.12.2026.

## Karte
Frage: Was ist Tendering in TM?
Antwort: Ein Bieterverfahren: ein oder mehrere Carrier geben ein Angebot für die Leistung der FO ab; der Auftraggeber wählt durch Bewertung.
Quelle: SAP Learning S48600 U6 L7

## Karte
Frage: Was ist Order Tendering, und was gehört zu Strategic Freight Management?
Antwort: Order Tendering = Short-term, je Auftrag. Long-term Tendering (Verträge z. B. für ein Jahr) = Strategic Freight Management.
Quelle: SAP Learning S48600 U6 L7

## Karte
Frage: Welche Rollen hat die Kundenseite im Tendering?
Antwort: Transportation Dispatcher (verantwortet die FO) und Tendering Manager (konfiguriert, führt aus, holt akzeptables Angebot).
Quelle: SAP Learning S48600 U6 L7

## Karte
Frage: Wann muss automatisches Tendering genutzt werden?
Antwort: Wenn mehr als eine FO ausgeschrieben wird.
Quelle: SAP Learning S48600 U6 L7

## Karte
Frage: Wie läuft Peer-to-Peer Tendering?
Antwort: Nacheinander: RFQ an einen Carrier, warten auf Quotation oder max. Antwortzeit, dann nächster Carrier, bis ein akzeptables Angebot kommt.
Quelle: SAP Learning S48600 U6 L7

## Karte
Frage: Welche zwei Varianten hat Broadcast Tendering?
Antwort: Best Offer (nach Ablauf günstigstes akzeptables Angebot) und First Acceptable Offer (erstes akzeptables gewinnt).
Quelle: SAP Learning S48600 U6 L7

## Karte
Frage: Was ist Direct Tendering?
Antwort: Road FO oder Ocean FB geht ohne RFQ direkt an einen Carrier; lehnt er nicht fristgerecht ab, bekommt er in der Regel den Zuschlag.
Quelle: SAP-Hilfe 2025 FPS02 "Tendering"

## Karte
Frage: Was ist ein Tendering Profile?
Antwort: Basisdaten für einen Tendering Plan, Voraussetzung für automatisches Tendering; kann mehrstufig sein (z. B. erst Peer-to-Peer, dann Broadcast).
Quelle: SAP-Hilfe 2025 FPS02 "Tendering Profile"; SAP Learning S48600 U6 L7

## Karte
Frage: Woher kann ein Tendering-Schritt seine Carrier holen?
Antwort: Aus der Ranking-Liste, aus der Transportation Lane (nur FO), vom zugeordneten Carrier der FO oder manuell.
Quelle: SAP-Hilfe 2025 FPS02 "Tendering Profile"

## Karte
Frage: Wie startet man automatisches Tendering aus der FO?
Antwort: Im Edit-Bild Button Subcontracting > Automatic Tendering; das Subcontracting steht dann auf In Tendering.
Quelle: SAP-Hilfe 2025 FPS02 "Tendering"

## Karte
Frage: Welche Reports gehören zum Tendering?
Antwort: /SCMTMS/TEND_CONT_PROCESS (regelmäßig für den automatischen Ablauf), /SCMTMS/TOR_TENDERING_BATCH (Tendering im Hintergrund starten oder stoppen).
Quelle: SAP-Hilfe 2025 FPS02 "Tendering"

## Karte
Frage: Wie kann ein Carrier ohne EDI auf eine RFQ antworten?
Antwort: Per E-Mail mit normalem Mail-Client (Umwandlung per PI in eine Quotation) oder im Webportal von SAP Business Network Freight Collaboration.
Quelle: SAP Learning S48600 U6 L7

## Karte
Frage: Welchen Vorteil hat SAP Business Network für den Verlader?
Antwort: Einmal integrieren statt mit jedem Carrier einzeln; jeder Carrier sieht nur die ihm angebotenen Ladungen.
Quelle: SAP Learning S48600 U6 L7
