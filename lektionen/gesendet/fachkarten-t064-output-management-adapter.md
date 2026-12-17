---
bereich: SAP TM > Technik
lektion: T064 Output Management Adapter einrichten
nummer: T064
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 7.3.4 und 7.4.4
---

# Lernziel

Nach dieser Lektion kannst du ein BO mit einem PPF-Aktionsprofil verbinden: Printing Class und BO Service Class anlegen, einen PPF Output Agent pflegen und ihm das Aktionsprofil zuordnen.

# Wo wir stehen

In T063 wurden Aktionsprofil `ZENH_TRQ_FWO_PRINT` und seine Aktionsdefinitionen angelegt. Es fehlt noch die Verbindung zum BO: Welcher BO-Knoten liefert die Daten, und welche Klasse spricht mit PPF? Das regeln die **Output-Management-Adapter-Settings**.

```diagram
Printing Class : füllt die Druckstruktur
BO Service Class : spricht mit PPF und Output Management
PPF Output Agent : BO-Knoten + Agent Class
Assign PPF Profiles : Aktionsprofil zum Output Agent
```

# Schritt 1: Printing Class

`ZCL_ENH_PRINTOUT_FWO` erbt von `/SCMTMS/CL_PRINTOUT`, der TM-Oberklasse für Druckbelege. Sie füllt die Druckstruktur des Formulars mit den Daten einer BO-Instanz. Dazu redefiniert man **`FILL_PRINTSTRUCTURE`**; im Beispiel liest sie die Speditionsauftragsdaten mit `/SCMTMS/CL_TRQ_HELPER=>READ_NODES`.

# Schritt 2: BO Service Class (Agent Class)

`ZCL_ENH_TRQ_PPF_SERVICE` erbt von **`/BOFU/CL_PPF_SERV_FOR_BO`** (PPF Services for BO). Sie spricht mit PPF und Output Management und nutzt dafür die Printing Class.

| Methode | Aufgabe im Beispiel |
|---|---|
| `CONSTRUCTOR` | `super->constructor` rufen, Attribute mit den Namen der Aktionsdefinitionen füllen (Typ `PPFDTT`) |
| `PERSONALIZE_DOC_BY_ABAP` | Root-Schlüssel über `io_container->get_db_key`, Printing Class erzeugen, `print_document` rufen |
| `DETERMINE_PRINTER_BY_ABAP` | Standarddrucker des Benutzers (`SUSR_GET_USER_DEFAULTS`), sonst Gerät `A000` |
| `/BOFU/IF_PPF_SERV_FOR_BO~GET_PROFILES` | das richtige Aktionsprofil je Instanz bestimmen |

:::important GET_PROFILES im Beispiel
- Gültige Profile des Output Agents holen (`conf_get_valid_ppf_prof`).
- Ist am Speditionsauftragstyp `PPF_PROFILE_AUTO` gesetzt: Profil automatisch nach dem Adapter-Customizing bestimmen (`super->get_profiles`).
- Sonst: `PPF_PROFILE` und `PPF_PROFILE_ADD` des Typs nehmen, wenn sie zu den gültigen Profilen des Output Agents gehören.
- Für angelegte und geänderte Instanzen gilt das aktuelle Bild, für gelöschte das Before Image.
:::

# Schritt 3: PPF Output Agent

SPRO: Cross-Application Components > Processes and Tools for Enterprise Applications > Reusable Objects and Functions for BOPF Environment > PPF Adapter for Output Management > **Maintain Output Management Adapter Settings**.

Dialogstruktur **PPF Output Agents for BO Nodes**, Neue Einträge:

| Feld | Wert |
|---|---|
| Business Object | `/SCMTMS/TRQ` |
| Node | `ROOT` |
| Output Agent | `ZENH_TRQ_STANDARD` |
| Agent Class for Node | `ZCL_ENH_TRQ_PPF_SERVICE` |
| Enable | X |

Ein **PPF Output Agent** verbindet einen BO-Knoten mit einem PPF-Aktionsprofil. Die Aktionen des Profils bekommen die BO-Daten und nutzen sie bei der Ausführung.

# Schritt 4: Aktionsprofil zuordnen

Dialogstruktur **Assign PPF Profiles**:

| Feld | Wert |
|---|---|
| Action Profile | `ZENH_TRQ_FWO_PRINT` |
| Enable | X |
| Output Type | Has Uncritical o/p: Process after Commit (background) |
| Preprocess Actions | leer |

Danach sichern. Damit ist die Beispielkonfiguration fertig.

:::pitfall Zwei Pfade, zwei Zwecke
"Maintain PPF Settings" (`SPPFCADM`) pflegt Aktionsprofile und Bedingungen. "Maintain Output Management Adapter Settings" verbindet BO-Knoten, Agent Class und Profil. Beide liegen unter "PPF Adapter for Output Management".
:::

# Quiz

:::quiz
Frage: Von welcher Klasse erbt die BO Service Class (Agent Class)?
- [ ] `/SCMTMS/CL_PRINTOUT`
- [x] `/BOFU/CL_PPF_SERV_FOR_BO`
- [ ] `/BOFU/CL_PPF_CONTEXT`
Erklärung: `/SCMTMS/CL_PRINTOUT` ist die Oberklasse der Printing Class.
:::

:::quiz
Frage: Was verbindet ein PPF Output Agent?
- [ ] eine Aktionsdefinition mit einem Processing Type
- [x] einen BO-Knoten mit einem PPF-Aktionsprofil
- [ ] ein Formular mit einem Drucker
:::

:::quiz
Frage: Welche Methode bestimmt in der Agent Class das passende Aktionsprofil?
- [ ] `PERSONALIZE_DOC_BY_ABAP`
- [ ] `FILL_PRINTSTRUCTURE`
- [x] `/BOFU/IF_PPF_SERV_FOR_BO~GET_PROFILES`
:::

# Quellen

- Enhancement Guide TM 9.x, 7.3.4 Creating required coding in the backend
- Enhancement Guide TM 9.x, 7.4.4 Maintaining Output Management Adapter Settings

## Karte
Frage: Welche zwei Klassen braucht ein eigenes TM-Formular, damit es über PPF ausgegeben werden kann?
Antwort:
- Printing Class
- BO Service Class (Agent Class)
Erklärung: Die Printing Class füllt die Druckstruktur, die BO Service Class spricht mit PPF und Output Management und nutzt die Printing Class.
Quelle: Enhancement Guide 7.3.4

## Karte
Frage: Von welcher Oberklasse erbt eine TM-Printing-Class?
Antwort: `/SCMTMS/CL_PRINTOUT`
Erklärung: TM-Oberklasse für Druckbelege; im Beispiel `ZCL_ENH_PRINTOUT_FWO`.
Quelle: Enhancement Guide 7.3.4

## Karte
Frage: Welche Methode redefiniert man in der Printing Class, um die Druckstruktur zu füllen?
Antwort: `FILL_PRINTSTRUCTURE`
Erklärung: Liest die Daten einer BO-Instanz, im Beispiel mit `/SCMTMS/CL_TRQ_HELPER=>READ_NODES`.
Quelle: Enhancement Guide 7.3.4

## Karte
Frage: Von welcher Oberklasse erbt die BO Service Class (Agent Class) für PPF?
Antwort: `/BOFU/CL_PPF_SERV_FOR_BO` (PPF Services for BO)
Quelle: Enhancement Guide 7.3.4

## Karte
Frage: Was tut `PERSONALIZE_DOC_BY_ABAP` in der Beispiel-Agent-Class?
Antwort: Holt den Root-Schlüssel aus dem PPF-Container, erzeugt die Printing Class und ruft `print_document`.
Erklärung: Schlüssel über `io_container->get_db_key`; Meldungen gehen an `io_message`.
Quelle: Enhancement Guide 7.3.4

## Karte
Frage: Wie bestimmt `DETERMINE_PRINTER_BY_ABAP` im Beispiel des Enhancement Guide den Drucker?
Antwort: Standarddrucker des angemeldeten Benutzers; ist kein Gerät gesetzt, `A000`.
Erklärung: `get_printer_for_logon_user` nutzt `SUSR_GET_USER_DEFAULTS` (Benutzervorgaben).
Quelle: Enhancement Guide 7.3.4

## Karte
Frage: Welche Methode der Agent Class bestimmt das passende PPF-Aktionsprofil?
Antwort: `/BOFU/IF_PPF_SERV_FOR_BO~GET_PROFILES`
Quelle: Enhancement Guide 7.3.4

## Karte
Frage: Was bewirkt im `GET_PROFILES`-Beispiel das Kennzeichen `PPF_PROFILE_AUTO` am Speditionsauftragstyp?
Antwort: Das Aktionsprofil wird automatisch nach dem Output-Management-Adapter-Customizing bestimmt.
Erklärung: Ohne das Kennzeichen nimmt der Code `PPF_PROFILE` und `PPF_PROFILE_ADD` des Typs, sofern sie zu den gültigen Profilen des Output Agents gehören.
Quelle: Enhancement Guide 7.3.4 (Beispielcode)

## Karte
Frage: Wo pflegt man die Output-Management-Adapter-Settings (SPRO-Pfad)?
Antwort: Cross-Application Components > Processes and Tools for Enterprise Applications > Reusable Objects and Functions for BOPF Environment > PPF Adapter for Output Management > Maintain Output Management Adapter Settings
Quelle: Enhancement Guide 7.4.4

## Karte
Frage: Was ist ein PPF Output Agent?
Antwort: Die Verbindung eines BO-Knotens mit einem PPF-Aktionsprofil.
Erklärung: Die Aktionen des Profils bekommen die Daten des BO-Knotens und nutzen sie bei der Ausführung.
Quelle: Enhancement Guide 7.4.4

## Karte
Frage: Welche 4 Felder pflegt man bei einem PPF Output Agent (Dialogstruktur "PPF Output Agents for BO Nodes"), außer Enable?
Antwort:
- Business Object (z. B. `/SCMTMS/TRQ`)
- Node (z. B. `ROOT`)
- Output Agent (z. B. `ZENH_TRQ_STANDARD`)
- Agent Class for Node (z. B. `ZCL_ENH_TRQ_PPF_SERVICE`)
Quelle: Enhancement Guide 7.4.4

## Karte
Frage: In welcher Dialogstruktur ordnet man einem Output Agent das PPF-Aktionsprofil zu?
Antwort: Assign PPF Profiles
Erklärung: Im Beispiel `ZENH_TRQ_FWO_PRINT`, Enable X, Output Type "Has Uncritical o/p: Process after Commit (background)".
Quelle: Enhancement Guide 7.4.4

## Karte
Frage: Worin unterscheiden sich "Maintain PPF Settings" und "Maintain Output Management Adapter Settings"?
Antwort:
- PPF Settings (`SPPFCADM`): Aktionsprofile, Aktionsdefinitionen, Bedingungen
- Adapter Settings: BO-Knoten, Output Agent, Agent Class und zugeordnetes Profil
Quelle: Enhancement Guide 7.4.2 und 7.4.4

## Karte
Frage: Welche PPF-Profile stehen im Standard an den Speditionsauftragstypen (z. B. `FWDS`) in `/SCMTMS/C_TRQTY`?
Antwort:
- `PPF_PROFILE`: `/SCMTMS/TRQ_FWO`
- `PPF_PROFILE_ADD`: `/SCMTMS/TRQ_FWO_PRINT`
Erklärung: `PPF_PROFILE_AUTO` ist dort leer, die Profile kommen also aus dem Typ. Gleiche Felder gibt es am Frachtauftragstyp in `/SCMTMS/C_TORTY`.
Quelle: U20 Mandant 510 gesehen (11.12.2026)

## Karte
Frage: Welche Sichtbarkeit hat `DETERMINE_PRINTER_BY_ABAP` in `/BOFU/CL_PPF_SERV_FOR_BO` und welchen Typ hat das Ergebnis?
Antwort: protected; Ergebnis `ET_DATA` Typ `PPFSPRINT`
Erklärung: Darum redefiniert man sie in der eigenen Agent Class. Daneben gibt es `DETERMINE_PRINTER_BY_FDT` für BRF+.
Quelle: U20 Mandant 510 gesehen (11.12.2026)
