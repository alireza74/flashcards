---
bereich: SAP TM > Technik
lektion: T057 Conditions technisch: Customizing
nummer: T057
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 4.3, 4.3.1; U20 Mandant 510 (/SCMTMS/C_CONDTY, /SCMTMS/C_CONDTT, /SCMTMS/C_CN_DAL, /SCMTMS/C_DAD)
---

# Lernziel

Nach dieser Lektion kennst du den technischen Aufbau von Conditions: Condition Type, Data Access Definition und deren Verknüpfung, und findest sie in den Customizing-Tabellen in U20.

# Wozu Conditions

Conditions (Bedingungen) beeinflussen die Geschäftslogik von TM. Sie dienen als **Filter** und zur **automatischen Entscheidung** in vielen Bereichen. Die Prozesssicht kennst du aus P018.

Eine Condition nimmt **Eingabewerte**, z. B. Attribute eines TM-BOs, und bildet sie auf **Ausgabewerte** ab. Die Ausgabe kann sein:

- ein **Boolean** (BO-Instanz auswählen: ja/nein),
- ein **einfacher Wert**, z. B. die ID eines Geschäftspartners,
- eine **Menge von Werten**, also eine Struktur.

Beispiel: In der Speditionsauftragsart hängt eine Condition, die die **FUB-Regel** ermittelt, etwa aus Quell- und Ziellokation.

# Condition Type und Data Access Definition

Zwei Customizing-Objekte tragen das Ganze:

| Objekt | Legt fest |
|---|---|
| **Condition Type** (Bedingungsart) | mögliche Eingabewerte und die Ausgabe aller Conditions dieses Typs |
| **Data Access Definition** (DAD, Datenzugriffsdefinition) | wie ein Eingabewert zur Laufzeit gelesen wird |

Eine DAD liest entweder **generisch** ein Attribut eines BO-Knotens (nur Konfiguration) oder über eine **Klassenmethode** (Implementierung nötig). Details in T058.

Einem Condition Type ordnet man **eine oder mehrere DADs** zu. Wer eine Condition dieses Typs anlegt, baut ihren Input aus diesen DADs auf.

SAP liefert Condition Types und DADs aus. Kunden und Partner können **eigene** anlegen. SPRO-Pfad: SAP Transportation Management > Transportation Management > Basic Functions > **Conditions**.

# Beispiel /SCMTMS/FUBR

Laut Guide ermittelt `/SCMTMS/FUBR` die FUB-Regel für Speditionsaufträge. Eingabe: Speditionsauftragsart und Produkt-ID der Position. Ausgabe: die FUB-Regel-ID. Eine Condition dieses Typs kann die Art, das Produkt oder beides nutzen.

# In U20 nachsehen

| Tabelle | Inhalt |
|---|---|
| `/SCMTMS/C_CONDTY` | Condition Types, Schlüssel `COND_TYPE`, Ausgabestruktur `STRUCTURE_OUT` |
| `/SCMTMS/C_CONDTT` | Texte der Condition Types |
| `/SCMTMS/C_CN_DAL` | Verknüpfung Condition Type - DAD |
| `/SCMTMS/C_DAD` | Data Access Definitions |

Für `/SCMTMS/FUBR` zeigt U20:

- Text: "Frachteinheitsbildungsregel ermitteln", Ausgabestruktur `/SCMTMS/FUBR_ID`.
- 12 DADs in `/SCMTMS/C_CN_DAL`, u. a. `/SCMTMS/TRQ_TYPE`, `/SCMTMS/TRQ_ITEM_PRD`, `/SCMTMS/TRQ_ITEM_WEI`, `/SCMTMS/TRQ_ITEM_VOL`.

:::pitfall
Kap. 4.3.1 des Guides nennt die DAD `/SCMTMS/TRQ`, Kap. 4.3.4 `/SCMTMS/TRQ_TYPE`. In U20 heißt die DAD für die Speditionsauftragsart `/SCMTMS/TRQ_TYPE` (liest `/SCMTMS/TRQ`, Knoten `ROOT`, Feld `TRQ_TYPE`).
:::

Kundeneigene Condition Types gibt es in U20 auch, z. B. `ZTAO_COND_TYPE` "Taos Bedingungsart" mit Ausgabestruktur `ZTAO_S_COND_VALUES`. Andere Ausgaben zeigen die Spannweite: `TCM_CALC` gibt `BOOLE_D` zurück, `TCM_RATE` eine Tarifpreistabellen-ID.

# Quiz

:::quiz
Frage: Was legt ein Condition Type fest?
- [x] Mögliche Eingabewerte und die Ausgabe seiner Conditions
- [ ] Nur den Text der Condition
- [ ] Die BRFplus-Entscheidungstabelle selbst
:::

:::quiz
Frage: Wozu dient eine Data Access Definition?
- [ ] Sie speichert das Ergebnis der Condition
- [x] Sie legt fest, wie ein Eingabewert zur Laufzeit gelesen wird
- [ ] Sie ordnet die Condition einer Belegart zu
:::

:::quiz
Frage: In welcher Tabelle steht, welche DADs zu einem Condition Type gehören?
- [ ] `/SCMTMS/C_CONDTT`
- [x] `/SCMTMS/C_CN_DAL`
- [ ] `/SCMTMS/C_CONDTY`
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 4.3 "Conditions", 4.3.1 "Customizing: Condition Types and Data Access Definitions".
- U20 Mandant 510: `/SCMTMS/C_CONDTY`, `/SCMTMS/C_CONDTT`, `/SCMTMS/C_CN_DAL`, `/SCMTMS/C_DAD`.

## Karte
Frage: Wofür werden Conditions in TM eingesetzt?
Antwort: Als Filter und zur automatischen Entscheidungsfindung in vielen Bereichen von TM.
Quelle: Enhancement Guide 4.3

## Karte
Frage: Welche drei Arten von Ausgabe kann eine Condition liefern?
Antwort: Einen Boolean (Instanz auswählen ja/nein), einen einfachen Wert (z. B. Geschäftspartner-ID) oder eine Menge von Ausgabewerten.
Quelle: Enhancement Guide 4.3

## Karte
Frage: Was definiert ein Condition Type?
Antwort: Die möglichen Eingabewerte und die Ausgabe der Conditions dieses Typs.
Quelle: Enhancement Guide 4.3.1

## Karte
Frage: Was definiert eine Data Access Definition (DAD)?
Antwort: Wie der Inhalt eines Eingabewerts zur Laufzeit gelesen wird.
Quelle: Enhancement Guide 4.3.1

## Karte
Frage: Auf welche zwei grundsätzlichen Arten liest eine DAD laut Kap. 4.3.1 ihre Daten?
Antwort: Generisch über BO, Knoten und Attribut (konfigurierbar) oder über eine spezielle Klassenmethode (Implementierung nötig).
Quelle: Enhancement Guide 4.3.1

## Karte
Frage: Wie viele DADs kann ein Condition Type haben, und wozu dienen sie?
Antwort: Eine oder mehrere; aus ihnen wird der Input einer Condition dieses Typs aufgebaut.
Quelle: Enhancement Guide 4.3.1

## Karte
Frage: Wo findet man das Customizing für Condition Types und DADs?
Antwort: SPRO: SAP Transportation Management > Transportation Management > Basic Functions > Conditions.
Quelle: Enhancement Guide 4.3.1

## Karte
Frage: Was ermittelt der Condition Type `/SCMTMS/FUBR` und mit welchen Eingaben laut Guide?
Antwort: Die FUB-Regel-ID für Speditionsaufträge, aus Speditionsauftragsart und/oder Produkt-ID der Position.
Quelle: Enhancement Guide 4.3.1

## Karte
Frage: In welcher Tabelle stehen die Condition Types und welches Feld nennt die Ausgabestruktur?
Antwort: `/SCMTMS/C_CONDTY`, Feld `STRUCTURE_OUT` (bei `/SCMTMS/FUBR`: `/SCMTMS/FUBR_ID`).
Quelle: U20 Mandant 510 (/SCMTMS/C_CONDTY)

## Karte
Frage: Welche Tabelle verknüpft Condition Types mit DADs?
Antwort: `/SCMTMS/C_CN_DAL` (Schlüssel `CONDITION_TYPE`, `DAD`; `DAD` mit Fremdschlüssel auf `/SCMTMS/C_DAD`).
Quelle: U20 Mandant 510 (/SCMTMS/C_CN_DAL)

## Karte
Frage: Wie heißt in U20 die DAD für die Speditionsauftragsart, die der Guide `/SCMTMS/TRQ` nennt?
Antwort: `/SCMTMS/TRQ_TYPE`; sie liest `/SCMTMS/TRQ`, Knoten `ROOT`, Feld `TRQ_TYPE`.
Quelle: U20 Mandant 510 (/SCMTMS/C_DAD)

## Karte
Frage: Nenne einen kundeneigenen Condition Type in U20.
Antwort: `ZTAO_COND_TYPE` "Taos Bedingungsart", Ausgabestruktur `ZTAO_S_COND_VALUES`.
Quelle: U20 Mandant 510 (/SCMTMS/C_CONDTY, /SCMTMS/C_CONDTT)
