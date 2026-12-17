# Notiz P056 Output Management: Druck und digitale Ausgabe (Sitzung 24, 10.12.2026)

Quellen: K = s48600-u7-l4.txt (S48600 U7 L4 "Generating Document Outputs for Print and Digital Delivery"); S = s4tm2-u8-l4.txt (S4TM2 U8 L4 "Output Management"); U = U20 510.

1. Output Management: automatische, regelbasierte Ausgabe (Backend) als Reaktion auf Geschaeftsereignisse (z. B. Anlegen, Sichern); Vorschau und manuelle Ausgabe im UI; Archivierung; Massenausgabe aus einem Arbeitsvorrat. (K)
2. Automatisiert die Ausgabe von Belegen (Druck, Mail, Fax) zu bestimmten Ereignissen; extern Druck/Fax/E-Mail mit Vorschau; intern Alert Management und Workflow; B2B z. B. beim Tendering. Output Management fuer alle TM-Belege. (K)
3. PPF Customizing-Pfad: Cross-Application Components > Process and Tools for Enterprise Applications > Reusable Objects and Functions for BOPF Environment > PPF Adapter for Output Management > Maintain PPF Settings. Aktionsprofil = kleinste Menge Aktionsdefinitionen, die bei einem Aufruf der PPF-Aktionsfindung geprueft wird. (K)
4. PPF beantwortet Was / Warum / Wann; Beispiele: Versandliste per EDI / Versandliste angelegt / naechster Batchjob; per Mail / geaendert / beim Sichern. (K)
5. PPF-Aktionen verarbeiten nur bereits in der DB gesicherte Daten (verhindert z. B. vorlaeufige Transportetiketten im Lagerspool). (K)
6. Applikation /SCMTMS/TRANSPORTATION; Aktionsprofil enthaelt 1:n Aktionsdefinitionen; Verarbeitungsart = technische Realisierung (Workflow, PDF per Fax/Mail); Aktionsdefinition legt fest, ob Partnerdaten noetig und welcher Partner; sie definiert das "Was". (K)
7. Einplanbedingung: bei Aktionsfindung geprueft, ob Aktion ausgefuehrt wird ("Warum", z. B. Vorgaengerstatus, storniert). Startbedingung: kurz vor Ausfuehrung geprueft, beeinflusst nur den Zeitpunkt ("Wann", z. B. beim Sichern, einen Tag vor Abholung). (K)
8. PPF fuehrt Folgeaktionen eines Prozessschritts aus: Drucken, Nachrichten (E-Mail, Fax, EDI), Workflow-Ausloeser. Jede Aktion hat Einplanbedingung und Verarbeitungszeitpunkt. (S)
9. Aktionsprofil buendelt Aktionen eines Bereichs, z. B. /SCMTMS/TOR fuer die Freight Order; Action Settings: Verarbeitungszeitpunkt, automatisch oder per Batchjob. (S)
10. Verarbeitungsarten: Alert ausloesen, Methodenaufruf, Workflow, Smart-Forms-Aktionen, externe Kommunikation. (S)
11. Filterwerte: Einplanbedingung /BOFU/EVAL_SCHEDULE_CONDITION, Startbedingung /BOFU/EVAL_START_CONDITION; rufen die Methode der Agentenklasse auf. (S)
12. Output Management Adapter integriert Output Management mit BOPF-Business-Objekten. (S)
13. PPFTCONDE (Aktionsprofile): /SCMTMS/TOR, /SCMTMS/TOR_PRINT_ROAD, _RAIL, _AIR u. a., Applikation /SCMTMS/TRANSPORTATION, Klasse /BOFU/CL_PPF_CONTEXT. (U)
14. PPFTTTCU (Aktionsdefinition im Customizing), Profil /SCMTMS/TOR: z. B. TOR_TPNOR_REQ, TOR_LDAP_REQ; Feld DSPTCHTIME Werte 1 Verarbeitung ueber Selektionsreport, 3 sofortige Verarbeitung, 4 Verarbeitung beim Sichern des Belegs (alle gelesenen: 4); Feld INACTIVE (z. B. TOR_TPNOR_ASN inaktiv). (U)
15. /SCMTMS/C_TORTY Felder PPF_PROFILE und PPF_PROFILE_ADD: YR01 = /SCMTMS/TOR und /SCMTMS/TOR_PRINT_ROAD. (U)

Nicht aufgenommen: BI-Upload und EM-Kommunikation (K, Randnotiz; EM in P057); Feld ENABLE_OUTPUT_CONTROL (Kurs erklaert Output Control nicht); Bedeutung von PPF_PROFILE_ADD und PPF_PROFILE_AUTO (nur Feldname); PPF-Technik (T062).
