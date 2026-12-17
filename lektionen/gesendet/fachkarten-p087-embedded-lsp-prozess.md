---
bereich: SAP TM > Prozess
lektion: P087 Embedded LSP-Prozess
nummer: P087
stufe: 3
quellen: S4TM3 U7 L1 "Understanding the Embedded LSP Process", learning.sap.com
datum: 2026-12-11
---

# Lernziel

Du kennst die drei Modelle des **Embedded LSP**: eine Einheit im Konzern übernimmt die Logistik für die anderen. Du kannst den Ablauf im Modell 3 erklären und weißt, welche Einstellungen die **interne Abrechnung** braucht.

# Warum Logistik im Konzern bündeln?

| Grund | Beispiele |
|---|---|
| Strategie | Transportkosten über alle Geschäftsbereiche sehen, gesamter Transportbedarf sichtbar |
| Konsolidierung | mehr Volumen für bessere Raten, zentrale Abwicklung |
| Standardisierung | Tracking und Tracing über Gesellschaften, einheitliche Belege |

Im **Embedded LSP** übernehmen Organisationseinheiten die Logistik für den Konzern. Sie rechnen zweimal ab: mit den **Carriern** für ausgelagerte Transporte und mit den **internen Einheiten**, denen sie die Leistung berechnen. Beides muss in Bilanz, GuV und Management Accounting sichtbar sein.

# Drei Modelle

| Modell | Beschreibung |
|---|---|
| 1 | Eigene Logistik-Einheit mit eigenem Buchungskreis, nur für den Konzern |
| 2 | Wie 1, dazu Aufträge externer Firmen |
| 3 | Eine Einheit im Kerngeschäft übernimmt zusätzlich die Logistik des Konzerns |

Begriffe: Die **Group company** ist das rechtlich selbständige Unternehmen. Der **Company Code** (Buchungskreis) ist die kleinste Einheit mit vollständiger eigener Buchhaltung für das externe Reporting.

# Ablauf im Modell 3

C1, C2 und C3 gehören zum selben Konzern. C1 produziert und transportiert zusätzlich für C2 und C3. C1 wirkt als **Forwarding House**: kauft beim externen LSP ein und verkauft an C2 und C3.

```diagram
OTR oder DTR : je Kundenauftrag oder Lieferung von C1, C2, C3
> C1 plant
Freight Order : Purchasing Organization C1, an den LSP gesendet
> LSP fährt und rechnet ab
C1 zahlt den LSP
> Status In Execution
Interne Abrechnung : C1 berechnet C2 und C3
```

Interne Abrechnungsbelege kann C1 anlegen und buchen, sobald die Freight Order den Lebenszyklusstatus **In Execution** hat. Voraussetzung ist die Integration der Aufträge aus SD oder MM und der Lieferungen aus LE mit TM.

# Konfiguration der internen Abrechnung

Die Grundlagen (Belegarten, Profile, Organisation) kennst du aus früheren Lektionen. Speziell für Embedded LSP:

1. **Charges Profile** der Organisationseinheit: Settlement Profiles, Calculation Profile und Distribution Profile zuordnen (Define Charges Profiles).
2. **Internal settlement document type**: Transportation Management > Settlement > Forwarding Settlement > Define Forwarding Settlement Document Types.
3. **Internal Agreement**: Fiori Contract Management > Create Internal Agreement.
4. **Freight-Order- oder Booking-Art** für Kostenverteilung aktivieren (Define Freight Order Types).
5. **Forwarding House**: in `PPOME` bei der Purchasing Organization, die die Stufe ausführt, Tab Org. Data, Feld Org. Unit Function = Forwarding House.

Die Schritte gelten für Intercompany und Intracompany.

:::important Intercompany oder Intracompany
Standard: Gehören die Organisationen zu **verschiedenen Buchungskreisen**, legt TM einen **Intercompany**-Abrechnungsbeleg an. Für **Intracompany** setzt man in `PPOME` im Tab Org. Data das Kennzeichen **Intracompany Settlement**.
:::

# Quiz

:::quiz
Frage: Ab welchem Status der Freight Order kann C1 im Group-Logistics-Szenario interne Abrechnungsbelege anlegen?
- [ ] Planned
- [x] In Execution
- [ ] Completed
:::

:::quiz
Frage: Welches Embedded-LSP-Modell bedient zusätzlich externe Firmen?
- [ ] Modell 1
- [x] Modell 2
- [ ] Modell 3
:::

# Quellen

- S4TM3 U7 L1 "Understanding the Embedded LSP Process" (learning.sap.com)

## Karte
Frage: Was ist ein Embedded-LSP-Szenario?
Antwort: Organisationseinheiten eines Konzerns übernehmen die Logistik für den Konzern und rechnen mit Carriern und mit den internen Einheiten ab.
Quelle: S4TM3 U7 L1 "Understanding the Embedded LSP Process"

## Karte
Frage: Welche 3 Gruppen von Gründen nennt SAP für die Bündelung der Logistik im Konzern?
Antwort:
- Strategie (Sicht auf Transportkosten und Transportbedarf)
- Konsolidierung (bessere Raten, zentrale Abwicklung)
- Standardisierung (Tracking und Tracing, Belege über Gesellschaften)
Quelle: S4TM3 U7 L1 "Understanding the Embedded LSP Process"

## Karte
Frage: Welche 3 Modelle gibt es für Embedded LSP?
Antwort:
1. eigene Logistik-Einheit mit eigenem Buchungskreis nur für den Konzern
2. wie 1, zusätzlich für externe Firmen
3. Einheit im Kerngeschäft übernimmt zusätzlich die Logistik des Konzerns
Quelle: S4TM3 U7 L1 "Understanding the Embedded LSP Process"

## Karte
Frage: Welche Rolle hat C1 im Embedded-LSP-Modell 3, wenn es für C2 und C3 transportiert?
Antwort: Forwarding House: kauft Transport beim externen LSP ein und verkauft ihn an C2 und C3.
Erklärung: C1 legt die Freight Order mit sich selbst als Purchasing Organization an.
Quelle: S4TM3 U7 L1 "Understanding the Embedded LSP Process"

## Karte
Frage: Wie holt C1 im Embedded LSP die Kosten des externen LSP von C2 und C3 zurück?
Antwort: Über die interne Abrechnung (internal settlement).
Quelle: S4TM3 U7 L1 "Understanding the Embedded LSP Process"

## Karte
Frage: Ab wann kann man im Group-Logistics-Szenario interne Abrechnungsbelege anlegen und buchen?
Antwort: Wenn der Lebenszyklusstatus der Freight Order In Execution ist.
Quelle: S4TM3 U7 L1 "Understanding the Embedded LSP Process"

## Karte
Frage: Wo legt man die Belegart für die interne Abrechnung (Embedded LSP) an?
Antwort: SPRO: Transportation Management > Settlement > Forwarding Settlement > Define Forwarding Settlement Document Types
Quelle: S4TM3 U7 L1 "Understanding the Embedded LSP Process"

## Karte
Frage: Welche Profile ordnet man für Embedded LSP dem Charges Profile der Organisationseinheit zu?
Antwort: Settlement Profiles (Forwarding und Freight), Calculation Profile, Distribution Profile.
Erklärung: Pfad: Transportation Management > Basic Functions > Charge Calculation > Basic Settings > Define Charges Profiles.
Quelle: S4TM3 U7 L1 "Understanding the Embedded LSP Process"

## Karte
Frage: Wie kennzeichnet man die Purchasing Organization, die eine Stufe ausführt, als Forwarding House?
Antwort: `PPOME` > Purchasing Organization > Tab Org. Data > Feld Org. Unit Function = Forwarding House
Quelle: S4TM3 U7 L1 "Understanding the Embedded LSP Process"

## Karte
Frage: Welchen Abrechnungsbeleg legt TM im Embedded LSP standardmäßig an, und wie bekommt man den anderen?
Antwort: Intercompany, wenn die Organisationen zu verschiedenen Buchungskreisen gehören; für Intracompany das Kennzeichen Intracompany Settlement im Tab Org. Data (`PPOME`) setzen.
Quelle: S4TM3 U7 L1 "Understanding the Embedded LSP Process"

## Karte
Bereich: SAP FI > Organisation
Frage: Was ist ein Company Code im Unterschied zur Group company?
Antwort:
- Group company: rechtlich und finanziell selbständiges, registriertes Unternehmen
- Company Code: kleinste Einheit mit vollständiger eigener Buchhaltung für das externe Reporting
Quelle: S4TM3 U7 L1 "Understanding the Embedded LSP Process"
