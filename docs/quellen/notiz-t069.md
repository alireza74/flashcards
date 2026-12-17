# Notiz T069 Change Controller erweitern und Trigger-Konzept

EG = Enhancement Guide TM 9.x 4.4.5 (eg.txt Z. 6211) und 4.4.6 (Z. 6289). U20 510 am 11.12.2026 erreichbar.

1. EG 4.4.5: Struktur /SCMTMS/S_TOR_CCCHG des Knotens CC_CHG_TR hat schon viele Attribute fuer Aenderungsarten; Kunden/Partner muessen evtl. auf andere oder zusaetzliche Aenderungen reagieren.
2. EG 4.4.5 (1): BAdI /SCMTMS/TOR_CHACO_CHANGES_DET erweitert die Standardlogik zum Erkennen von Aenderungen an TOR-Instanzen. Methoden: DET_DATE_AND_LOC_CHANGES (Datums- und Ortsaenderungen erkennen/klassifizieren, erweitern oder ersetzen), DET_QUANTITY_CHANGES (Mengenaenderungen, erweitern oder ersetzen), DET_CUSTOM_CHANGES (kundeneigene Aenderungen in Erweiterungsfeldern von CC_CHG_TR ablegen).
3. EG 4.4.5: Erweiterungsfelder kommen ueber das Extension Include EEW_TOR_CCCHG in den Knoten.
4. EG 4.4.5 (2) Reaktion erweitern: eigene DADs im Customizing fuer Zugriff auf Erweiterungsfelder von CC_CHG_TR; damit Conditions fuer Datums-/Mengentoleranz und Strategiefindung; eigene Strategiemethoden mit Service Type TOR_CHACO oder TOR_CHACOS; Standard- und eigene Methoden zu neuen Strategien dieser Service Types kombinieren.
5. EG 4.4.5 (3): Change Controller kann Events ausloesen, z. B. Verspaetung eines Frachtauftrags; System kann dann z. B. Mail mit Alert an den Verantwortlichen schicken.
6. EG 4.4.5: Beispiel Standardmethode TOR_DELAY, implementiert in /SCMTMS/CL_CHACO_METHODS Methode HANDLE_DELAY_FROM_EXECUTION; fuellt interne Tabelle MT_ALERT_CAT_KEYS_MESS des Change Controller Request Object mit TOR-Schluesseln je Alert-Kategorie und Messages.
7. EG 4.4.5: Eigene Methoden, die Events ausloesen sollen, muessen MT_ALERT_CAT_KEYS_MESS fuellen ("registrieren").
8. EG 4.4.5: Zum endgueltigen Ausloesen Standardmethode CHACOALERT NACH den event-ausloesenden Methoden in die Strategie; implementiert in /SCMTMS/CL_CHACO_METHODS Methode CHACO_CREATE_ALERT.
9. EG 4.4.5: Alerts erscheinen in der Alert Inbox der zustaendigen Benutzer.
10. EG 4.4.6: Trigger-Konzept erlaubt, dass Aktionen erfolgreich enden, auch wenn wegen Sperren nicht alle Operationen ausgefuehrt wurden.
11. EG 4.4.6 Beispiel: (1) Mengenaenderung im Speditionsauftrag (TRQ) aendert Menge der FU; (2) Change Strategy START_TEND gefunden (Tendering neu starten); (3) zugeordneter Frachtauftrag gesperrt, Tendering kann nicht sofort neu starten; (4) Trigger TOR_APPLY_CHACO_STRATEGY gesetzt, um START_TEND spaeter zu verarbeiten; (5) Report /SCMTMS/PROCESS_TRIGGER_BGD verarbeitet Trigger periodisch, bis die Strategie erfolgreich ist; Report periodisch einplanen.
12. EG 4.4.6: Trigger im Standard in Trigger Registry Table /SCMTMS/I_TRIG (Systemtabelle) definiert. Zwei Arten: Trigger durch Action Calls und durch Function Module Calls.
13. EG 4.4.6: Helferklasse /SCMTMS/CL_TRIG_HELPER: SET_TRIGGER_FOR_ACTION (nach Aktion; prueft Failed Keys wegen Sperren und setzt Trigger fuer diese) und SET_TRIGGER_FOR_FUNCTION (nach Funktionsbaustein; prueft Sperrprobleme, setzt Trigger). Aufruf auch in eigenem Code nach eigenen Aktionen/FBs.
14. EG 4.4.6 Beispielaufruf SET_TRIGGER_FOR_FUNCTION: it_key, it_failed_key, is_parameter, iv_trigger_id = /scmtms/if_trig_c=>gs_c_trigger_id-tor_apply_chaco_strategy, iv_function_module = /scmtms/if_tor_strat_const=>sc_fm_proc_strategy-chaco, io_message.
15. EG 4.4.6 SET_TRIGGER_FOR_ACTION Parameter: io_message, it_failed_key, is_action_context, iv_trigger_id, it_forced_key; zurueck eo_message, et_failed_key.
16. EG 4.4.6: Gesetzte Trigger in Trigger Header Table /SCMTMS/D_TRIGHD (Trigger-Kontext: BO, Knoten, Instanzschluessel, welcher Trigger). Report /SCMTMS/PROCESS_TRIGGER_BGD fuehrt die Funktion erneut aus und loescht den Eintrag bei Erfolg; Tabelle = Arbeitsvorrat des Reports.
17. U20: BAdI /SCMTMS/TOR_CHACO_CHANGES_DET in BADI_MAIN, Interface /SCMTMS/IF_TOR_CC_CHANGES_DET, SINGLE_USE X.
18. U20: /SCMTMS/S_TOR_CCCHG endet mit include /SCMTMS/INCL_EEW_TOR_CCCHG; Felder u. a. CHG_QUANTITY, CHG_DATE, CHG_LOCATION, EXEC_TOR_EVENT, FORCE_CHACO, CHG_DATE_MAX_DELTA, CHG_QUAN_MAX_DELTA_WEI.
19. U20: /SCMTMS/I_TRIG Spalten TRIGGER_ID, TRIGGER_CLASS, BO_NAME, BO_NODE, BO_ACTION, IMPL_CLASS. Eintrag TOR_APPLY_CHACO_STRATEGY: Klasse /SCMTMS/CL_TRIG_CONTROL_FM, BO /SCMTMS/TOR, Knoten ROOT; TRQ_CHACO analog fuer /SCMTMS/TRQ. Aktions-Trigger z. B. PROPAGATE_EXECUTION_INFO mit /SCMTMS/CL_TRIG_CONTROL_ACTION.
20. U20: Report /SCMTMS/PROCESS_TRIGGER_BGD "Hintergrundjob zum periodischen Bearbeiten von Triggern", Paket /SCMTMS/BO_TRIGGER.
21. U20: In /SCMTMS/CL_CHACO_METHODS haben CHACO_CREATE_ALERT und HANDLE_DELAY_FROM_EXECUTION Importing IO_METHPAR (ref to /SCTM/CL_METH_PARAMETER) und IT_REQUEST (/SCTM/TT_REQUEST).
22. U20: Felder am TOR-Typ (Tabelle /SCMTMS/C_TORTY, Include /SCMTMS/CHACO_CUST): DEF_CHACO_STRAT, CHACO_CONDITION, TOL_QUAN_CONDIT, TOL_DATE_CONDIT.

Nicht aufgenommen: Inhalt von /SCMTMS/D_TRIGHD (nicht abgefragt); Bedeutung DEL_CHACO_STRAT (nicht belegt); Ablauf der Alert-Zustellung im Detail.
