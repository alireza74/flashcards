---
bereich: SAP TM > Prozess
lektion: P025 Freight Unit Building: Regeln und Strategien
nummer: P025
stufe: 2
quellen: SAP Learning S4TM2 U3 L2 "Creating Freight Units"; S48600 U5 L2 "Defining Freight Units"; U20 Mandant 510 (/SCMTMS/D_FUBRT, Domäne /SCMTMS/FU_STRATEGY, /SCTM/STRATHDT)
---

# Lernziel

Nach dieser Lektion kannst du erklären, wie TM die FUB-Regel findet, welche Mengen und Kennzeichen in der Regel die Größe der Freight Units bestimmen und welche drei Konsolidierungsstrategien es gibt.

# Wie findet TM die FUB-Regel?

Die **FUB-Regel** (Freight Unit Building Rule) legt fest, wie Freight Units gebildet werden. TM sucht sie in drei Stufen:

1. **Bedingung** im logistischen Integrationsprofil. Keine Bedingung oder kein Ergebnis -> weiter.
2. **FUB-Regel** im logistischen Integrationsprofil. Keine gepflegt -> weiter.
3. **Standardeinstellungen**.

```diagram
Bedingung im Profil : Ergebnis?
> nein
FUB-Regel im Profil : gepflegt?
> nein
Standardeinstellungen
```

# Was passiert beim Bilden?

FUs entstehen automatisch, sobald für einen Bedarf (Kundenauftrag, Bestellung, Lieferung, Speditionsauftrag, OTR, DTR) Transportrelevanz festgestellt ist. Dabei berücksichtigt das System **bereits vorhandene FUs** zu diesem Bedarf.

Zuerst gruppiert es die Positionen nach

- **harten Restriktionen:** Quell- und Ziellokation, Abhol- und Liefertermine,
- **Belegattributen und Verpackungsinformationen,**
- **Inkompatibilitäten.**


# Die Mengen in der FUB-Regel

| Einstellung | Bedeutung |
|---|---|
| **Kritische Menge** (Pflicht) | primäre Mengeneinheit, nach der eine Position in mehrere FUs gesplittet werden kann |
| **Planungsmengen** | z. B. Gewicht, Volumen; jede wird in der Planung für die Kapazitätsprüfung genutzt und in die FU kopiert |
| **Split-Menge** | maximale Kapazität einer FU |
| **Rundungsmenge** | die FU wird als Vielfaches davon berechnet |
| **Item Split Allowed** | eine Position, die die Split-Menge übersteigt, wird beim Bilden gesplittet |
| **Equipmenttyp** | die Kapazität des Equipments wird berücksichtigt; zusammengefasste Positionen werden ins Equipment geladen |

Beispiel aus dem Kurs: 5 t Zement, transportierbar nur in Chargen zu 500 kg. Split-Menge 500 kg -> das System bildet **10 FUs**.

# Inkompatibilitäten

Manche Waren dürfen nicht zusammen fahren, etwa Eiscreme und Ketchup (verschiedene Temperaturen). Schoko- und Erdbeereis aus demselben Auftrag dürfen dagegen in eine FU. Dafür definiert man **Inkompatibilitätseinstellungen** und ordnet sie der FUB-Regel zu (Bereich "Freight unit building", P019).

# Drei Konsolidierungsstrategien

| Strategie | Wirkung | U20-Wert |
|---|---|---|
| Consolidate per Item | je Position eine eigene FU | `I` |
| Consolidate per Request (Compatible Parts) | alle Positionen eines Belegs in eine FU; Kompatibilitätsregeln gruppieren ähnliche Positionen | `M` |
| Consolidate as Much as Possible | mehrere Transportanforderungen in eine FU, wenn kein anderer Grund zum Splitten besteht | `P` |

:::pitfall
"Consolidate as Much as Possible" geht laut Kurs **nur**, wenn die FUs per Batch-Report gebildet werden.
:::

# Strategien des Process Controllers

Neben der Konsolidierungsstrategie hat die FUB-Regel eine **Process-Controller-Strategie**. SAP liefert dafür die Standardstrategie **FUB_AUTO**. Über den Process Controller lässt sich die FU-Bildung mit **ABAP-Coding** an Kundenanforderungen anpassen.

In U20 (Service `FU_BUILDER`, Tabelle `/SCTM/STRATHDT`):

| Strategie | Text |
|---|---|
| `FUB_AUTO` | Automatic Freight Unit Building |
| `FUB_DG` | Automatic Freight Unit Building with DG check |

# Im System

Die FUB-Regel ist ein eigenes Business Object; ihre Wurzeltabelle in U20 ist `/SCMTMS/D_FUBRT`, die Planungsmengen liegen in `/SCMTMS/D_FUBRPQ`. Die Regel `TM-FUBR-STANDARD` in U20 Mandant 510:

| Feld | Wert |
|---|---|
| `FU_STRATEGY` | `M` (per Request, Compatible Parts) |
| `ITM_SPLIT_ALLOW` | `X` |
| `FUB_PC_STRATEGY` | `FUB_DG` |
| `FU_TYPE` | `ZFU1` |
| `CRITICAL_QTY` | `GRO_WEI_VAL` |

Die Regel bestimmt also auch den **Freight-Unit-Typ** der erzeugten FUs.

# Quiz

:::quiz
Frage: Im logistischen Integrationsprofil ist eine Bedingung gepflegt, sie liefert aber kein Ergebnis. Was prüft TM als Nächstes?
- [x] die FUB-Regel im Profil
- [ ] die Standardeinstellungen
- [ ] gar nichts, die FU-Bildung bricht ab
:::

:::quiz
Frage: 5 t Zement, Split-Menge 500 kg, Item Split Allowed. Wie viele FUs entstehen?
- [ ] 1
- [ ] 5
- [x] 10
:::

:::quiz
Frage: Welche Strategie geht nur bei FU-Bildung per Batch-Report?
- [ ] Consolidate per Item
- [ ] Consolidate per Request (Compatible Parts)
- [x] Consolidate as Much as Possible
:::

# Szenario-Übung

:::exam Kundenfrage
"Unsere Lkw nehmen höchstens 24 Paletten. Ein Kundenauftrag hat oft 60 Paletten Tiefkühlware und einige Paletten Trockenware. Heute entsteht pro Auftrag eine einzige riesige Freight Unit, die kein Lkw fassen kann. Wie stellen wir das um?"
:::

:::solution Musterantwort
1. **Regelfindung prüfen:** Welche FUB-Regel greift? Erst die Bedingung im logistischen Integrationsprofil, dann die Regel im Profil, sonst Standard.
2. **Split:** In der FUB-Regel eine passende kritische Menge und eine Split-Menge als Obergrenze je FU pflegen und "Item Split Allowed" setzen. Dann splittet TM große Positionen in mehrere FUs.
3. **Trennen:** Tiefkühl- und Trockenware per Inkompatibilität in der FUB-Regel trennen; die Strategie "Consolidate per Request (Compatible Parts)" fasst nur verträgliche Positionen eines Auftrags zusammen.
4. **Equipment:** Wird ein Equipmenttyp in der Regel gepflegt, berücksichtigt die FU-Bildung dessen Kapazität.
5. **Sonderwünsche:** Reicht das nicht, lässt sich die FU-Bildung über eine eigene Process-Controller-Strategie per ABAP anpassen (Standard: FUB_AUTO).
:::

# Quellen

- SAP Learning, S4TM2 Unit 3 Lesson 2 "Creating Freight Units": https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/creating-freight-units
- SAP Learning, S48600 Unit 5 Lesson 2 "Defining Freight Units": https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/defining-freight-units_fcd36188-4570-42f8-8411-68eec949c911
- U20 Mandant 510, gesehen am 04.12.2026: Tabellen `/SCMTMS/D_FUBRT` (Regel TM-FUBR-STANDARD), `/SCMTMS/D_FUBRPQ`, Struktur `/SCMTMS/S_FUBR_CONTROL`, Domäne `/SCMTMS/FU_STRATEGY`, Tabelle `/SCTM/STRATHDT` (Service FU_BUILDER).

## Karte
Frage: In welcher Reihenfolge findet TM die FUB-Regel?
Antwort: 1. Bedingung im logistischen Integrationsprofil; 2. FUB-Regel im Profil; 3. Standardeinstellungen.
Quelle: S4TM2 U3 L2; S48600 U5 L2

## Karte
Frage: Wonach gruppiert TM die Positionen zuerst, bevor es FUs bildet?
Antwort: Nach harten Restriktionen (Quell-/Ziellokation, Abhol-/Liefertermine), nach Belegattributen und Verpackungsinformationen, nach Inkompatibilitäten.
Quelle: S4TM2 U3 L2

## Karte
Frage: Was ist die kritische Menge in der FUB-Regel?
Antwort: Die primäre Mengeneinheit, nach der eine Position in mehrere Freight Units gesplittet werden kann. Sie ist Pflicht.
Quelle: S4TM2 U3 L2; S48600 U5 L2

## Karte
Frage: Was passiert mit den Planungsmengen (z. B. Gewicht, Volumen) einer FUB-Regel?
Antwort: Jede wird in der Planung für die Kapazitätsprüfung genutzt und in die Freight Unit kopiert.
Quelle: S4TM2 U3 L2

## Karte
Frage: Was bedeuten Split-Menge und Rundungsmenge?
Antwort: Split-Menge = maximale Kapazität einer FU; die FU wird als Vielfaches der Rundungsmenge berechnet.
Quelle: S4TM2 U3 L2

## Karte
Frage: Was bewirkt "Item Split Allowed"?
Antwort: Übersteigt eine Position die Split-Menge, wird sie beim Bilden auf mehrere FUs gesplittet.
Quelle: S4TM2 U3 L2

## Karte
Frage: 5 t Zement, nur in Chargen zu 500 kg transportierbar. Wie bildet TM die FUs?
Antwort: Split-Menge 500 kg -> 10 Freight Units.
Quelle: S4TM2 U3 L2

## Karte
Frage: Was bewirkt ein Equipmenttyp in der FUB-Regel?
Antwort: Die Kapazität des Equipments wird bei der FU-Bildung berücksichtigt; die zusammengefassten Positionen werden ins Equipment geladen.
Quelle: S4TM2 U3 L2

## Karte
Frage: Wie trennt man in der FU-Bildung Waren, die nicht zusammen fahren dürfen (z. B. Eiscreme und Ketchup)?
Antwort: Inkompatibilitätseinstellungen definieren und der FUB-Regel zuordnen.
Quelle: S48600 U5 L2

## Karte
Frage: Nenne die drei Konsolidierungsstrategien der FUB-Regel.
Antwort: Consolidate per Item (je Position eine FU); Consolidate per Request (Compatible Parts) (alle verträglichen Positionen eines Belegs in eine FU); Consolidate as Much as Possible (mehrere Anforderungen in eine FU).
Quelle: S4TM2 U3 L2; U20 Mandant 510, Domäne /SCMTMS/FU_STRATEGY

## Karte
Frage: Welche Einschränkung hat "Consolidate as Much as Possible"?
Antwort: Sie geht nur bei FU-Bildung per Batch-Report.
Quelle: S4TM2 U3 L2

## Karte
Frage: Welche Process-Controller-Standardstrategie liefert SAP für die FU-Bildung, und wozu dient der Process Controller?
Antwort: FUB_AUTO. Über den Process Controller lässt sich die FU-Bildung per ABAP-Coding an Kundenanforderungen anpassen.
Erklärung: In U20 gibt es zusätzlich FUB_DG (mit Gefahrgutprüfung).
Quelle: S4TM2 U3 L2; U20 Mandant 510, /SCTM/STRATHDT

## Karte
Frage: Wo liegt die FUB-Regel in U20, und welche Strategie hat TM-FUBR-STANDARD?
Antwort: Wurzeltabelle `/SCMTMS/D_FUBRT`; TM-FUBR-STANDARD hat `FU_STRATEGY = M` (per Request, Compatible Parts), Item Split erlaubt, FU-Typ ZFU1.
Quelle: U20 Mandant 510, /SCMTMS/D_FUBRT
