---
bereich: SAP TM > Prozess
lektion: P063 Skalen und Berechnungsbasis 2
nummer: P063
stufe: 3
quellen: SAP Learning S4TM3 U2 L2 "Maintaining Scale and Calculation Bases"; S48600 U8 L1; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du eine eigene Calculation Base anlegen, Scale Templates in Customizing und Stammdaten unterscheiden und eine Scale mit Scale Type, Mengeneinheit, Rundung und Calculation Type anlegen.

# Eigene Calculation Base

Eine eigene Calculation Base braucht immer eine **Scale Base** (P062). Der Weg hat drei Schritte:

1. **Kommunikationsstruktur erweitern:** Include `/SCMTMS/INCL_EEW_TCC_CB` um das Feld ergänzen. Der Komponentenname muss so heißen wie im zugrundeliegenden Beleg. Das Feld wird dann automatisch in die interne Kommunikationsstruktur kopiert und steht der Engine zur Verfügung.
2. **Customizing:** in Define Calculation Bases einen Eintrag mit dem neuen Feld als Field Assignment anlegen, Scale Base und Eigenschaften setzen.
3. **Zusatzlogik (optional):** BAdI `/SCMTMS/TCC_BO_DATA_ACCESS`, Methode `GET_CALC_BASE_VALUES`, und im Customizing das BAdI-Kennzeichen setzen. Alternativ eine Helper-Klasse mit dem Interface `/SCMTMS/IF_TCC_CALC_BASE`; Beispiele sind die Klassen `/SCMTMS/CL_TCC_CB_*`.

In U20: Das BAdI liegt im Enhancement Spot `/SCMTMS/FE_TCC_CORE` (Paket `/SCMTMS/FE_TCC_ENGINE`), Interface `/SCMTMS/IF_TCC_BO_DATA_ACCESS`, nur eine Implementierung aktiv (Single Use). Das Helper-Interface `/SCMTMS/IF_TCC_CALC_BASE` hat die Methode `GET_CALC_BASE_VALUES` mit den Importparametern `IT_REQUESTS` und `IT_CALC_BASE_KEYS`.

Gibt es auch ein Field Assignment, ruft TM BAdI oder Helper-Klasse erst nach dem Lesen aus der Kommunikationsstruktur.

:::important Neue Resolution Base
Mit einer neuen Scale und Calculation Base braucht man oft auch eine neue Resolution Base: Eintrag in der Tabelle `/SCMTMS/C_RES_BS` (früher Customizing, heute ausgelieferte Steuertabelle; nur der Name wird gepflegt) und Logik im BAdI `/SCMTMS/TCC_BO_DATA_ACCESS`.

In U20 stehen in `/SCMTMS/C_RES_BS` diese Resolution Bases: ACTIVE_RESOURCE, BOOKING, CONSIGNMENT, CONTAINER, MAIN_ITEM, PACKAGE, PASSIVE_RESOURCE, PRODUCT, RESOURCE, ROOT, SERVICE, STAGE.
:::

# Scale Templates

Ein **Scale Template** legt eine Scale automatisch an. Es ist optional, eine Scale geht auch von Hand. Vorteil: Die Scale Items sind vorgegeben, das spart Pflege und vermeidet Tippfehler.

Ein Scale Template enthält Name, Scale Type, Scale Base und optional Items. Man kann es auf zwei Wegen anlegen:

| | Customizing | Stammdaten (Fiori Launchpad) |
|---|---|---|
| Transport | transportierbar | nicht transportierbar |
| Berechtigung | Customizing-Berechtigung | auch ohne Customizing-Berechtigung |
| Items für Same Scales | nicht möglich (hängen von Stammdaten ab) | möglich |

Customizing-Pfad: Transportation Management > Basic Functions > Charge Calculation > Basic Settings > Templates > **Define Scale Templates**. In der Charge Management Worklist stehen Stammdaten- und Customizing-Vorlagen in eigenen Queries.

# Scale anlegen

Scales sind die Dimensionen der Rate Tables, ohne Scale keine Raten. Man legt sie als eigene Stammdaten an (dann in mehreren Rate Tables wiederverwendbar) oder direkt bei der Pflege der Rate Table. Items gibt es z. B. nach Mengen, Volumen, Gewichten, Entfernungen oder Punkten.

Fiori Launchpad: Charge Management > **Create Scale**

| Feld | Bedeutung | Beispiele |
|---|---|---|
| Scale Base | wonach die Rate sich richtet | Length, Partner, Weight |
| Scale Type | sind die Werte Unter- oder Obergrenzen der Stufen | Base, To, Same |
| Scale Unit of Measure | Mengeneinheit der Stufen; Pflicht, wenn für die Scale Base relevant | KG, LB, Day, Mile, KM |
| Rounding Profile | rundet den Eingabewert vor dem Zugriff, um die richtige Stufe zu finden | auf 0,01 oder 10,00 |
| Calculation Type | absolute oder relative; Vorschlag für die Rate-Table-Pflege | |

| Scale Type | gilt für |
|---|---|
| **Base Scale** | ab einem Wert aufwärts (>=) |
| **To Scale** | bis zu einem Wert (<=) |
| **Same Scale** | genau einen Wert (=) |

:::pitfall Calculation Type
**Relative** geht nur bei numerischen Scale Bases (Gewicht, Entfernung, Länge). Nicht-numerische Scales (Region, Transportation Zone, Business Partner) sind immer **absolute**.
:::

# Quiz

:::quiz
Frage: Welcher Scale Type gilt für genau einen Wert?
- [ ] Base Scale
- [ ] To Scale
- [x] Same Scale
:::

:::quiz
Frage: Welche Methode im BAdI `/SCMTMS/TCC_BO_DATA_ACCESS` liefert Werte für eine eigene Calculation Base?
- [x] `GET_CALC_BASE_VALUES`
- [ ] `SCALE_ITEM_PROP`
- [ ] `CALCCHARG`
:::

:::quiz
Frage: Was geht nur mit Scale Templates als Stammdaten, nicht im Customizing?
- [ ] Transport in andere Systeme
- [x] Items für Same Scales
- [ ] Scale Type festlegen
:::

# Szenario-Übung

:::exam Kundenfrage
"Unsere Rate-Pfleger tippen bei jeder neuen Rate Table dieselben Gewichtsstufen ein und vertippen sich oft. Sie haben keine Customizing-Berechtigung. Außerdem soll ein Kundenfeld aus der Freight Order als Berechnungsbasis dienen, mit etwas Zusatzlogik."
:::

:::solution Musterantwort
1. **Vorlage:** Scale Template mit vordefinierten Gewichtsstufen; als Stammdaten-Vorlage im Fiori Launchpad, da ohne Customizing-Berechtigung (dann nicht transportierbar). Soll sie transportiert werden: Define Scale Templates im Customizing.
2. **Scale:** Scale Base Weight, Scale Type passend (Base oder To), Mengeneinheit z. B. KG, Rounding Profile, Calculation Type relative.
3. **Eigenes Feld:** Include `/SCMTMS/INCL_EEW_TCC_CB` erweitern (Name wie im Beleg), Calculation Base in Define Calculation Bases mit Field Assignment und Scale Base.
4. **Zusatzlogik:** `GET_CALC_BASE_VALUES` im BAdI `/SCMTMS/TCC_BO_DATA_ACCESS`, BAdI-Kennzeichen setzen, oder Helper-Klasse mit `/SCMTMS/IF_TCC_CALC_BASE`.
:::

# Quellen

- SAP Learning S4TM3, Unit 2 "Maintaining Scale and Calculation Bases", gelesen am 11.12.2026.
- SAP Learning S48600, Unit 8 "Managing Charge Calculation Master Data", gelesen am 11.12.2026.
- U20 Mandant 510: `/SCMTMS/C_RES_BS`, BADI_MAIN/BADI_SPOT, `/SCMTMS/IF_TCC_CALC_BASE`, `/SCMTMS/INCL_EEW_TCC_CB`, geprüft am 11.12.2026.

## Karte
Frage: Was braucht eine eigene Calculation Base immer?
Antwort: Eine Scale Base.
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Welches Include erweitert man für ein eigenes Feld einer Calculation Base?
Antwort: `/SCMTMS/INCL_EEW_TCC_CB`
Erklärung: Der Komponentenname muss so heißen wie im zugrundeliegenden Beleg.
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Welches BAdI und welche Methode nutzt man für Zusatzlogik einer Calculation Base?
Antwort: BAdI `/SCMTMS/TCC_BO_DATA_ACCESS`, Methode `GET_CALC_BASE_VALUES`
Erklärung: Im Customizing der Calculation Base das BAdI-Kennzeichen setzen.
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Welches Interface implementiert eine Helper-Klasse für eine Calculation Base?
Antwort: `/SCMTMS/IF_TCC_CALC_BASE`
Erklärung: Beispiele sind die Klassen `/SCMTMS/CL_TCC_CB_*`.
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: In welcher Tabelle legt man eine neue Resolution Base an?
Antwort: `/SCMTMS/C_RES_BS`
Erklärung: Heute ausgelieferte Steuertabelle, nur der Name wird gepflegt; Logik im BAdI `/SCMTMS/TCC_BO_DATA_ACCESS`.
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Wozu dient ein Scale Template?
Antwort: Es legt eine Scale mit vordefinierten Items automatisch an.
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Worin unterscheiden sich Scale Templates im Customizing und als Stammdaten?
Antwort:
- Customizing: transportierbar, keine Items für Same Scales
- Stammdaten: nicht transportierbar, ohne Customizing-Berechtigung, Items für Same Scales möglich
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Wo pflegt man Scale Templates im Customizing?
Antwort: Transportation Management > Basic Functions > Charge Calculation > Basic Settings > Templates > Define Scale Templates
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Welche 3 Scale Types gibt es?
Antwort:
- Base Scale: ab einem Wert (>=)
- To Scale: bis zu einem Wert (<=)
- Same Scale: genau ein Wert (=)
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Mit welcher Fiori-App legt man eine Scale an?
Antwort: Charge Management > Create Scale
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Was macht das Rounding Profile einer Scale?
Antwort: Es rundet den Eingabewert vor dem Zugriff auf die Rate Table, damit die richtige Stufe gefunden wird.
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Wann ist die Mengeneinheit einer Scale Pflicht?
Antwort: Wenn sie für die Scale Base relevant ist, z. B. bei Gewicht.
Quelle: SAP Learning S48600 U8 L1

## Karte
Frage: Für welche Scales gilt Calculation Type absolute und für welche relative?
Antwort:
- absolute: nicht-numerisch (Region, Transportation Zone, Business Partner)
- relative: nur numerisch (Gewicht, Entfernung, Länge)
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Frage: Warum legt man Scales besser als eigene Stammdaten an statt in der Rate Table?
Antwort: Dann kann man sie in mehreren Rate Tables wiederverwenden.
Quelle: SAP Learning S4TM3 U2 L2

## Karte
Bereich: SAP TM > Technik
Frage: Welche Resolution Bases stehen in U20 in `/SCMTMS/C_RES_BS` (5 Beispiele)?
Antwort:
- ROOT
- STAGE
- CONTAINER
- PACKAGE
- PRODUCT
Erklärung: Dazu ACTIVE_RESOURCE, BOOKING, CONSIGNMENT, MAIN_ITEM, PASSIVE_RESOURCE, RESOURCE, SERVICE.
Quelle: U20 Mandant 510, Tabelle `/SCMTMS/C_RES_BS`

## Karte
Bereich: SAP TM > Technik
Frage: In welchem Enhancement Spot liegt das BAdI `/SCMTMS/TCC_BO_DATA_ACCESS` und welches Interface hat es?
Antwort: Spot `/SCMTMS/FE_TCC_CORE`, Interface `/SCMTMS/IF_TCC_BO_DATA_ACCESS`
Erklärung: Single Use, also nur eine aktive Implementierung.
Quelle: U20 Mandant 510, BADI_MAIN und BADI_SPOT
