---
bereich: SAP TM > Technik
lektion: T059 Condition Types und Conditions anlegen
nummer: T059
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 4.3.3-4.3.5; U20 Mandant 510 (/SCMTMS/C_CONDTY, /SCMTMS/C_CN_DAL, /SCMTMS/D_CONDDE, /SCMTMS/D_CNDDO)
---

# Lernziel

Nach dieser Lektion kannst du einen eigenen Condition Type anlegen, ihm DADs zuordnen und eine Condition mit Entscheidungstabelle bauen. Du findest das Ergebnis in den U20-Tabellen wieder.

# Schritt 1: Condition Type anlegen

SPRO: ... > Basic Functions > Conditions > **Define Condition Types**, Neue Einträge. Die Felder am Beispiel `/SCMTMS/FUBR`:

| Feld | Bedeutung | `/SCMTMS/FUBR` |
|---|---|---|
| Only one condition allowed | gesetzt: nur eine einzige Condition dieses Typs | leer |
| Result is a structure | gesetzt: Ergebnis ist eine Struktur statt eines Einzelwerts | leer |
| Result DDIC Type | DDIC-Typ des Ergebnisses | `/SCMTMS/FUBR_ID` |
| Business Object / BO Node | Knoten, dessen Schlüssel Input der Condition sind | `/SCMTMS/TRQ` / `ITEM` |

In U20 heißen die Felder in `/SCMTMS/C_CONDTY`: `IS_SINGLETON`, `FDT_MULTIRESULT`, `STRUCTURE_OUT`, `ENTRY_BO_KEY`, `ENTRY_BO_NODE`.

# Schritt 2: DADs zuordnen

SPRO: ... > Conditions > **Assign Condition Type to Data Access Definition**. Je DAD ein Eintrag, dann sichern.

Die zugeordneten DADs sind der **Pool** möglicher Eingaben. Der Guide nennt für `/SCMTMS/FUBR` zwei: `/SCMTMS/TRQ_TYPE` und `/SCMTMS/TRQ_ITEM_PRD`. In U20 (`/SCMTMS/C_CN_DAL`) sind es 12.

# Schritt 3: Condition anlegen

Die Transaktionen liegen laut Guide im Benutzermenü unter Application Administration > General Settings > Conditions. In U20: `/SCMTMS/WD69A` (anlegen), `/SCMTMS/WD69B` (bearbeiten), `/SCMTMS/WD69C` (anzeigen).

1. **Create Condition**.
2. Condition-ID, Beschreibung, Condition Type und **Origin of Condition** angeben. Beispiel: `DEMO_FUBR_COND`, Typ `/SCMTMS/FUBR`.
3. Button **Data Access Definition**: eine Teilmenge der zugeordneten DADs als Input wählen.
4. **Entscheidungstabelle** pflegen: Input-Spalten je DAD, Output-Spalten laut Condition Type.
5. Sichern. Die Condition ist sofort nutzbar.

Beispielzeile: Art `FWO` und Produkt `DIT-PROD-10-1` ergeben FUB-Regel `A-FUBR-01`.

# Die drei Origins

| Origin | Wirkung | U20-Wert |
|---|---|---|
| Direct Business Object Access | Input wird direkt als Output übernommen | `B` |
| BRFplus Decision Table (Default) | Input wird über eine Entscheidungstabelle auf Output abgebildet | `F` |
| BRFplus Expression | logischer Ausdruck, Ergebnis Ja oder Nein | `E` |

:::pitfall
Gibt der Benutzer im Speditionsauftrag selbst eine FUB-Regel ein, übersteuert sie das Ergebnis der Condition.
:::

# In U20 nachsehen

- `/SCMTMS/D_CONDDE`: Kopf der Conditions. Für `/SCMTMS/FUBR` z. B. `DET_FUBR` "Ermittlung FUBR" und `FUBR_TU` "FUBR für TU-Bildung", beide Origin `F`. Bei `DET_FUBR` sind die BRFplus-GUIDs (`FDT_APPL_GUID`, `FDT_FUNC_GUID`, `FDT_EXPR_GUID`) gefüllt.
- `/SCMTMS/D_CNDDO` "Data Object Data": die Eingaben einer Condition mit Feld `DAD`. `DET_FUBR` nutzt u. a. `/SCMTMS/TRQ_ITEM_PRD`.

# Quiz

:::quiz
Frage: Was bewirkt das Kennzeichen "Result is a structure" am Condition Type?
- [x] Die Condition liefert eine Struktur statt eines Einzelwerts
- [ ] Nur eine Condition dieses Typs ist erlaubt
- [ ] Die Condition nutzt einen BRFplus-Ausdruck
:::

:::quiz
Frage: Welcher Origin ist beim Anlegen einer Condition der Default?
- [ ] Direct Business Object Access
- [x] Condition based on BRFplus Decision Table
- [ ] Condition based on BRFplus Expression
:::

:::quiz
Frage: Welche DADs kann man beim Anlegen einer Condition wählen?
- [ ] Alle DADs im System
- [x] Nur die dem Condition Type zugeordneten DADs
- [ ] Nur DADs mit Determination Class
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 4.3.3 "Creating Condition Types", 4.3.4 "Assign Data Access Definitions to Condition Types", 4.3.5 "Creating Conditions".
- U20 Mandant 510: `/SCMTMS/C_CONDTY`, `/SCMTMS/C_CN_DAL`, `/SCMTMS/D_CONDDE`, `/SCMTMS/D_CNDDO`, Transaktionen `/SCMTMS/WD69A/B/C`.

## Karte
Frage: Wo legt man einen eigenen Condition Type an?
Antwort: SPRO: SAP Transportation Management > Transportation Management > Basic Functions > Conditions > Define Condition Types.
Quelle: Enhancement Guide 4.3.3

## Karte
Frage: Was bewirkt am Condition Type das Kennzeichen "Only one condition allowed"?
Antwort: Es darf nur eine einzige Condition dieses Typs angelegt werden.
Quelle: Enhancement Guide 4.3.3

## Karte
Frage: Was bewirkt am Condition Type das Kennzeichen "Result is a structure"?
Antwort: Die Condition liefert eine Struktur statt eines Einzelattributs; den Strukturnamen trägt man in Result DDIC Type ein.
Quelle: Enhancement Guide 4.3.3

## Karte
Frage: Wozu gibt man am Condition Type Business Object und BO Node an?
Antwort: Es ist der Knoten, dessen Schlüssel als Input der Condition dienen (bei `/SCMTMS/FUBR`: `/SCMTMS/TRQ`, `ITEM`).
Quelle: Enhancement Guide 4.3.3

## Karte
Frage: Wie heißen die Kennzeichen "Only one condition" und "Result is a structure" in `/SCMTMS/C_CONDTY`?
Antwort: `IS_SINGLETON` und `FDT_MULTIRESULT`.
Quelle: U20 Mandant 510 (/SCMTMS/C_CONDTY)

## Karte
Frage: Welche Rolle spielen die einem Condition Type zugeordneten DADs?
Antwort: Sie sind der Pool möglicher Eingabedaten für Conditions dieses Typs.
Quelle: Enhancement Guide 4.3.4

## Karte
Frage: Welche zwei DADs nennt der Guide für `/SCMTMS/FUBR`?
Antwort: `/SCMTMS/TRQ_TYPE` (Speditionsauftragsart) und `/SCMTMS/TRQ_ITEM_PRD` (Produkt-ID der Position).
Quelle: Enhancement Guide 4.3.4

## Karte
Frage: Welche Angaben macht man im Einstiegsbild beim Anlegen einer Condition?
Antwort: Condition-ID, Beschreibung, Condition Type und Origin of Condition.
Quelle: Enhancement Guide 4.3.5

## Karte
Frage: Welche drei Origins gibt es für eine Condition?
Antwort: Direct Business Object Access, Condition based on BRFplus Decision Table (Default) und Condition based on BRFplus Expression.
Quelle: Enhancement Guide 4.3.5

## Karte
Frage: Was liefert eine Condition mit Origin BRFplus Expression?
Antwort: Ja oder Nein, je nachdem ob der logische Ausdruck über die gelesenen Daten wahr ist.
Quelle: Enhancement Guide 4.3.5

## Karte
Frage: Was passiert, wenn im Speditionsauftrag eine FUB-Regel manuell eingegeben wird?
Antwort: Sie übersteuert die von der Condition ermittelte Regel.
Quelle: Enhancement Guide 4.3.5

## Karte
Frage: In welchen Tabellen stehen Kopf und Eingaben einer Condition in U20?
Antwort: Kopf in `/SCMTMS/D_CONDDE` (z. B. `DET_FUBR`, Origin `F`), Eingaben mit DAD in `/SCMTMS/D_CNDDO`.
Quelle: U20 Mandant 510 (/SCMTMS/D_CONDDE, /SCMTMS/D_CNDDO)
