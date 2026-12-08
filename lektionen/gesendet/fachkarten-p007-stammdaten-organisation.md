---
bereich: SAP TM > Prozess
lektion: P007 Stammdaten im Überblick und Organisationsstrukturen
nummer: P007
stufe: 1
quellen: SAP Learning S48600 U2 L1 "Explaining General Master Data for Transportation Management" und U2 L2 "Explaining Organizational Structures for Transportation Management"; U20 Mandant 510 (Tabellen /SAPAPO/TMODE, /SAPAPO/TRTYPE, TSTCT, DD03L)
---

# Lernziel

Nach dieser Lektion kannst du die Stammdatenarten von TM aufzählen, die Hierarchie Verkehrsträger - Transportmittel - Fahrzeugressource erklären und sagen, welche TM-Organisationseinheit in welchen Belegen gebraucht wird.

# Welche Stammdaten braucht TM?

Stammdaten sind die Grundlage für Planung und Ausführung. Der SAP-Kurs nennt diese Arten (sie kommen in den nächsten Lektionen einzeln dran):

| Gruppe | Stammdaten |
|---|---|
| Allgemein | Organisationsstrukturen, Materialstamm, Geschäftspartner |
| Transportart | Verkehrsträger (Transportation Mode), Transportmittel (Means of Transport) |
| Transportnetz | Lokationen, Zonen, Lanes, Routen, Fahrpläne |
| Planung | Ressourcen, Bedingungen, Inkompatibilitäten |

# Verkehrsträger, Transportmittel, Fahrzeugressource

Die drei Begriffe bilden eine Hierarchie:

```diagram
Verkehrsträger : die Methode, z. B. Straße, See, Luft
> gruppiert
Transportmittel : Fahrzeugtyp, z. B. Lkw, Frachtschiff
> gruppiert
Fahrzeugressource : das konkrete Fahrzeug oder eine Flotte gleicher Fahrzeuge
```

- **Verkehrsträger** (Transportation Mode): wie die Ware bewegt wird - Straße, Schiene, See, Luft.
- **Transportmittel** (Means of Transport): eine Klasse von Fahrzeugen innerhalb eines Verkehrsträgers, zum Beispiel "Lkw" unter Straße. Es ist die Brücke zwischen Verkehrsträger und Ressource.
- **Fahrzeugressource**: ein konkretes Fahrzeug oder eine Menge gleicher Fahrzeuge eines Transportmittels, also das, was den Transport wirklich ausführt.

Beispiel aus dem Kurs: Verkehrsträger Seefracht - Transportmittel Frachtschiff - Fahrzeugressource ein bestimmtes Schiff.

## In U20

In U20 (Mandant 510) sind die Verkehrsträger `ROAD`, `RAIL`, `SEA`, `AIR`, `MAIL`, `WATERWAY` und `MULTIMODAL` gepflegt (Tabelle `/SAPAPO/TMODE`). Jedes Transportmittel (Tabelle `/SAPAPO/TRTYPE`) hat genau einen Verkehrsträger:

| Transportmittel | Text | Verkehrsträger |
|---|---|---|
| `0001` | Lastwagen | `ROAD` |
| `0002` | Bahn | `RAIL` |
| `0003` | Flugzeug | `AIR` |
| `0005` | Schiff | `SEA` |
| `0006` | PKW | `ROAD` |

# Organisationsstrukturen in TM

Organisationseinheiten bilden das Unternehmen ab und steuern auch die **Berechtigungen**. In TM können sie auf der Struktur von S/4HANA aufbauen, man kann aber auch Einheiten anlegen, die es außerhalb von TM nicht gibt.

- Die Verbindung zu den S/4-Organisationseinheiten läuft über das Feld **BSG Org. Unit**.
- **Werk** und **Versandstelle** werden in TM nicht als Organisationseinheit, sondern als **Lokation** abgebildet.

| TM-Organisationseinheit | Bedeutung | Gebraucht in |
|---|---|---|
| Konzern (Corporate) | optional; oberster Einstieg, die Unternehmensgruppe | - |
| Firma (Company) | entspricht dem Buchungskreis; legt die Hauswährung fest | - |
| Verkaufsorganisation | verkauft Logistikleistungen | Speditionsauftrag, -angebot, -abrechnung |
| Einkaufsorganisation und Einkäufergruppe | beschaffen Leistungen | Frachtauftrag, Frachtbuchung, Frachtabrechnung |
| Planungs- und Ausführungsorganisation | plant und/oder führt Transporte aus | Ressourcen, Frachtaufträge |
| Speditionshaus (Forwarding House) | eine Einheit für Verkauf, Einkauf und Planung zugleich | LSP-Szenarien |

:::exam
Typische Prüfungsfrage: Welche Organisationseinheit steht in welchem Beleg? Faustregel: **Verkauf** an Kunden = Speditionsbelege (Forwarding), **Einkauf** beim Frachtführer = Frachtbelege (Freight).
:::

:::pitfall
Werk und Versandstelle sind in TM **Lokationen**, keine Organisationseinheiten. Wer sie im Organisationsmodell sucht, findet sie nicht.
:::

# Im System

In U20 (Mandant 510):

- Die Felder für Einkaufsorganisation und Einkäufergruppe im Kopf der Freight Order (Tabelle `/SCMTMS/D_TORROT`, Felder `PURCH_ORG_ID`, `PURCH_GRP_ID`) haben die Domäne `HROBJID`: Es sind Objekte des Organisationsmanagements. Gepflegt wird das Organisationsmodell mit `PPOCE` ("Organisation und Besetzung anlegen") und `PPOME` ("... ändern").
- Mit `SE16` die Tabelle `/SAPAPO/TRTYPE` ansehen: Spalte `TRMODE` zeigt den Verkehrsträger je Transportmittel.

# Quiz

:::quiz
Frage: Welche Reihenfolge ist richtig, vom Allgemeinen zum Konkreten?
- [ ] Transportmittel - Verkehrsträger - Fahrzeugressource
- [x] Verkehrsträger - Transportmittel - Fahrzeugressource
- [ ] Fahrzeugressource - Transportmittel - Verkehrsträger
:::

:::quiz
Frage: Welche Organisationseinheit steht typischerweise in einem **Frachtauftrag**?
- [ ] Verkaufsorganisation
- [x] Einkaufsorganisation und Einkäufergruppe
- [ ] Firma (Company)
Erklärung: Die Verkaufsorganisation gehört zu den Speditionsbelegen. Im Frachtauftrag steht zusätzlich die Planungs- und Ausführungsorganisation.
:::

:::quiz
Frage: Wie werden **Werk** und **Versandstelle** in TM abgebildet?
- [ ] als Organisationseinheiten vom Typ Firma
- [x] als Lokationen
- [ ] gar nicht
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Wir sind ein Logistikdienstleister. Dieselbe Niederlassung verkauft Transporte an Kunden, kauft Frachtleistungen ein und plant die Touren. Müssen wir dafür drei Organisationseinheiten anlegen?"
:::

:::solution Musterantwort
1. **Grundsatz:** TM kennt getrennte Einheiten - Verkaufsorganisation (Speditionsbelege), Einkaufsorganisation und Einkäufergruppe (Frachtbelege), Planungs- und Ausführungsorganisation (Ressourcen, Frachtaufträge).
2. **Für diesen Fall gibt es das Speditionshaus (Forwarding House):** eine Einheit, die Verkauf, Einkauf und Planung/Ausführung zugleich übernehmen kann und in allen diesen Belegen eingesetzt wird.
3. **Darüber:** die Firma (entspricht dem Buchungskreis, bestimmt die Hauswährung) und optional der Konzern.
4. **Verbindung zu S/4:** über das Feld BSG Org. Unit. Werke und Versandstellen kommen nicht ins Organisationsmodell, sie sind Lokationen.
:::

# Quellen

- [SAP Learning S48600 U2 L1: Explaining General Master Data for Transportation Management](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/explaining-general-master-data-for-transportation-management_fc6cf3eb-5962-4645-a3ab-d8eddb53e84e)
- [SAP Learning S48600 U2 L2: Explaining Organizational Structures for Transportation Management](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/explaining-organizational-structures-for-transportation-management_bcf99d5c-685b-42d0-8586-1bb6c468d128)
- U20 Mandant 510, gesehen am 03.12.2026: Tabellen `/SAPAPO/TMODE`, `/SAPAPO/TRTYPE`, `/SAPAPO/TRTYPET`; Felddefinition `/SCMTMS/D_TORROT` (`DD03L`); Transaktionstexte `PPOCE`, `PPOME` (`TSTCT`).

## Karte
Frage: Wie hängen **Verkehrsträger**, **Transportmittel** und **Fahrzeugressource** zusammen?
Antwort:
- Verkehrsträger: die Methode (Straße, Schiene, See, Luft)
- Transportmittel: Fahrzeugtyp innerhalb eines Verkehrsträgers (z. B. Lkw)
- Fahrzeugressource: konkretes Fahrzeug oder Flotte gleicher Fahrzeuge eines Transportmittels
Quelle: SAP Learning S48600 U2 L1

## Karte
Frage: Was ist ein **Transportmittel** (Means of Transport) in TM?
Antwort: Eine Klasse von Fahrzeugen innerhalb eines Verkehrsträgers, z. B. "Lkw" unter Straße - die Brücke zwischen Verkehrsträger und Fahrzeugressource.
Quelle: SAP Learning S48600 U2 L1

## Karte
Frage: Welche Stammdaten gehören in TM zum **Transportnetz**?
Antwort: Lokationen, Transportzonen, Transportation Lanes, Standardrouten und Fahrpläne.
Quelle: SAP Learning S48600 U2 L1

## Karte
Frage: Über welches Feld werden TM-Organisationseinheiten mit S/4-Organisationseinheiten verbunden?
Antwort: Über das Feld **BSG Org. Unit**.
Quelle: SAP Learning S48600 U2 L2

## Karte
Frage: Wie werden **Werk** und **Versandstelle** in TM abgebildet?
Antwort: Als **Lokationen**, nicht als Organisationseinheiten.
Quelle: SAP Learning S48600 U2 L2

## Karte
Frage: Was entspricht in TM dem **Buchungskreis**?
Antwort: Die Organisationseinheit **Firma** (Company Organization). Sie legt die Hauswährung fest und ist die juristische Einheit.
Quelle: SAP Learning S48600 U2 L2

## Karte
Frage: In welchen Belegen wird die **Verkaufsorganisation** verwendet?
Antwort: Speditionsauftrag, Speditionsangebot, Speditionsabrechnung.
Quelle: SAP Learning S48600 U2 L2

## Karte
Frage: In welchen Belegen werden **Einkaufsorganisation** und **Einkäufergruppe** verwendet?
Antwort: Frachtauftrag, Frachtbuchung, Frachtabrechnung.
Quelle: SAP Learning S48600 U2 L2

## Karte
Frage: Wofür ist die **Planungs- und Ausführungsorganisation** zuständig, und wo wird sie verwendet?
Antwort: Sie plant und/oder führt Transporte aus; verwendet in **Ressourcen** und **Frachtaufträgen**.
Quelle: SAP Learning S48600 U2 L2

## Karte
Frage: Was ist ein **Speditionshaus** (Forwarding House) in TM?
Antwort: Eine Organisationseinheit, die Verkauf, Einkauf und Planung/Ausführung zugleich übernimmt - gedacht für LSP-Szenarien.
Quelle: SAP Learning S48600 U2 L2

## Karte
Frage: Ist die Organisationseinheit **Konzern** (Corporate) Pflicht?
Antwort: Nein, sie ist optional - der oberste Einstieg ins Organisationsmodell, die Unternehmensgruppe.
Quelle: SAP Learning S48600 U2 L2

## Karte
Frage: Welchen Verkehrsträger haben in U20 die Transportmittel `0001`, `0003` und `0005`?
Antwort:
- `0001` Lastwagen: `ROAD`
- `0003` Flugzeug: `AIR`
- `0005` Schiff: `SEA`
Quelle: U20 Mandant 510, Tabellen `/SAPAPO/TRTYPE` und `/SAPAPO/TRTYPET`
