# Faktennotiz T034 TM-Helper-Klassen

Quellen: EG = Enhancement Guide TM 9.x, Kap. 4.6 (`eg.txt` Z. 6525-6605), U = U20 510 (10.12.2026).

1. Wiederkehrende Funktionen, die Kundencoding (BAdIs, implizite Enhancements) und der Standard immer wieder brauchen, sind in Helper-Klassen implementiert. (EG 4.6)
2. Finden: SE24, Objekttyp `/SCMTMS/*HELPER*`, F4; EG: mehr als 160 Helper-Klassen (Stand TM 9.x), Kurzbeschreibung gibt den Zweck an; Namenskonvention je BO, z. B. `/SCMTMS/CL_TOR_HELPER_XXX`. (EG 4.6.1)
3. EG-Beispiel `/SCMTMS/CL_TOR_HELPER_STAGE` liefert Stufeninformationen einer Menge von FOs; EG nennt Methode "GET_SATGES" (Tippfehler). U20: es gibt keine Methode GET_STAGES, sondern statische Methode `GET_STAGE` (Importing u. a. IT_ROOT_KEY, IT_ROOT, IT_STOP, IT_STOP_SUCC, IT_STAGE_KEY, IV_STOP_SEQ_TYPE, IV_DETLEVEL, IV_RETRIEVE_FROM_DB, IV_EXCLUDE_STATISTICAL_STAGES; Exporting ET_STAGE /SCMTMS/T_TOR_STAGE, ET_STOP_SEQ, ET_STOP_SEQ_D, ET_PLN_STAGE, ET_PLN_STAGE_D, ET_STAGE_OVERVW_D). Weitere: GET_STAGE_ITEMS, GET_STAGE_GROUPS, GET_STAGES_BY_SRC_DES_STOP. (EG, U)
4. Gruende (EG 4.6.2): Entwicklungszeit sparen; ein Weg statt vieler (single point of access, konsistente Anwendung); keine inkonsistente Datenbeschaffung - Stopp/Stufe liegen in STOP und STOP_SUCCESSOR; nicht selbst lesen ohne genaue Kenntnis des Datenmodells.
5. Trotzdem: testen und pruefen, ob die Methode im eigenen Fall die noetigen Daten liefert; nicht unnoetig lesen/aufrufen ("as much as necessary and as few as possible"); Performance im eigenen Kontext pruefen - in nicht idealem Kontext evtl. langsam. (EG 4.6.2)
6. U20: 46 Klassen `/SCMTMS/CL_TOR_HELPER%` mit englischem Kurztext, u. a. _STAGE "Helper Methods for Stages", _STOP "BO TO Helper Class for Stop-Related Tasks", _ROOT, _ITEM, _STATUS, _READ "Helper Class to Read TOR data", _CUST "Helper class for TOR customizing access", _QUANTITY, _EVENT "Events and Execution", _TSP "Carrier-related Functions", _ERP "ERP-Integration-Related Tasks", _CHACO "Chg. Controller Time-Related Tasks", _MESSAGE, _UI "Obsolete!!". (U SEOCLASSTX)
7. Aus frueheren Lektionen: `/SCMTMS/CL_TOR_HELPER_STOP=>get_stop_sequence` (T025), `/SCMTMS/CL_APPLOG_HELPER` (T031), `/SCMTMS/CL_COMMON_HELPER=>MSG_HELPER_ADD_SYMSG` (EG Z. 3061, T023-Kontext).
8. Beispielprogramm: SELECT DB_KEY aus /SCMTMS/D_TORROT per TOR_ID, dann `/scmtms/cl_tor_helper_stage=>get_stage( EXPORTING it_root_key = ... IMPORTING et_stage = DATA(lt_stage) )`; Syntaxpruefung U20 (Quelle gegen RSPARAM geprueft, nichts gespeichert): fehlerfrei. (U)

Nicht aufgenommen: Gesamtzahl /SCMTMS/*HELPER* in U20 (nicht gezaehlt); Komponenten von /SCMTMS/T_TOR_STAGE; Bedeutung IV_DETLEVEL-Werte; Laufzeit des Beispiels (nicht ausgefuehrt).
