---
bereich: SAP TM > Prozess
lektion: P022 Transportrelevanz von Auftraegen und Lieferungen
nummer: P022
stufe: 2
quellen: SAP Learning S48600 U5 L1 "Defining Transportation Relevance"; S4TM2 U3 L1 "Defining Transportation Relevance for Orders and Deliveries"; SAP-Hilfe S/4HANA 2025 FPS02 "Configuring Integration of Orders and Deliveries", "Internal TM Component Integration"; U20 Mandant 510 (TMS_C_CONTROL, TMS_C_SLS, /SCMTMS/C_LOINT)
---

# Lernziel

Nach dieser Lektion kannst du erklären, welche Belege einen TM-Prozess auslösen, wie man in Embedded TM festlegt, ob ein Auftrag oder eine Lieferung transportrelevant ist, und wie Incoterm-Orte die Stufenbildung beeinflussen.

# Am Anfang steht die Transportanforderung

Jeder TM-Prozess beginnt mit einer **Transportanforderung**. Sie entsteht aus den **transportrelevanten Positionen** eines Ausgangsbelegs, etwa eines Kundenauftrags oder einer Lieferung. Wie sie entsteht, hängt vom Deployment ab:

| Deployment | Transportanforderung |
|---|---|
| Logistikdienstleister (LSP, 3PL) | Speditionsauftrag und Speditionsangebot; manuell im TM-UI oder per EDI aus einem Fremdsystem |
| Side-by-Side (externes TM-System) | der Ursprungsbeleg liegt nicht in TM und wird repliziert: auftragsbasierte oder lieferbasierte Anforderung |
| Embedded (internes TM-Component) | kein eigener Anforderungsbeleg nötig; die **Freight Unit** ist das Startobjekt und entsteht direkt aus dem Ursprungsbeleg |

Die Kurse behandeln vor allem den Embedded-Fall.

# Welche Belege können einen TM-Prozess auslösen?

- Kundenaufträge und Kundenretouren
- Bestellungen, Umlagerungsbestellungen, Retouren-Umlagerungsbestellungen
- Verkaufs-Lieferpläne und MM-Lieferpläne
- Auslieferungen und Anlieferungen

Sie stammen aus SD, MM und LE.

# Drei Schritte zur Transportrelevanz

1. **Steuerschlüssel** definieren (Define Control Keys for Document Integration)
2. **Logistisches Integrationsprofil** anlegen
3. Integration **aktivieren**: Steuerschlüssel und Profil der Belegart zuordnen

Customizing-Pfad: Transportation Management > Integration > Logistics Integration > Internal TM Component Integration.

## Der Steuerschlüssel

Er bestimmt, **welche Belege einer Belegkette** nach TM gehen, zum Beispiel "Kundenauftrag und Auslieferung" oder "nur Bestellung". Man kann beliebig viele Schlüssel mit verschiedenen Kombinationen anlegen. Außerdem legt er den **Integrationsmodus** fest: internes TM-Component oder externes TM-System.

In U20 liegt das in Tabelle `TMS_C_CONTROL`:

| Feld | Bedeutung |
|---|---|
| `TM_CTRL_KEY` | Steuerschlüssel |
| `INT_MODE` | leer = External TM System, `I` = Internal TM Component |
| `SLS_TO_TM_IND` / `PUR_TO_TM_IND` | Verkaufs- bzw. Einkaufsbeleg nach TM |
| `OD_TO_TM_IND` / `ID_TO_TM_IND` | Auslieferung bzw. Anlieferung nach TM |

Beispiel U20: Schlüssel `0052` hat `INT_MODE = I` und überträgt Verkaufsbeleg und Auslieferung.

## Aktivieren je Belegart

| Customizing-Aktivität | Zuordnung des Steuerschlüssels nach |
|---|---|
| Activate Integration of Sales Documents | Verkaufsbelegart, Verkaufsbereich (VkOrg, Vertriebsweg, Sparte), Versandbedingung |
| Activate Integration of Purchasing Documents | Belegart, Einkaufsorganisation, Einkäufergruppe |
| Activate Integration of Delivery Documents | Versandstelle, Lieferart, Versandbedingung |

Wird ein Verkaufs- oder Einkaufsbeleg angelegt, bekommt er den Steuerschlüssel (Parameter `TM_CONTROL_KEY`), und **alle relevanten Folgebelege** erben ihn, z. B. die Auslieferung.

:::pitfall
Die Einstellung für Lieferbelege wird **ignoriert**, wenn die Lieferung den Steuerschlüssel schon vom Auftrag erbt. Man braucht sie nur, wenn die Lieferung nach TM soll, der Auftrag aber nicht.
:::

In U20 steht die SD-Zuordnung in Tabelle `TMS_C_SLS` (Schlüssel `VKORG`, `VTWEG`, `SPART`, `AUART`, `VSBED`; Felder `TM_CTRL_KEY` und `LOGINT_PROFILE`). Beispiel: 0001/01/01, Auftragsart `TA`, Versandbedingung 01 -> Steuerschlüssel `0052`, Profil `A001`. Für Einkauf und Lieferung gibt es `TMS_C_PUR` und `TMS_C_SHP`.

## Transportgetriebener Prozess

Zusätzlich kann man festlegen, welche Auslieferungen **transportgetrieben** sind. Dann ist die Lieferung für die Lagerausführung gesperrt, solange die Transportplanung läuft. Erst die Freigabe hebt die Sperre auf.

# Incoterms und Stufenbildung

**Incoterms** (herausgegeben von der ICC) regeln, wer welche Aufgaben, Kosten und Risiken des Transports trägt. Manche verlangen einen **Incoterm-Ort**: dort wechselt die Verantwortung vom Versender zum Empfänger. In TM ist der Incoterm-Ort eine **Stammdatenlokation** und kann fürs Routing genutzt werden.

Bei der Lieferintegration steht der Ort im Feld **Incoterms (Teil 2)**. Mit der App **Assign Location to Incoterm Location** bildet man ihn auf eine TM-Lokation ab.

Im logistischen Integrationsprofil legt das Feld **Incoterm Location Stage Building** fest, welche Stufen entstehen:

| Wert | Ergebnis |
|---|---|
| initial (Default) | zwei planungsrelevante Stufen |
| 01 Quelle -> Incoterm-Ort, Typ 1 | eine Stufe Quelle -> Incoterm-Ort |
| 02 Quelle -> Incoterm-Ort, Typ 2 | aktive Stufe Quelle -> Ort, dazu nicht planungsrelevante Stufe Ort -> Ziel |
| 03 Incoterm-Ort -> Ziel, Typ 1 | eine Stufe Ort -> Ziel (z. B. Empfänger plant nur ab Incoterm-Ort) |
| 04 Incoterm-Ort -> Ziel, Typ 2 | aktive Stufe Ort -> Ziel, dazu nicht planungsrelevante Stufe Quelle -> Ort |
| 05 | zwei planungsrelevante Stufen |

:::important
Der Incoterm-Ort zählt nur, wenn am Incoterm das Kennzeichen **Incoterm Location** gesetzt ist. Ohne Incoterm oder ohne dieses Kennzeichen entsteht nur **eine** Stufe von der Quelle zum Ziel.
:::

U20: Feld `INC_LOC_STAGE_RULE` im Profil (Tabelle `/SCMTMS/C_LOINT`), Domäne `/SCMTMS/INC_LOC_STAGE_RULE` mit den Werten leer und 01-05.

# Quiz

:::quiz
Frage: Was ist in Embedded TM das Startobjekt des TM-Prozesses?
- [ ] ein auftragsbasierter Transportanforderungsbeleg
- [x] die Freight Unit, direkt aus dem Ursprungsbeleg
- [ ] der Speditionsauftrag
:::

:::quiz
Frage: Wonach wird der Steuerschlüssel für Verkaufsbelege zugeordnet?
- [x] Verkaufsbelegart, Verkaufsbereich, Versandbedingung
- [ ] Versandstelle, Lieferart, Versandbedingung
- [ ] Werk und Materialart
:::

:::quiz
Frage: Ein Auftrag hat den Incoterm FCA, aber am Incoterm ist das Kennzeichen "Incoterm Location" nicht gesetzt. Wie viele Stufen entstehen?
- [x] eine, von der Quelle zum Ziel
- [ ] zwei aktive Stufen
- [ ] keine, die Freight Unit wird nicht angelegt
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir nutzen Embedded TM. Normale Kundenaufträge der Auftragsart TA sollen samt Auslieferung in TM geplant werden. Für eine Sonderlieferart wollen wir nur die Lieferung in TM, den Auftrag nicht. Was ist einzustellen?"
:::

:::solution Musterantwort
1. **Steuerschlüssel:** einen Schlüssel mit Integrationsmodus internes TM-Component, der Verkaufsbeleg und Auslieferung überträgt (in U20 z. B. `0052`), und einen zweiten, der nur die Auslieferung überträgt.
2. **Aufträge:** in "Activate Integration of Sales Documents" den ersten Schlüssel der Auftragsart TA zuordnen, je Verkaufsbereich und Versandbedingung, zusammen mit einem logistischen Integrationsprofil. Die Auslieferung erbt den Schlüssel vom Auftrag.
3. **Sonderlieferart:** in "Activate Integration of Delivery Documents" den zweiten Schlüssel je Versandstelle, Lieferart und Versandbedingung zuordnen. Diese Einstellung greift nur, weil der Auftrag nicht integriert ist.
4. **Incoterms:** wenn der Incoterm einen Ort verlangt, steuert das Feld "Incoterm Location Stage Building" im Profil, welche Stufen entstehen.
:::

# Quellen

- SAP Learning, S48600 Unit 5 Lesson 1 "Defining Transportation Relevance": https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/defining-transportation-relevance_e77fed02-84d3-4932-845f-6c5eff448ccc
- SAP Learning, S4TM2 Unit 3 Lesson 1 "Defining Transportation Relevance for Orders and Deliveries": https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/defining-transportation-relevance-for-orders-and-deliveries
- SAP-Hilfe, S/4HANA 2025 FPS02, "Configuring Integration of Orders and Deliveries" (Internal TM Component): https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/e3dc5400c1cc41d1bc0ae0e7fd9aa5a2/5599d775534b46bdbeafef17abf9b65c.html
- SAP-Hilfe, S/4HANA 2025 FPS02, "Internal TM Component Integration": https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/e3dc5400c1cc41d1bc0ae0e7fd9aa5a2/04474a8485384e3fbfcb346d943b3217.html
- U20 Mandant 510, gesehen am 04.12.2026: Tabellen `TMS_C_CONTROL`, `TMS_C_SLS`, `/SCMTMS/C_LOINT`; Domänen `TMS_INTEGRATION_MODE`, `/SCMTMS/INC_LOC_STAGE_RULE`.

## Karte
Frage: Welches Ereignis startet einen TM-Prozess, und woraus entsteht es?
Antwort: Das Anlegen einer Transportanforderung, ausgelöst durch transportrelevante Positionen eines Ausgangsbelegs (z. B. Kundenauftrag, Lieferung).
Quelle: S48600 U5 L1

## Karte
Frage: Was ist in Embedded TM das Startobjekt, und braucht man einen eigenen Anforderungsbeleg?
Antwort: Die Freight Unit, direkt aus dem Ursprungsbeleg angelegt. Ein eigener Anforderungsbeleg ist nicht nötig.
Quelle: S48600 U5 L1; S4TM2 U3 L1

## Karte
Frage: Was dient beim Logistikdienstleister (LSP) als Transportanforderung?
Antwort: Speditionsauftrag und Speditionsangebot, manuell im TM-UI oder per EDI angelegt.
Quelle: S48600 U5 L1; S4TM2 U3 L1

## Karte
Frage: Nenne 6 Belegarten, die einen TM-Prozess auslösen können.
Antwort: z. B. Kundenauftrag, Kundenretoure, Bestellung, Umlagerungsbestellung, Auslieferung, Anlieferung.
Erklärung: Außerdem Retouren-Umlagerungsbestellung, Verkaufs-Lieferplan, MM-Lieferplan.
Quelle: S48600 U5 L1; S4TM2 U3 L1

## Karte
Frage: Welche drei Einstellungen machen SD/MM/LE-Belege in Embedded TM transportrelevant?
Antwort: Steuerschlüssel definieren, logistisches Integrationsprofil anlegen, beides der Belegart zuordnen (Integration aktivieren).
Quelle: S48600 U5 L1; S4TM2 U3 L1

## Karte
Frage: Was legt der Steuerschlüssel für die Belegintegration fest?
Antwort: Welche Belege einer Belegkette nach TM gehen, und den Integrationsmodus (internes TM-Component oder externes TM-System).
Quelle: SAP-Hilfe "Configuring Integration of Orders and Deliveries"

## Karte
Frage: In welcher Tabelle stehen die Steuerschlüssel, und was bedeutet `INT_MODE = I`?
Antwort: `TMS_C_CONTROL`; `I` = Internal TM Component (leer = External TM System).
Quelle: U20 Mandant 510, TMS_C_CONTROL, Domäne TMS_INTEGRATION_MODE

## Karte
Frage: Wonach ordnet man den Steuerschlüssel Verkaufsbelegen zu, und in welcher Tabelle steht das?
Antwort: Nach Verkaufsbelegart, Verkaufsbereich (VkOrg, Vertriebsweg, Sparte) und Versandbedingung; Tabelle `TMS_C_SLS` (mit Profil `LOGINT_PROFILE`).
Quelle: SAP-Hilfe "Configuring Integration of Orders and Deliveries"; U20 Mandant 510, TMS_C_SLS

## Karte
Frage: Wonach ordnet man den Steuerschlüssel Lieferbelegen zu?
Antwort: Nach Versandstelle, Lieferart und Versandbedingung.
Quelle: SAP-Hilfe "Configuring Integration of Orders and Deliveries"

## Karte
Frage: Wann braucht man die Aktivierung für Lieferbelege überhaupt?
Antwort: Nur wenn die Lieferung nach TM soll, der Auftrag aber nicht. Sonst erbt die Lieferung den Steuerschlüssel vom Auftrag, und die Liefereinstellung wird ignoriert.
Quelle: SAP-Hilfe "Configuring Integration of Orders and Deliveries"

## Karte
Frage: Was passiert im transportgetriebenen Prozess mit der Auslieferung?
Antwort: Sie ist für die Lagerausführung gesperrt, solange die Transportplanung läuft; die Freigabe hebt die Sperre auf.
Quelle: SAP-Hilfe "Configuring Integration of Orders and Deliveries"

## Karte
Frage: Was ist der Incoterm-Ort in TM, und wie ordnet man ihn zu?
Antwort: Eine Stammdatenlokation, an der die Verantwortung wechselt. Das Feld Incoterms (Teil 2) wird mit der App "Assign Location to Incoterm Location" auf eine TM-Lokation abgebildet.
Quelle: S48600 U5 L1

## Karte
Frage: Wann entsteht trotz Incoterm nur eine Stufe von der Quelle zum Ziel?
Antwort: Wenn kein Incoterm angegeben ist oder am Incoterm das Kennzeichen "Incoterm Location" nicht gesetzt ist.
Quelle: S48600 U5 L1

## Karte
Frage: Was bewirkt die Stufenregel 02 "Source Location to Incoterm Location - Type 2"?
Antwort: Zwei Stufen: eine aktive von der Quelle zum Incoterm-Ort und eine nicht planungsrelevante vom Incoterm-Ort zum Ziel.
Quelle: S48600 U5 L1; U20 Mandant 510, Domäne /SCMTMS/INC_LOC_STAGE_RULE
