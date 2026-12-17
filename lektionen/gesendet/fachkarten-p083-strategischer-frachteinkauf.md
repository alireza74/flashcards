---
bereich: SAP TM > Prozess
lektion: P083 Strategischer Frachteinkauf: Überblick
nummer: P083
stufe: 3
quellen: S4TM3 U6 L1 "Understanding Strategic Freight Procurement", Trade Lanes aus U6 L3, learning.sap.com
datum: 2026-12-11
---

# Lernziel

Du kennst den Zweck des **Strategic Freight Procurement (SFP)**, seine vier Schritte und den zentralen Beleg, den **Freight Agreement Master RFQ**.

# Wofür SFP da ist

Mit SFP kauft vor allem ein **Verlader** langfristige Transportleistungen bei LSPs oder Frachtführern ein. Auch ein LSP kann damit bei Frachtführern einkaufen, während er selbst Transporte für Kunden anbietet. Ergebnis sind **Freight Agreements**, also die Verträge zwischen Verlader und Frachtführer.

# Die vier Schritte

```diagram
Prepare RFQ : Bedarf ermitteln, ohne Frachtführer
> Master RFQ angelegt
Submit RFQ : Frachtführer, Genehmigung, Einzel-RFQs
> Antworten
Evaluate responses and optimize : Ranglisten, Geschäftsanteile, Verhandlungsrunden
> Vergabe
Generate agreements : Freight Agreements
```

1. **Prepare RFQ:** noch kein Kontakt zum Frachtführer. Historische Transporte dienen als Prognose für die nächste Periode. Der Bedarf wird nach Trade Lane, Commodity Code oder Verkehrsart in Szenarien geteilt. Dafür muss nicht TM genutzt werden, Altsysteme gehen auch. Am Ende steht der **Freight Agreement Master RFQ** mit allen Bedarfen.
2. **Submit RFQ:** die Frachtführer kommen in den Master RFQ, bei Bedarf mit **Ziel-Geschäftsanteilen** (target business shares). Nach der optionalen Genehmigung in der Einkaufsorganisation entstehen **Einzel-RFQs** je Frachtführer und werden gesendet.
3. **Evaluate responses and optimize:** Antworten vergleichen. TM erstellt Ranglisten und schlägt optimale Geschäftsanteile vor; Verhandlungsrunden sind möglich.
4. **Generate agreements:** Vergabe an die gewählten Frachtführer; die Freight Agreements entstehen mit einem Klick.

# Trade Lane und Transportation Lane

| | Trade Lane | Transportation Lane |
|---|---|---|
| Zweck | geografischer Bereich oder Relation für Verträge, TCM, Analytics | Planung und Carrier Selection |
| Optimizer-Planung | kein Einfluss | wichtig |
| Aufbau | Quelle und Ziel (along) oder nur Quelle bzw. nur Ziel; Lokationen oder Zonen | - |

Trade Lanes können bei Allocations die Carrier Selection einschränken.

:::important
Der Master RFQ ist der zentrale Beleg. Alles danach (Einzel-RFQs, Antworten, Vergabe) hängt an ihm.
:::

:::quiz
Frage: In welchem SFP-Schritt gibt es noch keinen Kontakt zum Frachtführer?
- [x] Prepare RFQ
- [ ] Submit RFQ
- [ ] Evaluate responses and optimize
- [ ] Generate agreements
:::

:::quiz
Frage: Was beeinflusst eine Trade Lane nicht?
- [x] die Planung des Optimizers
- [ ] Analytics
- [ ] Freight Agreements
Erklärung: Für die Optimizer-Planung sind Transportation Lanes wichtig.
:::

## Karte
Frage: Was ist Strategic Freight Procurement (SFP) in SAP TM?
Antwort: Der Prozess, mit dem vor allem ein Verlader langfristige Transportleistungen bei LSPs oder Frachtführern einkauft; Ergebnis sind Freight Agreements.
Erklärung: Auch LSPs können damit bei Frachtführern einkaufen.
Quelle: S4TM3 U6 L1 "Understanding Strategic Freight Procurement"

## Karte
Frage: Welche 4 Schritte hat Strategic Freight Procurement, in Reihenfolge?
Antwort:
1. Prepare RFQ
2. Submit RFQ
3. Evaluate responses and optimize
4. Generate agreements
Quelle: S4TM3 U6 L1 "Understanding Strategic Freight Procurement"

## Karte
Frage: Was passiert im SFP-Schritt Prepare RFQ?
Antwort: Ohne Frachtführer den Bedarf ermitteln: historische Transporte als Prognose, Bedarf nach Trade Lane, Commodity Code oder Verkehrsart in Szenarien teilen, am Ende den Freight Agreement Master RFQ anlegen.
Erklärung: Analyse und Prognose müssen nicht in TM laufen.
Quelle: S4TM3 U6 L1 "Understanding Strategic Freight Procurement"

## Karte
Frage: Was ist der zentrale Beleg im Strategic Freight Procurement?
Antwort: Der Freight Agreement Master RFQ.
Erklärung: Er enthält alle Bedarfe und Klassifizierungen des Verladers und die beteiligten Frachtführer.
Quelle: S4TM3 U6 L1 "Understanding Strategic Freight Procurement"

## Karte
Frage: Was passiert im SFP-Schritt Submit RFQ?
Antwort: Frachtführer kommen in den Master RFQ, bei Bedarf mit Ziel-Geschäftsanteilen; nach optionaler Genehmigung entstehen Einzel-RFQs je Frachtführer und werden gesendet.
Quelle: S4TM3 U6 L1 "Understanding Strategic Freight Procurement"

## Karte
Frage: Wie unterstützt TM den SFP-Schritt Evaluate responses and optimize?
Antwort: Mit Ranglisten, Vorschlägen für optimale Geschäftsanteile und Verhandlungsrunden mit den Frachtführern.
Quelle: S4TM3 U6 L1 "Understanding Strategic Freight Procurement"

## Karte
Frage: Was entsteht im SFP-Schritt Generate agreements?
Antwort: Freight Agreements für die ausgewählten Frachtführer, mit einem Klick erzeugt.
Erklärung: Das Freight Agreement ist der Vertrag zwischen Verlader und Frachtführer.
Quelle: S4TM3 U6 L1 "Understanding Strategic Freight Procurement"

## Karte
Frage: Was ist eine Trade Lane in SAP TM?
Antwort: Ein geografischer Bereich oder eine Relation: Quelle und Ziel (along) oder nur Quelle bzw. nur Ziel, jeweils Lokationen oder Zonen.
Quelle: S4TM3 U6 L3 "Submitting and Evaluating Quotations and Award Process"

## Karte
Frage: Worin unterscheiden sich Trade Lane und Transportation Lane?
Antwort:
- Transportation Lane: wichtig für Optimizer-Planung und Carrier Selection.
- Trade Lane: kein Einfluss auf die Optimizer-Planung; Stammdaten für TCM, Analytics, teils Restriktion bei Allocations.
Quelle: S4TM3 U6 L3 "Submitting and Evaluating Quotations and Award Process"

## Karte
Frage: Wer kann Strategic Freight Procurement nutzen?
Antwort:
- vor allem Verlader (Einkauf bei LSPs oder Frachtführern)
- auch LSPs (Einkauf bei Frachtführern)
Quelle: S4TM3 U6 L1 "Understanding Strategic Freight Procurement"
