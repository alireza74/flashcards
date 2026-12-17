---
bereich: SAP TM > Prozess
lektion: P048 Service Orders
nummer: P048
stufe: 3
quellen: SAP Learning S48600 U6 L8 "Creating Service Orders"; SAP-Hilfe 2025 FPS02 "Creating Service Orders", "Creation and Editing of Service Orders"
---

# Lernziel

Nach dieser Lektion kannst du entscheiden, wann eine Zusatzleistung als Service Item und wann als Service Order abgebildet wird, wie man Service Orders anlegt und was im Customizing dafür nötig ist.

# Zusatzleistungen im Transport

Zu Positionen einer FO oder eines Freight Bookings fallen oft Leistungen an, z. B. **Container reinigen**, **begasen**, Sicherheitsleistungen oder Dokumentation. Entscheidend ist, **wer** die Leistung ausführt:

| Wer führt aus | Abbildung |
|---|---|
| derselbe Carrier, an den der Frachtbeleg vergeben ist | **Service Item** im Frachtbeleg |
| ein Dritter | eigene **Service Order** |

**Service Items** hängen auf der passenden Ebene der Positionshierarchie: eine Begasung unter dem Container, ein Etikettieren auf Paket- oder Produktebene.

# Wozu die Service Order

Die Service Order dient dazu, Leistungen eines **Dritten** zu erfassen und zu verfolgen, **Kosten zu berechnen** und die **Abrechnung** zu ermöglichen, für einzelne Positionen oder für den ganzen Frachtbeleg.

Inhalt:

- Service Provider, Service Order Type, Status
- Positionen: Link auf FB/FO und IDs der Ursprungspositionen (nur wenn aus einem Beleg angelegt), **Ort und Zeitraum** der Leistung
- Belegfluss (Vorgänger, Nachfolger)

# Anlegen

**Aus dem Frachtbeleg** (FB oder FO):

- ganzes Booking: Button **Create Service Order** oben im Booking
- einzelne Positionen: im Tab **Items** markieren und dort Create Service Order
- Service Items ohne Bezug: Aktion **Add Service**, ohne eine Position zu markieren

:::pitfall
Eine gemeinsame Service Order für das Booking und zugleich einzelne seiner Positionen geht nicht.
:::

**Standalone**, ohne Bezug zu einem Frachtbeleg: App **Create Service Order**, Service Order Type angeben.

Das System zieht laut Customizing Service Order Type, Einkaufsorganisation und -typ sowie die Nummer. Beim Anlegen aus einem Booking legt es je Booking bzw. Position ein leeres Service Item an.

# Ablauf

1. Service Provider und Leistungen eintragen; welche Leistungen möglich sind, steuern die im Customizing zugeordneten Service Types
2. Ort und Zeit je Leistung
3. Kosten berechnen, Kosten verteilen
4. prüfen, sichern, Provider informieren (Output Management)
5. nach Ausführung **Freight Settlement Document** anlegen: Basis für die Prüfung der Rechnung des Providers

Wird das Freight Booking **storniert**, storniert das System alle zugehörigen Service Orders.

# Anzeigen und bearbeiten

- Tab **Service Orders** in FB/FO: alle Service Orders zum Beleg und zu seinen Positionen
- im Tab Items, Bereich Details: Service Orders der gewählten Position
- Apps **Service Orders** und **Edit Service Order**

# Customizing

- **Service Types** (z. B. Zollabfertigung, Containerreinigung, Siegelprüfung): *Basic Functions > General Settings > Define Service Types*
- *Freight Order Management > Service Order*: **Service Order Types** mit Default-Typ; welche Services für FB/FO und deren Positionen erlaubt sind
- Default-Service-Order-Typ auch im **Freight Booking Type** bzw. **Freight Order Type** zuordenbar

**Kostenverteilung:** Ein LSP kann verteilte Kosten aus der Service Order mit externen Kunden und internen Organisationen abrechnen, wenn das Service Item eine logistische Position aus einer ERP-Position oder Forwarding Order referenziert.

# Quiz

:::quiz
Frage: Ein Dritter soll einen Container begasen. Wie bildet man das ab?
- [ ] Service Item im Freight Booking
- [x] Eigene Service Order
- [ ] Zusätzliche Stage im Booking
:::

:::quiz
Frage: Was passiert mit Service Orders, wenn das Freight Booking storniert wird?
- [x] Das System storniert sie automatisch
- [ ] Sie bleiben offen und müssen manuell storniert werden
- [ ] Sie werden zu Standalone-Service-Orders
:::

# Szenario-Übung

:::exam Kundenfrage
"Bei unseren Seefracht-Bookings lassen wir Container im Hafen von einer Fremdfirma reinigen, und deren Rechnung wollen wir prüfen. Die Etiketten klebt dagegen der Reeder selbst. Manchmal beauftragen wir die Reinigungsfirma auch ohne Bezug zu einem Booking."
:::

:::solution Musterantwort
1. **Reinigung durch Dritte:** Service Order aus dem Booking, im Tab Items die Container markieren und Create Service Order; Service Provider, Ort und Zeit eintragen, Kosten berechnen, Provider per Output informieren.
2. **Rechnung prüfen:** nach Ausführung Freight Settlement Document zur Service Order als Basis der Rechnungsprüfung.
3. **Etiketten vom Reeder:** Service Item im Booking auf Paket- oder Produktebene, kein eigener Beleg.
4. **Ohne Booking:** Standalone-Service-Order über die App Create Service Order.
5. **Customizing:** Service Type Containerreinigung (Define Service Types), Service Order Type mit Default, erlaubte Services je Booking/Position; Default-Typ im Freight Booking Type.
:::

# Quellen

- SAP Learning, Kurs S48600, Unit 6, Lektion "Creating Service Orders", gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "Creating Service Orders", gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "Creation and Editing of Service Orders", gelesen am 10.12.2026.

## Karte
Frage: Wann Service Item, wann Service Order?
Antwort: Service Item, wenn der Carrier des Frachtbelegs die Leistung ausführt; Service Order, wenn ein Dritter sie ausführt.
Quelle: SAP Learning S48600 U6 L8

## Karte
Frage: Wo hängt ein Service Item in der Positionshierarchie?
Antwort: Auf der Ebene, auf die sich die Leistung bezieht: z. B. Begasung unter dem Container, Etikettieren auf Paket- oder Produktebene.
Quelle: SAP Learning S48600 U6 L8

## Karte
Frage: Wozu dient eine Service Order?
Antwort: Leistungen eines Dritten zu Positionen oder zum ganzen Frachtbeleg erfassen, verfolgen, Kosten berechnen und abrechnen.
Quelle: SAP Learning S48600 U6 L8

## Karte
Frage: Auf welche zwei Arten legt man Service Orders an?
Antwort: Aus dem Frachtbeleg bzw. seinen Positionen, oder standalone ohne Bezug (App Create Service Order mit Service Order Type).
Quelle: SAP Learning S48600 U6 L8; SAP-Hilfe 2025 FPS02 "Creation and Editing of Service Orders"

## Karte
Frage: Wie legt man eine Service Order für einzelne Positionen eines Bookings an?
Antwort: Im Tab Items die Positionen markieren und dort Create Service Order wählen (für das ganze Booking der Button oben).
Quelle: SAP-Hilfe 2025 FPS02 "Creating Service Orders"

## Karte
Frage: Was gibt es nicht bei Service Orders aus einem Booking?
Antwort: Eine kombinierte Service Order für das Booking und zugleich einzelne seiner Positionen.
Quelle: SAP-Hilfe 2025 FPS02 "Creating Service Orders"

## Karte
Frage: Welche Daten zieht das System beim Anlegen einer Service Order aus dem Customizing?
Antwort: Service Order Type, Einkaufsorganisation und -typ, Service-Order-Nummer.
Quelle: SAP-Hilfe 2025 FPS02 "Creating Service Orders"

## Karte
Frage: Welcher Beleg dient zur Prüfung der Rechnung des Service Providers?
Antwort: Das Freight Settlement Document, angelegt nach Ausführung der Leistung.
Quelle: SAP-Hilfe 2025 FPS02 "Creating Service Orders"

## Karte
Frage: Was passiert mit Service Orders bei Storno des Freight Bookings?
Antwort: Das System storniert alle zugehörigen Service Orders automatisch.
Quelle: SAP-Hilfe 2025 FPS02 "Creating Service Orders"

## Karte
Frage: Wo definiert man Service Types?
Antwort: Customizing TM > Basic Functions > General Settings > Define Service Types (z. B. Zollabfertigung, Containerreinigung, Siegelprüfung).
Quelle: SAP-Hilfe 2025 FPS02 "Creation and Editing of Service Orders"

## Karte
Frage: Wo kann ein Default-Service-Order-Typ hinterlegt werden?
Antwort: Unter Freight Order Management > Service Order als Default-Typ, zusätzlich im Freight Booking Type bzw. Freight Order Type.
Quelle: SAP-Hilfe 2025 FPS02 "Creation and Editing of Service Orders"

## Karte
Frage: Wo sieht man im Frachtbeleg die zugehörigen Service Orders?
Antwort: Im Tab Service Orders der FB/FO und im Details-Bereich des Tabs Items je Position.
Quelle: SAP-Hilfe 2025 FPS02 "Creation and Editing of Service Orders"
