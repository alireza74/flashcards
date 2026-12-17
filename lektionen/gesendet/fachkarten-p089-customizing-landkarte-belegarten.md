---
bereich: SAP TM > Customizing
lektion: P089 Customizing-Landkarte: Belegarten FU, FO, FB, FwO und ihre Zuordnung
nummer: P089
stufe: 3
quellen: SAP-Hilfe S/4HANA 2025 "Configuration of Printing" und "Settings for the Forwarding Order"; Lektionen P023, P025, P030, P034, P049, P069, P073, P077, P087
datum: 2026-12-11
---

# Lernziel

Du findest zu jedem TM-Beleg seine **Belegart** im Customizing, weißt, in welcher Tabelle sie steht, und kannst erklären, wie die Belegarten einander bestimmen: vom Speditionsauftrag über die FUB-Regel bis zum Frachtbeleg. Dazu: was die **Speditionsauftragsart** (Forwarding Order Type) steuert.

# Wo liegen die Belegarten?

Alle Pfade unter SPRO > Transportation Management:

| Beleg | Customizing-Pfad |
|---|---|
| Forwarding Order | Forwarding Order Management > Forwarding Order > Define Forwarding Order Types |
| Forwarding Quotation | Forwarding Order Management > Forwarding Quotation > Define Forwarding Quotation Types |
| Freight Unit | Planning > Freight Unit > Define Freight Unit Types |
| Freight Order | Freight Order Management > Freight Order > Define Freight Order Types |
| Freight Booking | Freight Order Management > Freight Booking > Define Freight Booking Types |
| Transportation Unit | Freight Order Management > Transportation Unit > Define Transportation Unit Types |
| Service Order | Freight Order Management > Service Order > Define Service Order Types |
| Freight Settlement Document | Settlement > Freight Settlement > Define Freight Settlement Document Types |
| Forwarding Settlement Document | Settlement > Forwarding Settlement > Define Forwarding Settlement Document Types |

OTR- und DTR-Typen gibt es nur bei Anbindung eines externen TM-Systems (Integration > Logistics Integration > External TM System Integration), siehe P023.

:::important Zwei Tabellen
- `/SCMTMS/C_TORTY`: Arten von Freight Order, Freight Booking, Freight Unit, Transportation Unit, Service Order; Feld `CAT` trennt sie.
- `/SCMTMS/C_TRQTY`: TRQ-Arten, z. B. Speditionsauftragsarten wie `FWDS`.
:::

# Wie bestimmen sich die Belegarten?

```diagram
Speditionsauftragsart oder OTR-Typ : FUB-Regel direkt oder per Bedingung
> Freight Unit Building
FUB-Regel : bestimmt FU-Typ, TU-Typ oder FO-Typ
> Planung
Freight-Order-Art : manuell vom Nutzer, aus der Planung laut Customizing
Freight-Booking-Art : kann Pickup- und Delivery-FO-Art für Vor- und Nachlauf vorgeben
```

Eine im Speditionsauftrag von Hand eingegebene FUB-Regel übersteuert die Bedingung (P025, T059).

# Was steuert die Speditionsauftragsart?

**Profile:** Planning Profile, Output Profile, Dangerous Goods Profile, Partner Determination Profile, dazu FUB-Regel oder Bedingung.

**Vorschlagswerte:** Verkehrsart (Luft, See, Land), Shipping Type, Traffic Direction, Sales Organization.

**Funktionen ein/aus:**
- automatische Bestätigung und automatische FU-Bildung
- Approval Workflow und Credit Limit Check
- Kostenberechnung und interne Kostenberechnung
- Forwarding Settlement und Internal Settlement
- prozessspezifisch, z. B. AWB-Typ, Air Cargo Security Check
- Change Tracking

Die Art bestimmt auch die **Oberfläche**: Felder und Menüs passend zur Verkehrsart. Gefahrgutdaten an den Positionen erscheinen nur, wenn der Art ein Dangerous Goods Profile zugeordnet ist.

# Kosten und Abrechnung an der Frachtbelegart

An der Freight-Order- bzw. Freight-Booking-Art hängen:

1. **Enable Charge Calculation** (P069)
2. **FSD-Art** und Freigabe für die Abrechnung (P077)
3. Freigabe für die **Kostenverteilung** (P087)
4. **Event Profile** für ereignisbasierte Kosten, auch an der Speditionsauftragsart (P073)

# Druck: Aktionsprofile je Beleg

Den Belegarten werden PPF-Aktionsprofile zugeordnet. Standardprofile:

| Aktionsprofil | Druckt |
|---|---|
| `/SCMTMS/TOR_PRINT_ROAD` | Straße: u. a. Frachtbrief, Ladeliste, Transportetiketten |
| `/SCMTMS/TOR_PRINT_AIR`, `_SEA`, `_RAIL` | Luft, See, Schiene |
| `/SCMTMS/TRQ_FWO_PRINT` | Speditionsauftrag und Auftragsbestätigung |
| `/SCMTMS/SFIR_PRINT` | Pro-forma Supplier Freight Invoice Request, Dispute Case |
| `/SCMTMS/CFIR_PRINT` | Pro-forma Customer Freight Invoice Request |
| `/SCMTMS/FAG_PRINT` | Forwarding, Freight und Internal Agreement |

# Quiz

:::quiz
Frage: Unter welchem Customizing-Knoten liegen die Freight Unit Types?
- [ ] Freight Order Management > Freight Unit
- [x] Planning > Freight Unit
- [ ] Forwarding Order Management > Freight Unit
:::

:::quiz
Frage: Ein Speditionsauftrag zeigt keine Gefahrgutdaten an den Positionen. Was fehlt?
- [ ] ein Planning Profile in der Speditionsauftragsart
- [x] ein Dangerous Goods Profile in der Speditionsauftragsart
- [ ] eine FUB-Regel
:::

# Quellen

- SAP-Hilfe S/4HANA 2025 "Configuration of Printing"
- SAP-Hilfe S/4HANA 2025 "Settings for the Forwarding Order"
- Lektionen P023, P025, P030, P034, P049, P069, P073, P077, P087

## Karte
Frage: Wo pflegt man die Arten von Forwarding Order und Forwarding Quotation?
Antwort:
- Forwarding Order Management > Forwarding Order > Define Forwarding Order Types
- Forwarding Order Management > Forwarding Quotation > Define Forwarding Quotation Types
Quelle: SAP-Hilfe S/4HANA 2025 "Configuration of Printing"

## Karte
Frage: Welche 4 Frachtbelegarten liegen unter Freight Order Management, und wo liegt die Freight Unit Type?
Antwort:
- Freight Order, Freight Booking, Transportation Unit, Service Order: Freight Order Management > jeweiliger Beleg > Define ... Types
- Freight Unit: Planning > Freight Unit > Define Freight Unit Types
Quelle: SAP-Hilfe S/4HANA 2025 "Configuration of Printing"; P030

## Karte
Bereich: SAP TM > Technik
Frage: In welchen 2 Tabellen stehen die TM-Belegarten?
Antwort:
- `/SCMTMS/C_TORTY`: Freight Order, Freight Booking, Freight Unit, Transportation Unit, Service Order (Feld `CAT`)
- `/SCMTMS/C_TRQTY`: TRQ-Arten, z. B. Speditionsauftragsart `FWDS`
Quelle: U20 Mandant 510 gesehen (P031, P053, T042, T064)

## Karte
Frage: Wie bestimmen sich die Belegarten vom Speditionsauftrag bis zum Frachtbeleg, in Reihenfolge?
Antwort:
1. Speditionsauftragsart (oder OTR-Typ): FUB-Regel direkt oder per Bedingung
2. FUB-Regel: FU-Typ, TU-Typ oder FO-Typ
3. Freight-Order-Art: manuell vom Nutzer, aus der Planung laut Customizing
Quelle: P023, P025, P034, P049; SAP-Hilfe "Settings for the Forwarding Order"

## Karte
Frage: Welche 4 Profile kann man der Speditionsauftragsart zuordnen?
Antwort:
- Planning Profile
- Output Profile
- Dangerous Goods Profile
- Partner Determination Profile
Erklärung: Dazu FUB-Regel oder Bedingung für die FUB-Regel.
Quelle: SAP-Hilfe S/4HANA 2025 "Settings for the Forwarding Order"

## Karte
Frage: Welche 4 Vorschlagswerte setzt die Speditionsauftragsart?
Antwort:
- Verkehrsart (Luft, See, Land)
- Shipping Type
- Traffic Direction
- Sales Organization
Quelle: SAP-Hilfe S/4HANA 2025 "Settings for the Forwarding Order"

## Karte
Frage: Welche Funktionen schaltet die Speditionsauftragsart ein oder aus (6 Gruppen)?
Antwort:
- automatische Bestätigung, automatische FU-Bildung
- Approval Workflow, Credit Limit Check
- Kostenberechnung, interne Kostenberechnung
- Forwarding Settlement, Internal Settlement
- prozessspezifisch, z. B. AWB-Typ, Air Cargo Security Check
- Change Tracking
Quelle: SAP-Hilfe S/4HANA 2025 "Settings for the Forwarding Order"

## Karte
Frage: Warum zeigt ein Speditionsauftrag an den Positionen keine Gefahrgutdaten?
Antwort: Der Speditionsauftragsart ist kein Dangerous Goods Profile zugeordnet.
Erklärung: Die Art bestimmt die Oberfläche, z. B. Felder und Menüs passend zur Verkehrsart.
Quelle: SAP-Hilfe S/4HANA 2025 "Settings for the Forwarding Order"

## Karte
Frage: Welche 4 Einstellungen für Kosten und Abrechnung hängen an der Freight-Order- bzw. Freight-Booking-Art?
Antwort:
- Enable Charge Calculation
- FSD-Art und Freigabe für die Abrechnung
- Freigabe für die Kostenverteilung
- Event Profile
Quelle: P069, P073, P077, P087 (S4TM3)

## Karte
Bereich: SAP TM > Output
Frage: Welche Belege druckt welches Standard-Aktionsprofil: `/SCMTMS/TRQ_FWO_PRINT`, `/SCMTMS/SFIR_PRINT`, `/SCMTMS/FAG_PRINT`?
Antwort:
- `TRQ_FWO_PRINT`: Speditionsauftrag und Auftragsbestätigung
- `SFIR_PRINT`: Pro-forma Supplier Freight Invoice Request, Dispute Case
- `FAG_PRINT`: Forwarding, Freight und Internal Agreement
Quelle: SAP-Hilfe S/4HANA 2025 "Configuration of Printing"
