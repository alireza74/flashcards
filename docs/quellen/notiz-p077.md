# Notiz P077 Abrechnung und MM-Integration (11.12.2026)

Quelle: S4TM3 U4 L2 "Mapping Freight Settlement to Materials Management" (`s4tm3-u4-l2.txt`). U20 nicht verbunden.

1. FSD hat einen oder mehrere Charges-Abschnitte, die als PO-Positionen erscheinen; bei stufenbasierter Kostenberechnung so viele PO-Positionen wie Stages der FO, je PO-Position ein SES.
2. PO und SES anzeigen ueber `ME23N` oder den TM-Belegfluss.
3. Kontierung: System ermittelt je Kostenposition das Sachkonto in FI und die CO-Zuordnung automatisch.
4. Embedded: Buchung des FSD per bgRFC.
5. Aktionen (UI, Arbeitsvorrat, Hintergrundjob): Save and Post (PO + SES anlegen, Rueckstellungen buchen); Cancel Document (Rueckstellungen, SES und PO stornieren); Reverse Document (Retouren-SES zur PO, Carrier muss ERS-faehig sein); Cancel PO (PO stornieren, wenn SES-Anlage fehlschlug, danach neu buchen); Reprocess failed Document (Buchung fortsetzen nach Fehler).
6. Direktbuchung asynchron: bgRFC-Unit wird angelegt und spaeter ausgefuehrt; sofort Lifecycle Status = Posting Started, Confirmation Status = Not Confirmed; nach Ausfuehrung und Refresh: Accruals Posted, Confirmed.
7. Batch: `/SCMTMS/SFIR_CREATE_BATCH` mit Option "Post Immediately"; `/SCMTMS/SFIR_TRANSFER_BATCH` bestehende FSDs buchen oder fehlgeschlagene neu verarbeiten; beide synchron.
8. Fehler: Reiter "Application Log" im FSD; fehlendes MM-Customizing (z. B. Sachkonto) wird nicht vorab gemeldet, nur im Log; Langtext beschreibt Loesung.
9. Nach Korrektur: "Cancel PO" nur ueber UI/Arbeitsvorrat, "Reprocess failed documents" nur ueber Batch-Report `/SCMTMS/SFIR_TRANSFER_BATCH`; auch fuer fehlgeschlagene Reverse-Aktion.
10. bgRFC-Monitor `SBGRFCMON`; keine Bestaetigung nach mehr als 2 min -> dort pruefen. Status "Unit Blocked/Locked" = laeuft noch, "Unit has errors" = Laufzeitfehler.
11. Side-by-Side (PI oder Webservices): `SXMB_MONI` zum Pruefen und Neustarten der Nachrichten.
12. Automatisches Change Management: Customizing TM > Settlement > Define Settlement Profile > Change Process FSD; bestimmt durch Einstellung Change Process FSD im Settlement Profile und Lifecycle Status des FSD. Status Over Invoiced -> automatisch Reverse and Repost. Ausfuehrung per Hintergrundfunktion "Creation of Freight Settlement Documents" (`/SCMTMS/SFIR_CREATE_BATCH`) oder manuell am Beleg.
13. TM-Customizing 5 Schritte: Settlement Profile definieren; Settlement Profile dem Charges Profile und der Org-Einheit zuordnen; Nummernkreise FSD; FSD-Arten; FSD-Art den FO/FB-Arten zuordnen.
14. Settlement Profile: Profilkategorie (Freight, Forwarding oder beide), Datenquelle, Split/Consolidation Strategy Profile, Collective Invoice, Stage Split, FSD Change Process. Pfad TM > Settlement > Define Settlement Profile.
15. Zuordnung zum Charges Profile: TM > Basic Functions > Charge Calculation > Basic Settings > Define Charges Profiles; zur Laufzeit auch per BRF+-Condition-Typ `/SCMTMS/TCM_FCP_DET`; Charges Profile an Einkaufsorganisation in `PPOCE`.
16. Nummernkreise: TM > Settlement > Freight Settlement > Define Number Range Intervals for Freight SDs.
17. FSD-Art: TM > Settlement > Freight Settlement > Define Freight Settlement Document Types; u. a. BP-Ermittlungsprofil, Nummernkreis, FSD-Kategorie (FSD oder Charge Correction Advice), Aenderungsverfolgung, BW-Relevanz, Enable Cost Distribution, Default-ME, Verweildauer Archivierung, Output-Profil (Default `/SCMTMS/TOR_INV_PREP`), Default-Sicht Reiter Charges.
18. FSD-Art in Define Freight Order Types bzw. Define Freight Booking Types zuordnen; FO/FB-Art muss per Haken fuer Abrechnung freigegeben werden.
19. MM-Integration: Buchung -> Rueckstellungen, PO und je PO-Position ein SES; SES = Basis der Rechnungspruefung.
20. MM-Integration 5 Schritte: Einkaufsorganisation mappen; FSD-Art auf PO-Art und Werk; Charge Types auf MM-Leistungsstamm; automatische Sachkontenfindung; Benutzer fuer Rechnungspruefung.
21. Einkaufsorg mappen: `PPOME`, TM-Einkaufsorg, Reiter Org. Data, Feld BSG Org. Unit = MM-Einkaufsorg. Bei TM -> SAP ERP side-by-side stattdessen im ERP-Customizing "Assign Organizational Units for Purchasing".
22. FSD-Art je: Bestellart, Warengruppe, Werk, Einkaeufergruppe. Pfad TM > Settlement > Freight Settlement > Integration for Settlement Posting > Assign Purchasing Information for Posting.
23. Charge Item Categories, Subcategories, Charge Types -> MM-Leistungsstamm (Activity Number) und Kontierungstyp ("K" = Kostenstelle). Leistungsstamm in `AC01`, mit Bewertungsklasse -> Sachkonten. Pfad ... Integration for Settlement Posting > Assign Service Master Record and Account Assignment Category.
24. Sachkontenfindung: MM > Valuation and Account Assignment > Account Determination > Account Determination without wizard > Configure Automatic Postings; u. a. WE/RE-Verrechnungskonto, das die Rueckstellungen aufnimmt und bei Rechnungspruefung ausgeglichen wird.
25. Benutzerparameter `TM_INVOICE_CLERK` steuert Reiter in `MIRO`, `MIR7`, `MIR4` (aendern), `MR11`; in `MIRO` Reiter TM Ref. (z. B. FO-ID oder Carrier-ID eingeben). Pflege in `SU01` oder `SU3`, Reiter Parameter, Wert X.

U20 Mandant 510 (11.12.2026, Nachtrag):
26. Settlement Profile = Tabelle `/SCMTMS/C_FCP` (u. a. PROFILE_CATEGORY, DATA_SRC, SPLT_CONSOL, COLLECTIVE_INV, STAGE_SPLIT, SELF_BILLING, ERP_UPD_STRATEGY, CHANGE_PROCESS_FWO).
27. Feld ERP_UPD_STRATEGY, Datenelement /SCMTMS/ERP_UPD_STRATEGY_4_FDI "Change Process for Freight Settlement Documents", Domaenenwerte (EN): 02 Create New FSD for Delta Amount, 03 Reverse and Repost with New FSD.
28. Reports `/SCMTMS/SFIR_CREATE_BATCH` "Erstellung von Frachtabrechnungsbelegen", `/SCMTMS/SFIR_TRANSFER_BATCH` "Buchung von Frachtabrechnungsbelegen" (Paket /SCMTMS/BATCH).
29. FSD-Arten Tabelle `/SCMTMS/C_SFIR_T`; PPF-Profil mit Wertehilfe BO /SCMTMS/SUPPFREIGHTINVREQ; `/SCMTMS/TOR_INV_PREP` existiert in PPFTCONDE (Applikation /SCMTMS/TRANSPORTATION).
30. `PPOCE` = Organisation und Besetzung anlegen, `PPOME` = Organisation und Besetzung aendern (TSTC-Texte). Kurs nennt beide.
31. `SBGRFCMON` = bgRFC Monitor; `WLFLTM2` = Uebersicht fuer Frachtkostenverteilung.
