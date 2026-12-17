# Notiz T064 Output Management Adapter

EG = Enhancement Guide TM 9.x 7.3.4 (eg.txt Z. 12598-13114) und 7.4.4 (Z. 13528-13580). U20 am 11.12.2026 nicht erreichbar.

1. EG 7.3.4: Fuer die Verbindung Formular - PPF - Output Management braucht man ABAP-Code: eine Printing Class und eine BO Service Class.
2. EG 7.3.4 Printing Class: ZCL_ENH_PRINTOUT_FWO erbt von /SCMTMS/CL_PRINTOUT (TM-Oberklasse fuer Druckbelege); fuellt die Druckstruktur des Formulars mit Daten einer BO-Instanz; Methode FILL_PRINTSTRUCTURE redefinieren (liest Daten z. B. mit /SCMTMS/CL_TRQ_HELPER=>READ_NODES).
3. EG 7.3.4 BO Service Class: ZCL_ENH_TRQ_PPF_SERVICE erbt von /BOFU/CL_PPF_SERV_FOR_BO (PPF Services for BO); kommuniziert mit PPF und Output Management und nutzt die Printing Class.
4. EG 7.3.4: Attribute MV_AD_TRQ_FWO_PRINT / MV_AD_TRQ_FWO_PRINT_MAN (Typ PPFDTT) mit Konstanten ZENH_TRQ_FWO_PRINT / ZENH_TRQ_FWO_PRINT_MAN = Namen der Aktionsdefinitionen; Konstruktor ruft super->constructor und setzt die Attribute.
5. EG 7.3.4 PERSONALIZE_DOC_BY_ABAP redefiniert: ueber IO_CONTAINER->GET_DB_KEY Root-Schluessel holen, BO-Name und Knoten aus dem PPF-Container bestimmen, Objekt der Printing Class erzeugen, PRINT_DOCUMENT aufrufen, Meldungen an IO_MESSAGE.
6. EG 7.3.4 DETERMINE_PRINTER_BY_ABAP redefiniert (hier richtig geschrieben): GET_PRINTER_FOR_LOGON_USER (nutzt SUSR_GET_USER_DEFAULTS, Benutzervorgaben USDEF) in ET_DATA; ist DEVICE leer, Default 'A000'.
7. EG 7.3.4 /BOFU/IF_PPF_SERV_FOR_BO~GET_PROFILES redefiniert: bestimmt das richtige PPF-Aktionsprofil. Die Einstellung steht am TRQ-Root bzw. Typ; fuer angelegte/geaenderte Instanzen aktuelles Bild, fuer geloeschte Before Image.
8. EG 7.3.4 Code GET_PROFILES: Profile des Output Agents per CONF_GET_VALID_PPF_PROF; alle TRQ-Typen per /SCMTMS/CL_TRQ_HELPER_CUST=>GET_TRQTYPE_ALL. Ist am Typ PPF_PROFILE_AUTO = abap_true, wird das Profil automatisch nach Output-Management-Adapter-Customizing bestimmt (Aufruf super->GET_PROFILES fuer diese Schluessel). Sonst werden PPF_PROFILE und PPF_PROFILE_ADD des Typs genommen, wenn sie in den gueltigen Profilen des Output Agents stehen. Ergebnisse werden in ET_DATA zusammengefuehrt.
9. EG 7.4.4: Output-Management-Adapter-Settings bestimmen die Ausgabe fuer einen BO-Knoten; verbinden das BO (liefert Belegdaten) mit der PPF-Konfiguration; dafuer wird die BO Service Class aus 7.3.4 genutzt.
10. EG 7.4.4 Pfad: SPRO Cross-Application Components > Processes and Tools for Enterprise Applications > Reusable Objects and Functions for BOPF Environment > PPF Adapter for Output Management > Maintain Output Management Adapter Settings.
11. EG 7.4.4 Dialogstruktur "PPF Output Agents for BO Nodes", Neue Eintraege: Business Object /SCMTMS/TRQ, Node ROOT, Output Agent ZENH_TRQ_STANDARD, Agent Class for Node ZCL_ENH_TRQ_PPF_SERVICE, Enable X.
12. EG 7.4.4: Ein PPF Output Agent bezeichnet die Kombination/Verbindung eines BO-Knotens mit einem PPF-Aktionsprofil (dessen Aktionen die BO-Daten erhalten und bei der Ausfuehrung nutzen).
13. EG 7.4.4 Dialogstruktur "Assign PPF Profiles": Action Profile ZENH_TRQ_FWO_PRINT, Enable X, Output Type "Has Uncritical o/p: Process after Commit (background)", Preprocess Actions leer, Application for Action Profile leer. Danach sichern.
14. notiz-t062 Fakt 11: Druckerfindung Reihenfolge BAdI PRINTER_DETERM_PPF (DETERMINE_PRINTER_BY_ABAP/_BY_FDT), statischer Drucker in Processing Details, Benutzereinstellungen.
15. notiz-p056 (U20, Sitzung 24): /SCMTMS/C_TORTY hat PPF_PROFILE und PPF_PROFILE_ADD (Freight-Order-Typ).

Offene Punkte Sitzung 26 (Stand): Schreibweise DETERMINE_PRINTER_BY_ABAP im EG-Code 7.3.4 Schritt 8 eindeutig (ohne Tippfehler); U20-Pruefung weiter offen. PPF_PROFILE_AUTO/PPF_PROFILE_ADD: Bedeutung jetzt aus EG-Code am TRQ-Typ belegt.

Nicht aufgenommen: Bedeutung der anderen Output-Type-Werte und von "Preprocess Actions"; Formular-Anlage (7.3.1-7.3.3); vollstaendiger Code.
U20-Pruefung Sitzung 28 (11.12.2026): /BOFU/CL_PPF_SERV_FOR_BO hat protected DETERMINE_PRINTER_BY_ABAP (Import IS_PPF_CONF, IS_PPF_PROF, IS_PPF_ACT, IO_CONTEXT CL_CONTEXT_PPF, IV_KEY, IO_MESSAGE; Export ET_DATA PPFSPRINT) und DETERMINE_PRINTER_BY_FDT; Schreibweise DETERMINE (EG-Schreibweise DETETMINE ist Tippfehler). Oeffentlich: /BOFU/IF_PPF_SERV_FOR_BO~DETERMINE_PRINTER. Lektion stimmt.
