# Faktennotiz T031 Anwendungsprotokoll in TM

Quelle: nur U20 510 (05.12.2026).

1. Transaktionen (TADIR, Paket SZAL): SLG0 "Anwendungs-Log: Objektpflege", SLG1 "Protokolle anzeigen", SLG2 "Protokolle loeschen".
2. Protokollobjekte /SCMTMS/* (BALOBJT): /SCMTMS/TMS "SCM Transportmanagement", /SCMTMS/PLN "Transportplannung" (sic), /SCMTMS/GENAI "Anwendungsprotokoll der generativen KI in TM".
3. Unterobjekte /SCMTMS/TMS (BALSUBT) u. a.: BF Sonstiges, BP Stapelverarbeitung, CHACO Aenderungsverarbeitung, CS Kommunikationsdienste, DG Gefahrgut, EM Event Management, FUB Frachteinheitenerzeugung, INT ERP Integration, MD Stammdaten, OM Auftragsverarbeitung, PLN Transportplanung, SCT Untervergabe, TCM Transportkosten, OPT_RUN Optimiererlauf, TRIG Trigger fuer asynchrone Aenderungen, INV_VARIANCE Frachtrechnungsabweichung, ACCR_POSTING Buchung von Rueckstellungen. /SCMTMS/PLN: TC Transport-Cockpit. /SCMTMS/GENAI: /SCMTMS/CONV_PLN Dialogorientierte Planung, TMDOX Intelligenter Wareneingang.
4. Hilfsklasse /SCMTMS/CL_APPLOG_HELPER "TM Application Log Helper Class" (Paket /SCMTMS/CMN_PRG); /SCMTMS/CL_DLVP_APPLOG ist "OBSOLETE, use /SCMTMS/CL_APPLOG_HELPER".
5. Konstanten: SC_AL_OBJ_TM = '/SCMTMS/TMS' (Default fuer IV_OBJECT); SC_AL_SOBJ_* z. B. PLN, FUB, CHACO, INT; Problemklassen SC_AL_PROBCLASS_VERY_IMPORTANT 1, _IMPORTANT 2, _MEDIUM 3 (Default), _ADD_INFO 4, _OTHERS space; Detaillevel SC_AL_DETLEV_SUMMARY 1, _DEFAULT 2 (Default), _DETAIL 3, _TECHNICAL 9.
6. Public-Methoden u. a.: INIT_APPLOG_BO, ADD_SYMSG2APPLOG_BO, ADD_FRWMSG2APPLOG_BO (IO_MESSAGE /BOBF/IF_FRW_MESSAGE), ADD_BAPIRET2APPLOG_BO, ADD_EXCEPTION2APPLOG_BO, ADD_TEXT2APPLOG_BO, FLUSH_APPLOG_QUEUE (ET_APPLOGNO), APPLOG_DISPLAY, CLEANUP_APPLOG. Viele haben IV_USE_BAL (Default false) und IV_QUEUE_MSG.
7. INIT_APPLOG_BO: IV_RETENTION_DAYS Default 30 -> ALDATE_DEL = sy-datum + 30; IV_SET_RETENTION_DAY_MAX -> 99991231. Unterobjekt leer -> 'BF'. ALMODE 'B' bei sy-batch, sonst 'D'. Erste Meldung aus Nachrichtenklasse /SCMTMS/APPLOG (002/003 mit BO, 006/007 mit Originator, 004/005 sonst; Batch bzw. Dialog), Detaillevel 1.
8. INIT_APPLOG_BO: IV_USE_BAL = false -> Kopf und Meldung per BOPF-Modify ins BO /BOFU/ (Konstanten /BOFU/IF_BAL_APPLICATION_LOG_C, Knoten HEADER, LOG_MESSAGE), Handle aus HEADER-LOG_HANDLE; IV_USE_BAL = true -> direkt BAL_LOG_CREATE und BAL_LOG_MSG_ADD.
9. BALHDR U20 510: Protokolle /SCMTMS/TMS, Unterobjekt PLN, vom 29.11.2026, ALPROG SAPMHTTP, ALDATE_DEL 29.12.2026 (30 Tage).
10. Log 00000000000018026773 (SAPQuery application_log): 3 Meldungen; 1: "Dialog: Business-Objekt /SCMTMS/TOR, Benutzer ..., Datum 29.11.2026, Uhrzeit 21:38:04" (Typ S, Level 1); 2/3: Spediteurermittlung fuer TOR "TM-ON-STREET 3265" (Typ I, Level 2), mit TOR_KEY.
