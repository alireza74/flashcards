# Faktennotiz T022 Do Action und Action-Parameter (04.12.2026)

Quellen: EG 3.2.7-8 (eg.txt Z. 1271-1327); U20 Mandant 510.

1. EG 3.2.7: do_action startet eine Action fuer TRQ-Instanzen, gegeben durch ROOT-Schluessel; Beispiel Action CONFIRM
   des TRQ-ROOT: iv_act_key = /scmtms/if_trq_c=>sc_action-root-confirm, it_key = lt_key, is_parameters auskommentiert
   ("Action Parameters if available & required"); IMPORTING eo_change, eo_message, et_failed_key.
2. EG 3.2.8: dasselbe mit Parametern: CREATE DATA lr_action_param; lr_action_param->no_check = abap_true;
   lr_action_param->automatic = abap_false; is_parameters = lr_action_param.
3. U20 /BOBF/IF_TRA_SERVICE_MANAGER do_action: IMPORTING iv_act_key (/BOBF/ACT_KEY), it_key (/BOBF/T_FRW_KEY, optional),
   is_parameters (REF TO data, optional); EXPORTING eo_change, eo_message, et_failed_key, et_failed_action_key,
   ev_static_action_failed (abap_bool), et_data (INDEX TABLE), et_data_link. RAISING /BOBF/CX_FRW_CONTRCT_VIOLATION.
4. U20 Doku do_action: fuehrt Action IV_ACT_KEY mit Parameter IS_PARAMETERS auf IT_KEY aus; ET_FAILED_KEY = Schluessel aus
   IT_KEY, auf denen die Action nicht moeglich ist, weil Instanzen nicht existieren; EV_STATIC_ACTION_FAILED nur fuer
   statische Actions; ET_DATA = Rueckgabedaten der Action.
5. U20 check_action (Service Manager): prueft, ob Action auf Instanzen ausfuehrbar ist (Doku: z. B. S&AM-Einschraenkungen,
   Action-Properties, fehlgeschlagene Action-Validierung); Parameter iv_act_key, it_key, is_parameters; eo_message,
   et_failed_key, et_failed_action_key.
6. U20 /SCMTMS/IF_TRQ_C: SC_ACTION-ROOT-CONFIRM = '80E0ED0A0C021DEF85E4DA4FE4B898E9' (Typ /BOBF/ACT_KEY);
   SC_ACTION_ATTRIBUTE-ROOT-CONFIRM: NO_CHECK, OVERWRITE_CONF, KEEP_EXIST_CONF, AUTOMATIC, FUB_CONSIDER_PENDING_TRQ_KEYS.
7. U20 Tabelle /BOBF/ACT_LIST fuer diesen Key: ACT_NAME CONFIRM, ACT_CLASS /SCMTMS/CL_TRQ_A_STATUS_CNF,
   PARAM_DATA_TYPE /SCMTMS/S_TRQ_A_CONFIRM, ACT_CARDINALITY '2'.
8. U20 /BOBF/IF_CONF_C: SC_ACT_CARD_STATIC '0', SC_ACT_CARD_ONE '1', SC_ACT_CARD_MANY '2'.
9. U20 Struktur /SCMTMS/S_TRQ_A_CONFIRM: .INCLUDE, NO_CHECK (BOOLE_D), OVERWRITE_CONF, KEEP_EXIST_CONF, AUTOMATIC (BOOLEAN),
   FUB_CONSIDER_PENDING_TRQ_KEYS (BOOLE_D).
10. U20 /BOBF/IF_FRW_ACTION: Methoden EXECUTE, PREPARE (Schluesselmenge erweitern), RETRIEVE_DEFAULT_PARAM (Default-Parameter fuer UI).
    EXECUTE: is_ctx, it_key, io_read, io_modify, is_parameters (REF TO data); eo_message, et_failed_key, ev_static_action_failed,
    et_data, et_data_link; RAISING /BOBF/CX_FRW.
11. U20 /SCMTMS/CL_TRQ_A_STATUS_CNF implementiert /BOBF/IF_FRW_ACTION; in execute: ASSIGN is_parameters->* TO <ls_confirm_param>;
    bei <ls_confirm_param>-automatic = abap_true keine Weitergabe; sonst CREATE DATA lr_param_chaco und
    io_modify->do_action( iv_act_key = sc_action-root-call_change_controller, is_parameters = lr_param_chaco ).

Nicht aufgenommen: Bedeutung von OVERWRITE_CONF/KEEP_EXIST_CONF (nicht nachgesehen), Inhalt des .INCLUDE,
Bedeutung ACT_CAT-Werte im Detail, et_failed_action_key-Doku bei do_action (keine Doku-Zeile gesehen).
12. U20 Doku do_action (Service Manager): "must either be used by the consumer or out of a BOPF entity implementation
    to execute an action, which is located on a foreign business object". eo_change: "These changes are performed by
    the execution of the action".
