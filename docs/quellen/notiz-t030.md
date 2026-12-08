# Faktennotiz T030 Debugging in TM: Grundlagen

Kurs S4TM6 nicht oeffentlich (training.sap.com nur Inhaltsliste; learning.sap.com/courses/s4tm6 = 404). Quellen daher:
ABAP-Schluesselwortdoku (sap-docs offline: ABAPBREAK-POINT, ABENCHECKPOINT_GLOSRY, ABENCHECKPOINT_GROUP_GLOSRY, ABAPLOG-POINT),
Enhancement Guide TM 9.x (eg.txt), U20 510.

1. BREAK-POINT ohne ID immer aktiv; mit ID group ueber Checkpoint-Gruppe steuerbar. Dialog: Absprung in den Debugger. (ABAPBREAK-POINT)
2. Hintergrund: keine Unterbrechung; dauerhaft aktiver Breakpoint schreibt "Breakpoint reached" ins Systemlog; Breakpoints mit ID werden ignoriert. (ABAPBREAK-POINT)
3. Verbuchung: ohne Update-Debugging wie Hintergrund; mit Update-Debugging wie Dialog. (ABAPBREAK-POINT)
4. ICF/APC: Halt im SAP-GUI-Debugger nur bei eingeschaltetem externem Debugging (SICF oder externer Breakpoint im Editor, Standard 2 Stunden); sonst wie Hintergrund; ADT-Debugger kann auch ohne. (ABAPBREAK-POINT)
5. Ohne Quelltextaenderung: Session-Breakpoints (Editor, alle ABAP-Sessions der Benutzersitzung), externe Breakpoints (Editor oder SICF, gelten auch fuer andere Benutzersitzungen, gut fuer RFC/ICF/APC), Debugger-Breakpoints (im Debugger, fuer die laufende Debugging-Sitzung, als extern sicherbar). (ABAPBREAK-POINT)
6. BREAK-POINT ohne ID ist in Produktivprogrammen nicht erlaubt, erweiterte Programmpruefung meldet Fehler; BREAK <user> ist ein Makro. (ABAPBREAK-POINT)
7. Checkpoint = Oberbegriff fuer Assertions, Breakpoints, Logpoints (ASSERT, BREAK-POINT, LOG-POINT); inaktive werden ignoriert. (ABENCHECKPOINT_GLOSRY)
8. Checkpoint-Gruppe = Repository-Objekt; anlegen und Aktivierung pflegen mit Transaktion SAAB; Einstellung gilt fuer alle Checkpoints der Gruppe; Aktivierungsvarianten fuer mehrere Gruppen. (ABENCHECKPOINT_GROUP_GLOSRY)
9. Fuer BREAK-POINT ID nur Betriebsarten inaktiv oder "break". (ABAPBREAK-POINT)
10. LOG-POINT ID group [SUBKEY] [FIELDS]: aktiver Logpoint schreibt Eintrag, Auswertung in SAAB; Betriebsarten inaktiv/protokollieren; nur fuer Testzwecke, keine API zum Lesen. Dynamische Logpoints per SDLP oder ADT. (ABAPLOG-POINT)
11. U20 510: Checkpoint-Gruppen /SCMTMS/* in AAB_ID_PROP, u. a. /SCMTMS/PLN_FUB_DEBUG ("Checkpoint group for debugging"), /SCMTMS/TOR_CC_DEBUG ("TOR change controller debugging"), /SCMTMS/TOR_PPF_DEBUG ("Debug checkpoint group for TOR PPF"), /SCMTMS/TEND_DEBUG_DET ("Debug Tendering Determinations", dazu _ACTION, _PROPERTIES, _QUERY, _VAL), /SCMTMS/UI_FPM ("Checkpoint group for TM FPM Applications"), /SCMTMS/TOR_ERROR ("TOR checkpoint - something went wrong"), /SCMTMS/BATCH_DEBUG. Texte aus AAB_ID_PROPT. Verwendungsstellen im Code nicht ermittelt. (U20)
12. EG 4.3.7: Ausfuehrung einer Bedingung sehen: Breakpoint in Methode PROC_CONDITIONS der Klasse /SCMTMS/CL_COND_OL; Klasse kapselt BRF+-Aufruf. (EG)
13. U20: PROC_CONDITIONS ist public CLASS-METHOD, Import IT_BOINST_KEY, IT_COND_ID/IV_COND_ID, Export ET_BOKEY_COND_RESULT, Changing CO_MESSAGE, raising /SCMTMS/CX_COND_PROCESSING. (U20)
14. EG: In BOBX Kommando DEBUG schaltet ein Enhancement-Objekt in Debug-Modus; laut Warnung nur fuer Supportzwecke, kann zu Inkonsistenzen und korruptem Modell fuehren. (EG Kap. 3, Action-Beispiel)
15. U20: BOPF-Einstiegspunkte: /BOBF/IF_FRW_DETERMINATION und /BOBF/IF_FRW_VALIDATION haben CHECK_DELTA, CHECK (DEFAULT IGNORE) und EXECUTE; /BOBF/IF_FRW_ACTION hat EXECUTE, PREPARE, RETRIEVE_DEFAULT_PARAM. (U20)
16. U20: Implementierende Klassen: /BOBF/DET_LIST-DET_CLASS, /BOBF/VAL_LIST-VAL_CLASS, /BOBF/ACT_LIST-ACT_CLASS (letzteres aus Sitzung 5). (U20)
