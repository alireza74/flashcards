# Faktennotiz T023 Nachrichtenkonzept (04.12.2026)

Quellen: EG 3.4.2 (eg.txt Z. 2966-3075); U20 Mandant 510.

1. EG 3.4.2: BOPF transportiert Nachrichten durch den Aufrufstapel mit einem Nachrichtenobjekt (message object).
   Nachrichten koennen z. B. in Action, Determination, Validation oder Query entstehen.
2. EG: Die Schnittstelle dieser Entitaeten hat Parameter EO_MESSAGE, Referenz auf /BOBF/IF_FRW_MESSAGE.
   U20: EO_MESSAGE TYPE REF TO /BOBF/IF_FRW_MESSAGE als EXPORTING in /BOBF/IF_FRW_ACTION (EXECUTE, PREPARE),
   /BOBF/IF_FRW_DETERMINATION, /BOBF/IF_FRW_VALIDATION, /BOBF/IF_FRW_QUERY.
3. U20 /BOBF/IF_FRW_ACTION EXECUTE, Doku EO_MESSAGE: Container fuer Info-, Warn- und Fehlermeldungen.
   EV_STATIC_ACTION_FAILED (nur statische Actions): bei Nicht-CDS-BOs gilt es ohne explizites Setzen als true,
   wenn EO_MESSAGE eine Nachricht mit Schwere "error" enthaelt.
4. EG: Konzept beruht auf klassenbasierten Nachrichten; eigene Nachrichtenklassen erben von der BOPF-Standardklasse
   (EG schreibt /BOBF/CM_FRM). U20: /BOBF/CM_FRM existiert nicht; richtig /BOBF/CM_FRW "BOPF Message Class",
   ABSTRACT, INHERITING FROM CX_DYNAMIC_CHECK.
5. U20 /BOBF/CM_FRW: Konstanten CO_SEVERITY_ABEND 'A', _ERROR 'E', _INFO 'I', _SUCCESS 'S', _WARNING 'W';
   CO_LIFETIME_STATE 1, CO_LIFETIME_TRANSITION 2; Attribute SEVERITY, SYMPTOM, LIFETIME (Default transition), READ-ONLY.
6. EG-Beispiel: CREATE OBJECT lm_applog TYPE /scmtms/cm_applog_msg mit symptom, ms_origin_location, severity, textid,
   mv_attr1..4, mv_detlevel, mv_probclass, ms_context, mv_bopf_location; dann co_message->add_cm( io_message = lm_applog ).
   U20: /SCMTMS/CM_APPLOG_MSG "Application Log Message Class", INHERITING FROM /BOBF/CM_FRW, FINAL;
   Konstante SC_SYMPTOM_LOG_CTX = 'LOG.CTX'.
7. U20 /BOBF/IF_FRW_MESSAGE Methoden u. a.: ADD (anderen Container uebernehmen), ADD_CM (io_message REF TO /BOBF/CM_FRW
   oder it_message), ADD_CM_WITH_NEW_LOCATION, ADD_EXCEPTION (deprecated), ADD_MESSAGE (is_msg TYPE SYMSG),
   CHECK (ev_error_messages = true bei Fehlermeldungen), GET (et_message), GET_MESSAGES (iv_severity ...).
8. EG: Mehrere Nachrichtenobjekte koennen zur Laufzeit unabhaengig existieren. Damit eine Nachricht durch den
   Aufrufstapel geht, muss sie an EO_MESSAGE haengen.
9. EG: Der Weg ueber CREATE OBJECT braucht viele Zeilen und der Verwendungsnachweis findet die Stelle der
   Nachricht nicht; darum empfohlen: klassisches MESSAGE ... INTO lv_temp (lv_temp TYPE c), Nachrichtenklasse aus SE91.
   Damit wird nichts angezeigt, aber SY-MSGTY, SY-MSGNO usw. (alle SY-MSG*) sind gefuellt.
10. EG: Danach /SCMTMS/CL_COMMON_HELPER=>MSG_HELPER_ADD_SYMSG (Beispiel iv_key = /scmtms/if_tor_c=>sc_bo_key,
    iv_node_key = /scmtms/if_tor_c=>sc_node-root, CHANGING co_message = eo_message) wandelt SY-MSG* in eine
    BOPF-Nachricht im Nachrichtenobjekt.
11. U20 Signatur MSG_HELPER_ADD_SYMSG (CLASS-METHODS, public): IMPORTING iv_bopf_location_key, iv_key, iv_node_key,
    iv_attribute, it_attributes, iv_subobject, iv_detlevel (Default /scmtms/cl_applog_helper=>sc_al_detlev_default),
    iv_probclass (Default ...sc_al_probclass_medium), iv_bo_key, alle optional; CHANGING co_message REF TO /BOBF/IF_FRW_MESSAGE.
    Rumpf ruft /SCMTMS/CL_MSG_HELPER=>MSG_HELPER_ADD_SYMSG auf.
12. EG: Vorteile: weniger Aufwand, lesbar, Verwendungsnachweis findet jede Stelle; fuer Kunden-/Partnercoding
    Standardweg fuer Nachrichten, die bis zur Oberflaeche durchgereicht werden.

Nicht aufgenommen: Fabrikmethode zum Erzeugen eines neuen Nachrichtenobjekts (nicht im EG, nicht nachgesehen);
Bedeutung von iv_key vs. iv_bo_key im Helfer (EG-Beispiel uebergibt den BO-Key an iv_key, Semantik nicht geprueft);
Lifetime-Bedeutung state/transition im Detail.
