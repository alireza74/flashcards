---
bereich: SAP TM > Technik
lektion: T062 PPF in TM: Grundlagen
nummer: T062
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 7 und 7.4.1; Kurse S48600 U7 L4, S4TM2 U8 L4; U20 Mandant 510 (PPFTCONDE, PPFTTTCU, AAB_ID_PROP)
---

# Lernziel

Nach dieser Lektion verstehst du, wie TM Ausgaben technisch erzeugt: Output Management Adapter, PPF, Aktionsprofil, Agent Class und die zwei Schritte "erzeugen" und "ausführen". Die Prozesssicht steht in P056.

# Wer macht was?

```diagram
BO-Knoten eines TM-BOs : z. B. /SCMTMS/TRQ
> Ausgabe anstoßen
Output Management Adapter : aus SAP_BS_FND
> Aktionsprofil des BO-Knotens
PPF : Post Processing Framework
> ruft Methoden auf
Agent Class : erbt von /BOFU/CL_PPF_SERV_FOR_BO
```

- **Output Management Adapter**: in der Business Suite Foundation (`SAP_BS_FND`) entwickelt. Er verbindet PPF mit einzelnen Knoten eines BOPF-BOs und erlaubt es, jedem Knoten eigene PPF-Aktionsprofile zuzuordnen.
- **PPF**: führt Funktionen generisch aus, mit einer einheitlichen Schnittstelle zu **Aktionen**. Eine Aktion ist eine Geschäftsaufgabe: drucken, faxen, mailen, aber allgemein jeder Methodenaufruf, z. B. eine A2A- oder B2B-Nachricht.
- **Aktionsprofil**: sammelt die Aktionen. Aktionen laufen manuell (z. B. aus dem UI des Belegs) oder automatisch im Backend.

Output Management dient nicht nur dem Druck: auch Alerts zu Geschäftsereignissen, Workflow Items, A2A und B2B, BI-Upload und Events an SAP Event Management.

# Die Agent Class

PPF braucht Daten der Anwendung. Diese kommen über BAdIs, die die Anwendung implementieren muss. Alle PPF-Exits auf Aktionsebene sind fest mit Methoden der **Agent Class** (BO Service Class) verbunden. Welche Agent Class gilt, steht im Output-Management-Customizing.

Jede Agent Class erbt von `/BOFU/CL_PPF_SERV_FOR_BO`. Die Anwendung redefiniert die nötigen Methoden. In der Oberklasse gibt es **Methodenpaare**:
- `..._BY_ABAP`: Logik in ABAP
- `..._BY_FDT`: Logik per BRF+ (FDT = alter Name von BRF+, siehe T061)

| Aufgabe | Methode der Agent Class |
|---|---|
| endgültiges Aktionsprofil bestimmen | `GET_PROFILES` |
| Drucker bestimmen | `DETERMINE_PRINTER_BY_ABAP` / `_BY_FDT` |
| Partner abgleichen | `GET_DOCUMENT_PARTNERS` |
| Sprache für externe Kommunikation | `GET_LANGUAGE_FOR_EXT_COMM`, `GET_LANGU_4_EXT_COMM_BY_ABAP` |

## Aktionsprofil zur Laufzeit

Einem BO-Knoten kann man mehrere Aktionsprofile zuordnen. Zur Laufzeit braucht PPF aber **genau ein** Profil. Beispiel: Ein Speditionsauftrag Straße braucht ein anderes Profil als einer für Luft oder See. Dafür redefiniert man `GET_PROFILES`.

## Drucker finden

Die Reihenfolge:
1. BAdI `PRINTER_DETERM_PPF` - umgesetzt über die Methode `DETERMINE_PRINTER_BY_ABAP` (oder `_BY_FDT`) der Agent Class.
2. Fester Drucker in den Processing Details der Bedingungen einer PPF-Aktion.
3. Drucker aus den Benutzereinstellungen.

## Partner und Sprache

Eine Aktion kann in der Aktionsdefinition als partnerabhängig markiert werden, mit Partnerrolle. Den Abgleich mit der Rolle im Beleg macht `GET_DOCUMENT_PARTNERS`.

# Zwei Schritte: erzeugen und ausführen

```diagram
Aktionen erzeugen
> Schedule Condition erfüllt
Aktion eingeplant : manuell oder automatisch
> Start Condition erfüllt
Aktion ausgeführt
```

- **Schedule Condition** (Einplanbedingung): entscheidet, ob eine Aktion eingeplant wird. Filterwert `/BOFU/EVAL_SCHEDULE_CONDITION`.
- **Start Condition** (Startbedingung): entscheidet, wann die eingeplante Aktion läuft. Filterwert `/BOFU/EVAL_START_CONDITION`.

Beide Filterwerte rufen die passende Methode der Agent Class.

:::pitfall
PPF-Aktionen verarbeiten nur Daten, die bereits in der Datenbank gesichert sind.
:::

# In U20 nachsehen

- `PPFTCONDE`: Aktionsprofile, Applikation `/SCMTMS/TRANSPORTATION`, Kontextklasse `/BOFU/CL_PPF_CONTEXT`.
- `PPFTTTCU`: Aktionsdefinitionen; Feld `DSPTCHTIME` = Verarbeitungszeitpunkt (1 Selektionsreport, 3 sofort, 4 beim Sichern).
- Checkpoint-Gruppe `/SCMTMS/TOR_PPF_DEBUG` "Debug checkpoint group for TOR PPF" (Transaktion `SAAB`, siehe T030).

# Quiz

:::quiz
Frage: Von welcher Klasse erbt jede PPF-Agent-Class in TM?
- [ ] `/BOFU/CL_PPF_CONTEXT`
- [x] `/BOFU/CL_PPF_SERV_FOR_BO`
- [ ] `/SCMTMS/CL_COND_OL`
:::

:::quiz
Frage: Welche Methode redefiniert man, damit PPF zur Laufzeit genau ein Aktionsprofil erhält?
- [x] `GET_PROFILES`
- [ ] `GET_DOCUMENT_PARTNERS`
- [ ] `DETERMINE_PRINTER_BY_ABAP`
:::

:::quiz
Frage: Was prüft die Start Condition einer PPF-Aktion?
- [ ] Ob die Aktion überhaupt eingeplant wird
- [x] Ob die eingeplante Aktion jetzt ausgeführt wird
- [ ] Welcher Drucker verwendet wird
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 7 (Einleitung) und 7.4.1 "Overview and general concepts".
- Kurse S48600 Unit 7 Lesson 4, S4TM2 Unit 8 Lesson 4 (siehe P056).
- U20 Mandant 510: `PPFTCONDE`, `PPFTTTCU`, `AAB_ID_PROP` (gesehen in früheren Sitzungen).

## Karte
Frage: Was ist der Output Management Adapter in TM?
Antwort: Komponente aus `SAP_BS_FND`, die PPF mit einzelnen Knoten von BOPF-BOs verbindet und knotenspezifische PPF-Aktionsprofile erlaubt.
Quelle: Enhancement Guide 7.4.1

## Karte
Frage: Was ist eine PPF-Aktion?
Antwort: Eine Geschäftsaufgabe, die PPF ausführt: Druck, Fax, Mail oder allgemein jeder Methodenaufruf (z. B. A2A/B2B-Nachricht).
Quelle: Enhancement Guide 7.4.1

## Karte
Frage: Wofür nutzt TM Output Management außer zum Drucken (Auswahl)?
Antwort:
- Alerts zu Geschäftsereignissen
- Workflow Items
- A2A- und B2B-Kommunikation
- BI-Upload
- Events an SAP Event Management
Quelle: Enhancement Guide 7.4.1

## Karte
Frage: Von welcher Oberklasse erbt jede PPF-Agent-Class in TM?
Antwort: `/BOFU/CL_PPF_SERV_FOR_BO`
Quelle: Enhancement Guide 7.4.1

## Karte
Frage: Wie sind die PPF-Exits auf Aktionsebene mit der Anwendung verbunden?
Antwort: Fest mit Methoden der Agent Class (BO Service Class), die im Output-Management-Customizing angegeben ist.
Quelle: Enhancement Guide 7.4.1

## Karte
Frage: Was bedeuten die Suffixe `_BY_ABAP` und `_BY_FDT` an Methoden der PPF-Agent-Class?
Antwort:
- `_BY_ABAP`: Logik in ABAP
- `_BY_FDT`: Logik per BRF+ (FDT = alter Name von BRF+)
Quelle: Enhancement Guide 7.4.1

## Karte
Frage: Welche Methode der Agent Class redefiniert man, um zur Laufzeit das eine passende PPF-Aktionsprofil zu bestimmen?
Antwort: `GET_PROFILES`
Erklärung: Einem BO-Knoten können mehrere Profile zugeordnet sein, PPF braucht aber genau eins (z. B. Straße vs. Luft/See).
Quelle: Enhancement Guide 7.4.1

## Karte
Frage: In welcher Reihenfolge bestimmt Output Management den Drucker?
Antwort:
1. BAdI `PRINTER_DETERM_PPF` (Methode `DETERMINE_PRINTER_BY_ABAP` bzw. `_BY_FDT` der Agent Class)
2. fester Drucker in den Processing Details der Bedingungen der PPF-Aktion
3. Drucker aus den Benutzereinstellungen
Quelle: Enhancement Guide 7.4.1

## Karte
Frage: Welche Methode der Agent Class gleicht die Partnerrolle einer partnerabhängigen PPF-Aktion mit dem Beleg ab?
Antwort: `GET_DOCUMENT_PARTNERS`
Quelle: Enhancement Guide 7.4.1

## Karte
Frage: In welchen 2 Schritten verarbeitet PPF eine Ausgabe?
Antwort:
1. Aktionen erzeugen: bei erfüllter Schedule Condition wird die Aktion eingeplant (manuell oder automatisch)
2. Aktion ausführen, wenn die Start Condition erfüllt ist
Quelle: Enhancement Guide 7.4.1

## Karte
Frage: Worin unterscheiden sich Schedule Condition und Start Condition einer PPF-Aktion?
Antwort:
- Schedule Condition: ob die Aktion eingeplant wird
- Start Condition: wann die eingeplante Aktion ausgeführt wird
Erklärung: Filterwerte `/BOFU/EVAL_SCHEDULE_CONDITION` und `/BOFU/EVAL_START_CONDITION`.
Quelle: Enhancement Guide 7.4.1; Kurs S4TM2 U8 L4

## Karte
Frage: In welchen Tabellen stehen PPF-Aktionsprofile und Aktionsdefinitionen?
Antwort:
- `PPFTCONDE`: Aktionsprofile
- `PPFTTTCU`: Aktionsdefinitionen
Quelle: U20 Mandant 510

## Karte
Frage: Welche Checkpoint-Gruppe ist für das Debuggen von PPF am BO `/SCMTMS/TOR` gedacht?
Antwort: `/SCMTMS/TOR_PPF_DEBUG` "Debug checkpoint group for TOR PPF"
Erklärung: Checkpoint-Gruppen pflegt man in `SAAB`.
Quelle: U20 Mandant 510 `AAB_ID_PROP`
