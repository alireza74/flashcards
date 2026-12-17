# Faktennotiz T097 Charge Management erweitern (11.12.2026)

Quellen: Enhancement Guide TM 9.x Kap. 9.2 (eg.txt Z. 15018-15089); SAP-Hilfe S/4HANA 2025 FPS02 "Business Add-Ins for Logistics
Integration" (loio b16f22a0069543938e42e090628483fb); U20 Mandant 510 (11.12.2026). Vorwissen: P062/P063 (Scale Base, Calculation Base,
Include, BAdI GET_CALC_BASE_VALUES, Helper-Interface, C_RES_BS-Inhalt, Spot /SCMTMS/FE_TCC_CORE) - dort schon als Karten.

1. EG 9.2: Drei Erweiterungen: neue Scale Base (9.2.1), neue Calculation Base (9.2.2), neue Resolution Base (9.2.3); alle als
   "Short summary", Entwurfsstand.
2. EG 9.2.1: Scale UI: Web-Dynpro-Komponentenkonfiguration /SCMTMS/WDCC_TCM_SCALE_ITM (Paket /SCMTMS/UI), neue Spalte per
   Web-Dynpro-Enhancement; Spaltensichtbarkeit steuert View-Exit-Klasse /SCMTMS/CL_UI_VIEWEXIT_TCM, Methode SCALE_ITEM_PROP;
   "No changes should be necessary".
3. EG 9.2.2: Feld im Include /SCMTMS/INCL_EEW_TCC_CB mit demselben Komponentennamen wie im Beleg wird automatisch in die interne
   Kommunikationsstruktur kopiert und steht der Engine zur Verfuegung.
4. EG 9.2.2: Helper-Klassen-Ansatz erlaubt, bestehende Helper-Klassen zu erweitern; Interface /SCMTMS/IF_TCC_CALC_BASE dem
   BAdI-Interface sehr aehnlich; Beispiele /SCMTMS/CL_TCC_CB_*.
5. EG 9.2.2: BAdI oder Helper-Klasse werden aufgerufen, nachdem der Wert aus der Kommunikationsstruktur gelesen wurde, wenn
   zusaetzlich ein Field Assignment gepflegt ist.
6. EG 9.2.3: Neue Resolution Base: Tabelle /SCMTMS/C_RES_BS (frueher Customizing, jetzt Steuertabelle); nur der Name muss gepflegt
   werden, die anderen Felder werden derzeit nicht genutzt.
7. EG 9.2.3: Logik im BAdI /SCMTMS/TCC_BO_DATA_ACCESS des Data Access Object; wird aufgerufen, wenn keine Standardimplementierung
   fuer die Resolution Base gefunden wird; Methode GET_RES_BASE_KEYS implementieren.
8. U20: Interface /SCMTMS/IF_TCC_BO_DATA_ACCESS hat 3 Methoden: GET_RES_BASE_KEYS (IT_REQUESTS, IT_SOURCE_KEYS, IO_BUS_DATA_ACCESS;
   exporting ET_TARGET_LINKS), GET_CALC_BASE_VALUES (IT_REQUESTS, IT_CALC_BASE_KEYS, IO_ANALYSIS_LOG; exporting ET_CALC_BASE_VALUES),
   GET_CALC_BASE_COMM (IS_REQUEST, IS_RES_BASE_KEY, ...).
9. Hilfe: BAdI "Overrule Charge Recalculation Logic at Save" /SCMTMS/TRQ_CALC_CHARGE_SAVE: steuert die Neuberechnung von
   Transport- und internen Kosten beim Sichern von Speditionsauftraegen, Speditionsangeboten sowie OTR und DTR.
   U20: vorhanden, Paket /SCMTMS/TRQ, Text "BAdI: Logik zur Kostenneuberechnung beim Sichern uebersteuern".

Nicht aufgenommen: Zweck von GET_CALC_BASE_COMM (nicht dokumentiert gelesen); BADI_LI_TM_SD_BIL (Rechnungsart fuer
Proforma-/Kundenrechnung, kein Charge Management).
