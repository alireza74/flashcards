---
bereich: SAP TM > Prozess
lektion: P023 Auftragsbasierte vs. lieferbasierte Integration
nummer: P023
stufe: 2
quellen: SAP Learning S4TM2 U3 L1 "Defining Transportation Relevance for Orders and Deliveries"; S48600 U5 L1; SAP-Hilfe S/4HANA 2025 FPS02 "Integration with Transportation Management" (Delivery Management), "Internal TM Component Integration", "Configuring Integration of Orders and Deliveries" (External TM System), "Logistics Integration Profile for SD, MM, and LE"; U20 Mandant 510 (/SCMTMS/C_LOINT)
---

# Lernziel

Nach dieser Lektion kannst du die auftragsbasierte und die lieferbasierte Integration unterscheiden, ihre Abläufe beschreiben, sagen, was Embedded und Side-by-Side dabei technisch trennt, und die passenden Einstellungen im logistischen Integrationsprofil nennen.

# Zwei Wege in TM

| | Lieferbasiert | Auftragsbasiert |
|---|---|---|
| Wer treibt? | die Lieferabwicklung | die Transportplanung in TM |
| Reihenfolge | erst Lieferungen anlegen, dann plant TM für diese Lieferungen | TM plant zuerst auf Basis der Aufträge und schlägt dann vor, wann Lieferungen anzulegen sind |
| Lizenz | Basic Shipping oder Advanced TM | Advanced Transportation Management |

Die Wahl bestimmt, **wann und wie Lieferungen entstehen**.

# Ablauf lieferbasiert

1. Kundenauftrag oder Bestellung anlegen.
2. Lieferungen mit der normalen Lieferabwicklung anlegen.
3. Das System sendet die Lieferungen an TM.
4. TM legt Freight Units an und plant den Transport.
5. TM führt aus und meldet den Status an die Lieferabwicklung zurück.

Lieferungen lassen sich danach in der Lieferabwicklung oder in TM ändern.

# Ablauf auftragsbasiert

1. Kundenauftrag oder Bestellung anlegen.
2. Das System sendet den Auftrag an TM.
3. TM legt Freight Units an und plant den Transport.
4. TM legt nach dem Planungsergebnis die Lieferungen an.
5. Die Lieferinformationen gehen für die Ausführung zurück an TM.
6. TM gleicht die auftragsbasierte Planung mit den tatsächlichen Lieferungen ab ("konsumiert" sie).

Die Lieferungen bekommen Datum und Gruppierung aus den Transportrestriktionen, etwa Ressourcenverfügbarkeit und Transportdauern.

:::important
Auftragsbasierte Integration braucht die Lizenz **Advanced Transportation Management**. Lieferbasiert geht auch mit Basic Shipping.
:::

# Warum auftragsbasiert?

Die SAP-Hilfe nennt diese Vorteile der Auftragsintegration:

- Transport **vor** der Lieferanlage planen und so früher sehen, welcher Transport- und Ressourcenbedarf kommt
- Tendering, Subcontracting und Ausführung schon auf Basis von Aufträgen
- Terminierung von Kundenaufträgen
- Lieferungen nach Datum und Menge des Planungsergebnisses vorschlagen und anlegen

# Lieferintegration ohne Auftrag

Aus- und Anlieferungen aus LE lassen sich in TM integrieren, **egal ob TM die Lieferanlage ausgelöst hat** und auch dann, wenn der zugehörige Auftrag **nicht** an TM ging. Steuern lässt sich das über den Steuerschlüssel (siehe P022).

# Embedded und Side-by-Side

| | Embedded | Side-by-Side |
|---|---|---|
| Datenfluss | direkt, ohne Replikation | Webservice-/XML-Nachrichten (SAP Process Integration oder Punkt-zu-Punkt) |
| Was entsteht in TM? | Freight Units direkt aus Auftrag oder Lieferung, **ohne** TRQ, OTR oder DTR | auftragsbasierte (OTR) bzw. lieferbasierte Transportanforderung (DTR), daraus Freight Units |

OTR entstehen aus Kundenauftrag, Bestellung, Umlagerungsbestellung oder Lieferplan, DTR aus Aus- oder Anlieferung. Aus Sicht der Lieferabwicklung verhält sich beides gleich; OTR und DTR sind dort nicht sichtbar.

Beim externen TM-System legt man **OTR-Typen** und **DTR-Typen** im Customizing an (Integration > Logistics Integration > External TM System Integration). Welcher Typ gilt, bestimmen Bedingungen vom Typ `/SCMTMS/OTR_TYPE` bzw. `/SCMTMS/DTR_TYPE`.

:::pitfall
OTR und DTR gibt es nur bei Side-by-Side. In Embedded TM entsteht die Freight Unit direkt aus dem SD/MM/LE-Beleg.
:::

# Wann entstehen die Freight Units?

Sobald ein integrierter Auftrag oder eine integrierte Lieferung **gesichert** wird, legt TM Freight Units an oder aktualisiert sie. So reagiert TM laufend auf Änderungen.

Das logistische Integrationsprofil steuert dabei:

| Einstellung | Wirkung | U20-Feld |
|---|---|---|
| Freight Unit Building Rule | FUB-Regel für die automatische FU-Bildung | `FUB_RULE` |
| Bedingung für FUB-Regelfindung | FUB-Regel abhängig von Belegdaten | `FUB_RULE_COND` |
| Automatic Freight Unit Building | FUs automatisch nach dem Sichern oder manuell in einem eigenen Schritt | `AUTO_BUILD_FU` |
| Plan on Requested or Confirmed Quantities | nur für Aufträge: FUs aus angeforderten (01) oder bestätigten (02) Mengen | `PLN_REQ_CNF_QTY` |

U20, Profil `A001`: FUB-Regel `TM-FUBR-STANDARD`, automatische FU-Bildung an, Planung auf angeforderte Mengen.

# Quiz

:::quiz
Frage: Bei welcher Integrationsart legt TM die Lieferungen nach dem Planungsergebnis an?
- [x] auftragsbasiert
- [ ] lieferbasiert
- [ ] bei beiden
:::

:::quiz
Frage: Was entsteht in Embedded TM aus einem integrierten Kundenauftrag?
- [ ] eine OTR, daraus eine Freight Unit
- [x] direkt eine Freight Unit
- [ ] eine DTR
:::

:::quiz
Frage: Welche Integrationsart funktioniert auch mit Basic Shipping?
- [ ] auftragsbasiert
- [x] lieferbasiert
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir wollen schon zwei Wochen vor dem Versand sehen, wie viele Lkw wir brauchen, und die Lieferungen erst anlegen, wenn die Touren stehen. Bisher legen wir die Lieferungen sofort nach dem Auftrag an. Geht das mit TM, und was brauchen wir dafür?"
:::

:::solution Musterantwort
1. **Integrationsart:** auftragsbasiert. TM plant auf Basis der Kundenaufträge und schlägt danach vor, wann Lieferungen anzulegen sind. Das gibt früh eine Prognose des Transport- und Ressourcenbedarfs.
2. **Lizenz:** auftragsbasierte Integration braucht Advanced Transportation Management; Basic Shipping reicht nur für lieferbasiert.
3. **Ablauf:** Auftrag -> TM legt Freight Units an und plant -> TM legt Lieferungen nach Planungsergebnis an (Datum und Gruppierung aus Ressourcen und Transportdauern) -> Lieferungen gehen zur Ausführung zurück an TM.
4. **Einstellungen:** Steuerschlüssel mit Auftragsintegration für die Auftragsart; im logistischen Integrationsprofil FUB-Regel, automatische FU-Bildung und Planung auf angeforderte oder bestätigte Mengen.
5. **Embedded:** die Freight Units entstehen direkt aus dem Auftrag, ohne OTR.
:::

# Quellen

- SAP Learning, S4TM2 Unit 3 Lesson 1 "Defining Transportation Relevance for Orders and Deliveries": https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/defining-transportation-relevance-for-orders-and-deliveries
- SAP Learning, S48600 Unit 5 Lesson 1 "Defining Transportation Relevance": https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/defining-transportation-relevance_e77fed02-84d3-4932-845f-6c5eff448ccc
- SAP-Hilfe, S/4HANA 2025 FPS02, "Integration with Transportation Management" (Delivery Management): https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/c7894a248ca14f74aca67f97528e5ad7/8cf5c567e00b4266a55bf982405b4223.html
- SAP-Hilfe, S/4HANA 2025 FPS02, "Internal TM Component Integration": https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/e3dc5400c1cc41d1bc0ae0e7fd9aa5a2/04474a8485384e3fbfcb346d943b3217.html
- SAP-Hilfe, S/4HANA 2025 FPS02, "Configuring Integration of Orders and Deliveries" (External TM System): https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/e3dc5400c1cc41d1bc0ae0e7fd9aa5a2/746b06833d8546048fd2653be2f26eb8.html
- SAP-Hilfe, S/4HANA 2025 FPS02, "Logistics Integration Profile for SD, MM, and LE": https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/e3dc5400c1cc41d1bc0ae0e7fd9aa5a2/97d48bfd0f844230a11c634e0bccbb7b.html
- U20 Mandant 510, gesehen am 04.12.2026: Tabelle `/SCMTMS/C_LOINT`, Struktur `/SCMTMS/S_LOGINT_PRF_SETTINGS`, Domäne `/SCMTMS/PLN_REQ_CNF_QTY`.

## Karte
Frage: Was ist der Kernunterschied zwischen lieferbasierter und auftragsbasierter Integration?
Antwort: Lieferbasiert: erst Lieferungen, dann plant TM. Auftragsbasiert: TM plant zuerst auf Basis der Aufträge und schlägt dann vor, wann Lieferungen anzulegen sind.
Quelle: SAP-Hilfe "Integration with Transportation Management"

## Karte
Frage: Welche Lizenz braucht die auftragsbasierte Integration?
Antwort: Advanced Transportation Management. Lieferbasiert geht auch mit Basic Shipping.
Quelle: SAP-Hilfe "Integration with Transportation Management"

## Karte
Frage: Nenne die fünf Schritte der lieferbasierten Integration.
Antwort: Auftrag anlegen; Lieferungen anlegen; Lieferungen an TM; TM legt FUs an und plant; TM führt aus und meldet Status zurück.
Quelle: SAP-Hilfe "Integration with Transportation Management"

## Karte
Frage: Was macht TM bei auftragsbasierter Integration nach der Planung?
Antwort: TM legt die Lieferungen nach dem Planungsergebnis an; die Lieferinfos gehen zur Ausführung zurück, und TM gleicht die auftragsbasierte Planung mit den tatsächlichen Lieferungen ab.
Quelle: SAP-Hilfe "Integration with Transportation Management"

## Karte
Frage: Woher bekommen die von TM angelegten Lieferungen Datum und Gruppierung?
Antwort: Aus Transportrestriktionen wie Ressourcenverfügbarkeit und Transportdauern.
Quelle: SAP-Hilfe "Integration with Transportation Management"

## Karte
Frage: Nenne zwei Vorteile der Auftragsintegration laut SAP-Hilfe.
Antwort: z. B. Planung vor Lieferanlage (frühere Prognose von Transport- und Ressourcenbedarf); Tendering, Subcontracting und Ausführung schon auf Auftragsbasis.
Erklärung: Außerdem Terminierung von Kundenaufträgen und Lieferungsvorschläge nach Planungsergebnis.
Quelle: SAP-Hilfe "Internal TM Component Integration"

## Karte
Frage: Kann eine Lieferung in TM integriert werden, wenn ihr Auftrag nicht an TM ging?
Antwort: Ja. Lieferungen sind integrierbar, egal ob TM die Lieferanlage ausgelöst hat und auch ohne integrierten Auftrag.
Quelle: SAP-Hilfe "Internal TM Component Integration"

## Karte
Frage: Gibt es in Embedded TM eine OTR oder DTR?
Antwort: Nein. Aufträge und Lieferungen werden direkt ohne Replikation zu Freight Units, ohne TRQ, OTR oder DTR.
Quelle: SAP-Hilfe "Integration with Transportation Management"

## Karte
Frage: Was sind OTR und DTR, und aus welchen Belegen entstehen sie?
Antwort: Auftragsbasierte bzw. lieferbasierte Transportanforderung bei Side-by-Side. OTR aus Kundenauftrag, Bestellung, Umlagerungsbestellung, Lieferplan; DTR aus Aus- oder Anlieferung.
Quelle: S4TM2 U3 L1; S48600 U5 L1

## Karte
Frage: Wie wird bei einem externen TM-System der OTR- bzw. DTR-Typ bestimmt?
Antwort: Über Bedingungen vom Typ `/SCMTMS/OTR_TYPE` bzw. `/SCMTMS/DTR_TYPE`.
Quelle: SAP-Hilfe "Configuring Integration of Orders and Deliveries" (External TM System)

## Karte
Frage: Wann legt Embedded TM Freight Units zu einem integrierten Auftrag an oder aktualisiert sie?
Antwort: Sobald der Auftrag oder die Lieferung gesichert wird.
Quelle: SAP-Hilfe "Internal TM Component Integration"

## Karte
Frage: Was steuert "Automatic Freight Unit Building" im logistischen Integrationsprofil?
Antwort: Ob die FU-Bildung automatisch nach dem Sichern des Belegs läuft oder manuell in einem eigenen Schritt angestoßen wird.
Quelle: SAP-Hilfe "Logistics Integration Profile for SD, MM, and LE"

## Karte
Frage: Welche Werte hat "Plan on Requested or Confirmed Quantities", und für welche Belege gilt die Einstellung?
Antwort: 01 angeforderte Mengen, 02 bestätigte Mengen; sie ist auftragsbezogen.
Quelle: SAP-Hilfe "Logistics Integration Profile for SD, MM, and LE"; U20 Mandant 510, Domäne /SCMTMS/PLN_REQ_CNF_QTY
