# Faktennotiz T095 Integration ueberwachen, Fehler finden (11.12.2026)

Quellen: U20 Mandant 510 (11.12.2026); SAP-Hilfe S/4HANA 2025 FPS02 "Business Add-Ins for Logistics Integration"
(loio b16f22a0069543938e42e090628483fb), "Change Transportation Planning View Based on Delivery Bulk Confirmation"
(loio ae02b4e6b9ac11de2b8d000f20fcb6a9); Suchtreffer-Auszug SAP-Hilfe 2025 FPS01 "Enhancement in Logistics Integration"
(loio 80a73971694b48e8b2076436b7f0f39b; Seite selbst nicht abrufbar); Vorwissen notiz-t031, notiz-p077. Kurs S4TM6 nicht verfuegbar.

1. U20: BOPF-BO /SCMTMS/LINC "Logistikintegration Controller" (Paket /SCMTMS/LINC "BO LINC - Logistics INtegration Controller").
   Tabellen /SCMTMS/D_LINCRT (Root), /SCMTMS/D_LINCIT (Item), /SCMTMS/D_LINCAC (Aktivitaet), /SCMTMS/D_LINCER (Fehler).
2. U20: /SCMTMS/D_LINCER Felder u. a. ACTION_GUID, TRIGGER_ID, ERROR_CATEGORY, APPLLOG_HANDLE, CREATED_BY/ON.
   Beispielzeilen: TRIGGER_ID LINC_PROCESS_TOR_UPDATE, LINC_PROCESS_GOODS_MVMNT.
3. U20: Domaene /SCMTMS/LINC_ACTY_PROC_STATUS: S = Activity is Scheduled, P = Activity is Processed.
4. U20: Aktionsklassen u. a. /SCMTMS/CL_LINC_A_PROC_ERRHNDL "Process Error Handling Action", /SCMTMS/CL_LINC_A_PROC_BTD_UPD,
   /SCMTMS/CL_LINC_A_PROC_GM, /SCMTMS/CL_LINC_A_PROC_TOR_UPD.
5. U20: Domaene /SCMTMS/LI_ERROR_CAT "Error Category for Logistics Integration", Festwerte u. a.: LI_FUB Error in Freight Unit Building;
   LI_SD_TM Update from SD to TM; LI_MM_TM Update from MM to TM; LI_DLV_TM Delivery Update from LE to TM; LI_TM_DLV Delivery Update
   from TM to LE; LI_TM_WHR TM to EWM; LI_WHR_TM EWM to TM; LI_TM_GM Goods Movement from TM; CU_INV_CRE Customer Invoice Creation
   from TM (insgesamt 15 Festwerte).
6. U20: /SCMTMS/CL_LI_E_HNDL_FACTORY=>INIT verknuepft je Fehlerkategorie eine Handler-Klasse (z. B. fub -> /SCMTMS/CL_LI_E_HNDL_FUB,
   sd_tm -> /SCMTMS/CL_LI_E_HNDL_SD_TM) in Tabelle ST_ERR_CAT_HANDL_LINK und ruft danach das BAdI auf:
   ADAPT_ERROR_CAT( CHANGING ct_err_cat_handl_link ). GET_INST( IV_ERROR_CAT ) liefert den Handler.
7. U20: BAdI /SCMTMS/BADI_LI_ERROR_HNDL (Spot /SCMTMS/ES_LI_ERROR_HNDL), Interface /SCMTMS/IF_BADI_LI_ERROR_HNDL, einzige Methode
   ADAPT_ERROR_CAT mit CHANGING CT_ERR_CAT_HANDL_LINK.
8. Hilfe-Auszug (FPS01): BAdI "Adaptation of Error Handling in Logistics Integration" kann bestehende Fehlerbehandlungs-Kategorien
   aendern oder neue einfuehren. Hilfe FPS02: "Modifies error handling behavior".
9. U20: Handler-Interface /SCMTMS/IF_LI_E_HNDL Methoden DESCRIBE_ERROR, GET_ACTIONS, MAP_ACTION_ID, PERFORM_ACTION, RAISE_ERROR_MESSAGE.
10. notiz-t031: Anwendungs-Log Objekt /SCMTMS/TMS, Unterobjekte u. a. INT "ERP Integration", FUB "Frachteinheitenerzeugung"; SLG1.
11. notiz-p077 Fakt 11: Side-by-Side (PI oder Webservices) -> SXMB_MONI zum Pruefen und Neustarten.
12. Hilfe Operation OutboundDeliveryBulkConfirmation_In: unterstuetzt Forward Error Handling; Kategorien PRE.TEE.LRE Lock Error,
    DCE Conversion Error, PRE Processing Error. Liefert ERP "Unsuccessful", loest TM einen Alert der Kategorie
    TMS_OI_DLV_CREATION_PROBLEM aus. Meldungen landen im Business Application Log.

Nicht aufgenommen: UI/App zur Anzeige der LINC-Fehler (nicht belegt); Ablauf der Fehleraktionen im Detail; S4TM6-Inhalte.
