---
bereich: SAP TM > Prozess
lektion: P031 Transportbelege: Freight Order, Freight Booking, Service Order
nummer: P031
stufe: 2
quellen: SAP Learning S48600 U6 L1 "Defining Transportation Documents"; SAP-Hilfe S/4HANA 2025 FPS02 "Freight Order", "Freight Booking", "Service Order"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du die Belege der Planung nach Bedarf und Kapazität einordnen, Freight Order, Freight Booking und Service Order voneinander abgrenzen und sagen, wo ihre Belegarten eingestellt werden.

# Bedarf und Kapazität

Planung heißt in TM: **Bedarfe** auf **Kapazitäten** legen. Bedarfsbelege und ihre Stufen werden Kapazitätsbelegen zugeordnet; ein Kapazitätsbeleg kann eine oder mehrere Bedarfsstufen transportieren.

| Beleg | Rolle |
|---|---|
| Freight Unit | reiner Bedarf, verbraucht Kapazität; wird über die ganze Transportkette nicht aufgeteilt |
| Package Unit | Bedarfe, die in denselben Packstücken reisen (Palette, Karton) |
| Consignment Order | logische Gruppe von Bedarfen mit gleicher Quelle und gleichem Ziel, nur eine Stufe, keine physische Kapazität |
| Container Unit | Bedarf in einem Container; für die Freight Unit eine Kapazität, selbst aber Bedarf |
| Trailer Unit, Railcar Unit | Trailer- bzw. Waggonbedarf auf Road bzw. Rail Freight Order |
| Freight Order (Road, Rail) | reine Kapazität: Bewegungen von LKW und Lokomotiven |
| Freight Booking (Ocean, Air) | reine Kapazität: untervergebene Bewegung von Schiffen und Flugzeugen |

Reine Kapazitätsbelege und Consignment Orders können untervergeben werden und sind die Grundlage der Ausführung. Man kann sie auch vorab anlegen, um Kapazität eines Frachtführers zu reservieren, und später Bedarfe zuordnen.

:::important
Ohne Freight Order oder Freight Booking wird nichts transportiert. Umgekehrt kann eine Freight Order ohne zugeordnete Freight Unit existieren: das ist eine **Leerfahrt**.
:::

Consignment Orders lassen sich allen Kapazitätsbelegen zuordnen, **außer** Ocean und Air Freight Bookings.

Beispiel Container China -> Europa: Die Container Unit hat drei Stufen: Vorlauf auf einer Road Freight Order in China, Hauptlauf auf einem Ocean Freight Booking, Nachlauf auf einer Road Freight Order in Europa.

# Stufen kommen vor dem Beleg

Freight Orders und Bookings entstehen, wenn Freight Units geplant und auf Kapazität konsolidiert werden. Vorher müssen die **Stufen** auf Freight-Unit-Ebene stehen, denn jede Freight Order bezieht sich auf eine Stufe der aufgeteilten Kette.

Beispiel Deutschland -> USA:
1. Vorlauf: Quelle -> Ladehafen (PoL)
2. Hauptlauf: Ladehafen -> Löschhafen (PoD)
3. Nachlauf: Löschhafen -> Ziel

Jede Stufe kann einen eigenen Beleg bekommen und an einen anderen Frachtführer gehen.

# Freight Order

Laut SAP-Hilfe ein Auftrag, dessen Ausführung ein Frachtführer oder der Verlader plant. Sie enthält den Plan (wann welche Freight Units auf welches Fahrzeug), geplante Abfahrtszeiten und Ausführungsdaten. Einsatz vor allem für **Straße** (Road Freight Order) und **Schiene** (Rail Freight Order).

- Einstellungen in der **Freight Order Type**: Customizing TM > Freight Order Management > Freight Order > Define Freight Order Types.
- Untervergabe direkt an einen Frachtführer oder erst per Tendering; Carrier Selection und Ladeplanung möglich; Reaktion auf Änderungen über den Change Controller (P030).
- Besonderheiten: Fahrer, einmalige Lokationen und Adressen auf Stufenebene, Frachtvereinbarung für die Kostenberechnung, Ereignisse direkt melden, bei Road Freight Orders CO2-Emissionen je Stufe, Kommunikationshistorie mit dem Frachtführer.

# Freight Booking

Ein Auftrag, dessen Ausführung ein Frachtführer plant, z. B. eine Reederei, mit festen Abfahrtszeiten des Schiffs. Mit dem Freight Booking **reserviert** man Frachtraum auf Schiff oder Flugzeug; zugleich ist es der Beleg für die Ausführung.

- Einstellungen in der **Freight Booking Type**, dort auch die Verkehrsart (z. B. Luft): Customizing TM > Freight Order Management > Freight Booking > Define Freight Booking Types.
- Eigene Oberflächen für Ocean und Air Freight Bookings. Die Registerkarte Stages gibt es nur beim Ocean Freight Booking; dort sind zusätzliche Vor- und Nachlaufstufen möglich, aber kein Multi-Pick-up.

# Service Order

Ein Auftrag für **Leistungen**, entweder zu einzelnen Positionen (z. B. Container reinigen oder begasen) oder zum ganzen Beleg (z. B. Zollabfertigung für ein Freight Booking). Damit erfasst man die Leistung, berechnet Kosten und legt nach der Ausführung Abrechnungsbelege an.

Anlage auf zwei Wegen:
- aus einer Freight Order, einem Freight Booking oder deren Positionen,
- **stand-alone** über eine Service Order Type ("Create Service Order").

Customizing:
- Freight Order Management > Service Order > Define Service Order Types (erlaubte Service Item Types, Kategorie Service)
- Freight Order Management > Define Item Types for Freight Order Management (erlaubte Service Types je Item Type)
- Basic Functions > General Settings > Define Service Types

:::pitfall
Wählt man einen Service Type, der für den Item Type nicht erlaubt ist, gibt das System nur eine **Warnung**, keinen Fehler.
:::

# In U20: eine Tabelle für alle Belegarten

Die Belegkategorie steht in der Domäne `/SCMTMS/TOR_CATEGORY`: `TO` Freight Order, `BO` Freight Booking, `SO` Service Order, `FU` Freight Unit, `TU` Transportation Unit, `TC` Kopie für Tendering. Alle Belegarten liegen in `/SCMTMS/C_TORTY`, Feld `CAT`. In U20 510 z. B. die Booking-Arten `BAIR`, `BSEA`, `BODS`, `ZFB1` und die Service-Order-Art `SOR1`.

# Quiz

:::quiz
Frage: Welcher Beleg ist reiner Bedarf?
- [x] Freight Unit
- [ ] Freight Order
- [ ] Freight Booking
:::

:::quiz
Frage: Welchen Belegen kann man eine Consignment Order nicht zuordnen?
- [ ] Road Freight Orders
- [ ] Rail Freight Orders
- [x] Ocean und Air Freight Bookings
:::

:::quiz
Frage: Wozu dient eine Service Order?
- [ ] zum Reservieren von Frachtraum auf einem Schiff
- [x] zum Erfassen, Berechnen und Abrechnen von Leistungen wie Containerreinigung oder Zollabfertigung
- [ ] zum Gruppieren von Bedarfen mit gleicher Quelle und gleichem Ziel
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir verschiffen Container von Hamburg nach New York. Den Hauptlauf buchen wir bei einer Reederei schon Wochen vorher, Vor- und Nachlauf fahren LKW-Unternehmer. Im Hafen lassen wir die Container begasen und vom Zoll abfertigen, das soll abgerechnet werden. Welche TM-Belege brauchen wir?"
:::

:::solution Musterantwort
1. **Stufen** zuerst auf Freight-Unit-Ebene planen: Vorlauf zum Ladehafen, Hauptlauf Ladehafen -> Löschhafen, Nachlauf zum Ziel.
2. **Hauptlauf:** Ocean Freight Booking (Belegart mit Verkehrsart See, Define Freight Booking Types); kann vorab angelegt werden, um Frachtraum zu reservieren, Bedarfe werden später zugeordnet.
3. **Vor- und Nachlauf:** je eine Road Freight Order (Define Freight Order Types), untervergeben an den LKW-Unternehmer, direkt oder per Tendering.
4. **Container:** Container Unit; sie trägt die Freight Units und hat selbst drei Stufen auf den drei Kapazitätsbelegen.
5. **Begasen, Zoll:** Service Order, aus dem Freight Booking oder seinen Positionen angelegt; berechnet die Kosten und führt nach der Ausführung zur Abrechnung.
:::

# Quellen

- SAP Learning, Kurs S48600 "Exploring Business Processes in SAP S/4HANA, Transportation Management", Unit 6, Lektion "Defining Transportation Documents", gelesen am 05.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, "Freight Order", "Freight Booking", "Service Order", gelesen am 05.12.2026.
- U20 Mandant 510: Domäne `/SCMTMS/TOR_CATEGORY`, Tabelle `/SCMTMS/C_TORTY`, gelesen am 05.12.2026.

## Karte
Frage: Welche Belege sind in TM reine Kapazität, welcher ist reiner Bedarf?
Antwort: Freight Order und Freight Booking sind reine Kapazität, die Freight Unit ist reiner Bedarf.
Quelle: SAP Learning S48600 U6 L1

## Karte
Frage: Was ist eine Consignment Order?
Antwort: Logische Gruppe von Bedarfen mit gleicher Quelle und gleichem Ziel, nur eine Stufe, keine physische Kapazität; oft für Kommunikation (Lieferavis), auch zur Untervergabe.
Quelle: SAP Learning S48600 U6 L1

## Karte
Frage: Warum ist eine Container Unit Bedarf und Kapazität zugleich?
Antwort: Für die Freight Units darin ist sie Kapazität, selbst muss sie aber transportiert werden (Bedarf).
Quelle: SAP Learning S48600 U6 L1

## Karte
Frage: Was ist eine Freight Order ohne zugeordnete Freight Unit?
Antwort: Eine Leerfahrt.
Quelle: SAP Learning S48600 U6 L1

## Karte
Frage: Welchen Kapazitätsbelegen kann man Consignment Orders nicht zuordnen?
Antwort: Ocean und Air Freight Bookings.
Quelle: SAP Learning S48600 U6 L1

## Karte
Frage: Warum müssen die Stufen vor der Freight Order geplant sein?
Antwort: Weil sich jede Freight Order auf eine Stufe der aufgeteilten Transportkette der Freight Unit bezieht.
Quelle: SAP Learning S48600 U6 L1

## Karte
Frage: Für welche Verkehrsträger nutzt man Freight Orders, für welche Freight Bookings?
Antwort: Freight Order: Straße und Schiene. Freight Booking: See und Luft.
Quelle: SAP-Hilfe 2025 FPS02 "Freight Order", "Freight Booking"; S48600 U6 L1

## Karte
Frage: Wo stellt man Freight-Order-Arten ein?
Antwort: Customizing TM > Freight Order Management > Freight Order > Define Freight Order Types.
Quelle: SAP-Hilfe 2025 FPS02 "Freight Order"

## Karte
Frage: Wozu dient ein Freight Booking, und wo legt man seine Verkehrsart fest?
Antwort: Zum Reservieren von Frachtraum auf Schiff oder Flugzeug, zugleich Ausführungsbeleg; Verkehrsart in der Freight Booking Type (Define Freight Booking Types).
Quelle: SAP-Hilfe 2025 FPS02 "Freight Booking"

## Karte
Frage: Bei welchem Booking gibt es die Registerkarte Stages?
Antwort: Nur beim Ocean Freight Booking.
Quelle: SAP-Hilfe 2025 FPS02 "Freight Booking"

## Karte
Frage: Wozu dient eine Service Order, mit Beispielen?
Antwort: Für Leistungen zu Positionen (Container reinigen, begasen) oder zum ganzen Beleg (Zollabfertigung): erfassen, Kosten berechnen, abrechnen.
Quelle: SAP-Hilfe 2025 FPS02 "Service Order"

## Karte
Frage: Auf welchen zwei Wegen legt man eine Service Order an?
Antwort: Aus Freight Order, Freight Booking oder deren Positionen, oder stand-alone über eine Service Order Type.
Quelle: SAP-Hilfe 2025 FPS02 "Service Order"

## Karte
Frage: Was passiert, wenn man einen für den Item Type nicht erlaubten Service Type wählt?
Antwort: Das System gibt eine Warnung aus.
Quelle: SAP-Hilfe 2025 FPS02 "Service Order"

## Karte
Frage: Welche Kategorien kennt die Domäne /SCMTMS/TOR_CATEGORY?
Antwort: TO Freight Order, BO Freight Booking, SO Service Order, FU Freight Unit, TU Transportation Unit, TC Kopie für Tendering.
Quelle: U20 510, Domäne /SCMTMS/TOR_CATEGORY
