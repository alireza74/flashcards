# Notiz T038 Action-Validations

EG = Enhancement Guide TM 9.x 3.3.7 (eg.txt Z. 2116-2158), 3.3.8 (Z. 2159-2210). U20 = Mandant 510, 10.12.2026.

1. EG 3.3.7: Action-Validation gehört zu einer bestimmten Action; Prüflogik läuft automatisch, wenn die Action aufgerufen wird, bevor sie ausgeführt wird; prüft, ob die Action möglich ist. Schlagen Validations fehl, wird die Action für diese Instanzen nicht ausgeführt.
2. EG: Wizard für erweiterbare Standard-Actions und Erweiterungs-Actions; Kontextmenü der Action im Enhancement Object -> Create Action Validation; Beispiel Action ZENH_ROOT_DEMO_ACTION (FO-Root, Enhancement Object ZENH_TOR); Name ZENH_ROOT_DEMO_ACTVAL; Klasse ZCL_ENH_V_ROOT_DEMO_ACTVAL; Klasse implementiert /BOBF/IF_FRW_VALIDATION; Complete; Logik in der Klasse (Doppelklick).
3. U20 /BOBF/IF_FRW_VALIDATION: CHECK_DELTA, CHECK (DEFAULT IGNORE, CHANGING ct_key), EXECUTE (is_ctx /BOBF/S_FRW_CTX_VAL, it_key, io_read; EXPORTING eo_message, et_failed_key). Kein io_modify. Doku: EXECUTE "does not provide any modifying access"; liefert Meldungen und fehlgeschlagene Schlüssel.
4. U20 Doku ET_FAILED_KEY: Action-Validation -> Action wird für diese Instanzen nicht ausgeführt; Konsistenz-Validation in save-verhindernder Gruppe -> Sichern verhindert, wenn nicht leer; in statusberechnender Gruppe -> Status "inconsistent".
5. U20 /BOBF/IF_CONF_C: SC_VAL_CAT_ACTION 1, SC_VAL_CAT_OBJECT 2.
6. U20 /BOBF/VAL_LIST: VAL_KEY, VAL_NAME, NODE_KEY, BO_KEY, VAL_CAT, VAL_IMPACT, VAL_CLASS u. a. /BOBF/VAL_CONF: VAL_KEY, ACT_KEY, NODE_CAT_KEY, CONF_KEY. /BOBF/VAL_NET: VAL_KEY_FROM, VAL_KEY_TO.
7. U20 TOR Action-Validations (VAL_CAT 1), u. a. VAL_ROOT_ACTION, VAL_ITEM_TR_ACTION, VAL_STOP_ACTION, VAL_STOP_SUCCESSOR_ACTION, VAL_TENDRESP_ACTION (alle Klasse /SCMTMS/CL_TOR_V_ACT), CHECK_POST_ACCRUALS (/SCMTMS/CL_TOR_V_ACCRUAL_DATA); VAL_IMPACT leer.
8. U20 /BOBF/VAL_CONF zu VAL_ROOT_ACTION: u. a. Actions CREATE_RECOVERY_ORDER, CANCEL, COPY (erste 3 Zeilen, Limit 3). CHECK_POST_ACCRUALS: keine Zeile in VAL_CONF.
9. EG 3.3.8: Pre-/Post-Action-Enhancement nur für erweiterbare Standard-Actions; Pre vor, Post nach der Action automatisch; Parameterstruktur der Basis-Action wird übergeben; Klasse implementiert /BOBF/IF_FRW_ACTION; Beispiel ASSIGN_TSP am FO-Root, ZENH_PRE_ASSIGN_TSP, ZCL_ENH_A_PRE_ASSIGN_TSP.
10. T022: check_action prüft, ob Action ausführbar ist; do_action; et_failed_key; /BOBF/ACT_LIST.
11. T030: Klasse einer Validation in /BOBF/VAL_LIST-VAL_CLASS.

Nicht aufgenommen: warum CHECK_POST_ACCRUALS keine VAL_CONF-Zeile hat (nicht geklärt); Gesamtzahl der Actions zu VAL_ROOT_ACTION; Zusammenhang check_action -> Action-Validation (nicht belegt).
