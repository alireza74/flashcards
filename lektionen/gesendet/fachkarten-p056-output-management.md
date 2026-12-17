---
bereich: SAP TM > Prozess
lektion: P056 Output Management: Druck und digitale Ausgabe
nummer: P056
stufe: 3
quellen: SAP Learning S48600 U7 L4 "Generating Document Outputs for Print and Digital Delivery"; SAP Learning S4TM2 U8 L4 "Output Management"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du erklären, was Output Management in TM leistet, wie das Post Processing Framework (PPF) mit Aktionsprofil, Aktionsdefinition, Einplan- und Startbedingung arbeitet und wo der Freight Order Type das Aktionsprofil bekommt.

# Wozu Output Management

Vor, während und nach der Ausführung müssen Beteiligte informiert werden. Output Management automatisiert die Ausgabe von Belegen wie Ausdrucken, Mails oder Faxen zu bestimmten Ereignissen. Es steht für alle TM-Belege zur Verfügung und bietet:

- **automatische, regelbasierte Ausgabe** im Backend als Reaktion auf Geschäftsereignisse, z. B. Anlegen oder Sichern eines Belegs
- **Vorschau** und **manuelle Ausgabe** in der Oberfläche
- **Archivierung** der ausgegebenen Dokumente
- **Massenausgabe** aus einem Arbeitsvorrat

Nach außen gehen Druck, Fax und E-Mail mit Vorschau; intern helfen Alert Management und Workflow; B2B-Kommunikation gibt es z. B. beim Tendering.

# Post Processing Framework (PPF)

Das PPF führt Programmlogik als **Folgeaktion** eines Prozessschritts aus: Drucken, Nachrichten (E-Mail, Fax, EDI), Workflow-Auslöser. Man kann es sich als Antwort auf drei Fragen vorstellen:

| Was? | Warum? | Wann? |
|---|---|---|
| Versandliste per EDI senden | Versandliste wurde angelegt | nächster Batchjob |
| Versandliste per Mail senden | Versandliste wurde geändert | beim Sichern |

:::pitfall
PPF-Aktionen verarbeiten nur Daten, die schon in der Datenbank gesichert sind. So landen z. B. keine vorläufigen Transportetiketten im Lagerspool.
:::

Customizing: Cross-Application Components > Process and Tools for Enterprise Applications > Reusable Objects and Functions for BOPF Environment > PPF Adapter for Output Management > **Maintain PPF Settings**, Applikation **/SCMTMS/TRANSPORTATION**.

# Bausteine

- **Aktionsprofil:** kleinste Menge von Aktionsdefinitionen, die bei einem Aufruf der PPF-Aktionsfindung geprüft wird; bündelt die Aktionen eines Bereichs, z. B. **/SCMTMS/TOR** für die Freight Order.
- **Aktionsdefinition** (1:n je Profil): das "Was"; legt fest, ob Partnerdaten nötig sind und welcher Partner betroffen ist. In den Action Settings stehen Verarbeitungszeitpunkt und ob automatisch oder per Batchjob eingeplant wird.
- **Verarbeitungsart:** technische Realisierung: Alert auslösen, Methodenaufruf, Workflow, Smart-Forms-Aktion, externe Kommunikation.
- **Einplanbedingung:** bei der Aktionsfindung geprüft; entscheidet, **ob** die Aktion entsteht (das "Warum", z. B. Beleg storniert). Standard-Filterwert /BOFU/EVAL_SCHEDULE_CONDITION.
- **Startbedingung:** kurz vor der Ausführung geprüft; bestimmt nur den **Zeitpunkt** (das "Wann", z. B. beim Sichern, einen Tag vor Abholung). Standard-Filterwert /BOFU/EVAL_START_CONDITION.

Beide Filterwerte rufen die Methode der Agentenklasse auf. Der **Output Management Adapter** verbindet Output Management mit den BOPF-Business-Objekten von TM.

# In U20

- Aktionsprofile (Tabelle PPFTCONDE) der Applikation /SCMTMS/TRANSPORTATION, u. a. /SCMTMS/TOR, /SCMTMS/TOR_PRINT_ROAD, /SCMTMS/TOR_PRINT_RAIL, /SCMTMS/TOR_PRINT_AIR.
- Aktionsdefinitionen (PPFTTTCU) im Profil /SCMTMS/TOR, z. B. TOR_TPNOR_REQ oder TOR_LDAP_REQ. Feld DSPTCHTIME: 1 = über Selektionsreport, 3 = sofort, 4 = beim Sichern des Belegs; die gelesenen TM-Aktionen stehen alle auf 4. Einzelne sind über INACTIVE abgeschaltet, z. B. TOR_TPNOR_ASN.
- Freight Order Type (/SCMTMS/C_TORTY) Felder PPF_PROFILE und PPF_PROFILE_ADD: Typ YR01 hat /SCMTMS/TOR und /SCMTMS/TOR_PRINT_ROAD.

# Quiz

:::quiz
Frage: Welche Bedingung entscheidet, ob eine PPF-Aktion überhaupt angelegt wird?
- [x] Die Einplanbedingung
- [ ] Die Startbedingung
- [ ] Die Verarbeitungsart
:::

:::quiz
Frage: Warum kann das PPF keine ungesicherten Änderungen drucken?
- [ ] Weil die Startbedingung das verbietet
- [x] Weil PPF-Aktionen nur gesicherte Daten aus der Datenbank verarbeiten
- [ ] Weil das Aktionsprofil nur Batchjobs erlaubt
:::

:::quiz
Frage: Welches Aktionsprofil bündelt die Aktionen der Freight Order?
- [x] /SCMTMS/TOR
- [ ] /SCMTMS/TRANSPORTATION
- [ ] /BOFU/EVAL_START_CONDITION
:::

# Szenario-Übung

:::exam Kundenfrage
"Unsere Straßen-Frachtaufträge sollen beim Sichern automatisch ein Ladedokument erzeugen, aber erst wenn der Auftrag nicht storniert ist. Die Disponenten wollen vorher eine Vorschau sehen, und am Monatsende sollen viele Dokumente auf einmal gedruckt werden."
:::

:::solution Musterantwort
1. **Aktionsprofil am Typ:** am Freight Order Type das PPF-Profil pflegen, z. B. /SCMTMS/TOR und zusätzlich ein Druckprofil wie /SCMTMS/TOR_PRINT_ROAD (Felder PPF_PROFILE, PPF_PROFILE_ADD).
2. **Was:** Aktionsdefinition mit passender Verarbeitungsart (z. B. Smart-Forms-Aktion oder externe Kommunikation).
3. **Warum:** Einplanbedingung prüft, dass der Auftrag nicht storniert ist.
4. **Wann:** Startbedingung bzw. Verarbeitungszeitpunkt "beim Sichern"; das PPF druckt nur gesicherte Daten.
5. **Vorschau und Masse:** Output Management bietet Vorschau und manuelle Ausgabe im UI sowie Massenausgabe aus einem Arbeitsvorrat.
:::

# Quellen

- SAP Learning, Kurs S48600, Unit 7, Lektion "Generating Document Outputs for Print and Digital Delivery", gelesen am 10.12.2026.
- SAP Learning, Kurs S4TM2, Unit 8, Lektion "Output Management", gelesen am 10.12.2026.
- U20 Mandant 510: PPFTCONDE, PPFTTTCU (Domäne PPFDDSPTCH), /SCMTMS/C_TORTY Felder PPF_PROFILE, PPF_PROFILE_ADD, geprüft am 10.12.2026.

## Karte
Frage: Welche vier Fähigkeiten bietet Output Management?
Antwort: Automatische, regelbasierte Ausgabe zu Geschäftsereignissen; Vorschau und manuelle Ausgabe im UI; Archivierung; Massenausgabe aus einem Arbeitsvorrat.
Quelle: SAP Learning S48600 U7 L4

## Karte
Frage: Welche drei Fragen beantwortet das PPF?
Antwort: Was soll getan werden, warum wird es getan und wann wird es getan.
Quelle: SAP Learning S48600 U7 L4

## Karte
Frage: Welche Daten kann eine PPF-Aktion verarbeiten?
Antwort: Nur Daten, die schon in der Datenbank gesichert sind; so werden z. B. keine vorläufigen Etiketten gedruckt.
Quelle: SAP Learning S48600 U7 L4

## Karte
Frage: Wo pflegt man die PPF-Einstellungen für TM?
Antwort: Cross-Application Components > Process and Tools for Enterprise Applications > Reusable Objects and Functions for BOPF Environment > PPF Adapter for Output Management > Maintain PPF Settings, Applikation /SCMTMS/TRANSPORTATION.
Quelle: SAP Learning S48600 U7 L4

## Karte
Frage: Was ist ein Aktionsprofil?
Antwort: Die kleinste Menge von Aktionsdefinitionen, die bei einem Aufruf der PPF-Aktionsfindung geprüft wird; z. B. /SCMTMS/TOR für die Freight Order.
Quelle: SAP Learning S48600 U7 L4, S4TM2 U8 L4

## Karte
Frage: Was legt eine Aktionsdefinition fest?
Antwort: Das "Was" der Aktion, ob Partnerdaten nötig sind und welcher Partner betroffen ist; dazu Verarbeitungszeitpunkt und ob automatisch oder per Batchjob eingeplant wird.
Quelle: SAP Learning S48600 U7 L4, S4TM2 U8 L4

## Karte
Frage: Welche Verarbeitungsarten nennt der Kurs für PPF-Aktionen?
Antwort: Alert auslösen, Methodenaufruf, Workflow, Smart-Forms-Aktion, externe Kommunikation.
Quelle: SAP Learning S4TM2 U8 L4

## Karte
Frage: Was ist der Unterschied zwischen Einplan- und Startbedingung?
Antwort: Die Einplanbedingung entscheidet bei der Aktionsfindung, ob die Aktion entsteht (Warum); die Startbedingung wird kurz vor der Ausführung geprüft und bestimmt nur den Zeitpunkt (Wann).
Quelle: SAP Learning S48600 U7 L4

## Karte
Frage: Welche Standard-Filterwerte haben Einplan- und Startbedingung in TM?
Antwort: /BOFU/EVAL_SCHEDULE_CONDITION und /BOFU/EVAL_START_CONDITION; beide rufen die Methode der Agentenklasse auf.
Quelle: SAP Learning S4TM2 U8 L4

## Karte
Frage: Wozu dient der Output Management Adapter?
Antwort: Er integriert Output Management mit Business-Objekten, die im BOPF gebaut sind.
Quelle: SAP Learning S4TM2 U8 L4

## Karte
Frage: Welche Werte hat der Verarbeitungszeitpunkt einer Aktionsdefinition (Feld DSPTCHTIME)?
Antwort: 1 über Selektionsreport, 3 sofort, 4 beim Sichern des Belegs.
Quelle: U20 Mandant 510 PPFTTTCU, Domäne PPFDDSPTCH

## Karte
Frage: Wo bekommt ein Freight Order Type sein PPF-Aktionsprofil?
Antwort: In /SCMTMS/C_TORTY, Felder PPF_PROFILE und PPF_PROFILE_ADD, z. B. YR01 mit /SCMTMS/TOR und /SCMTMS/TOR_PRINT_ROAD.
Quelle: U20 Mandant 510 /SCMTMS/C_TORTY
