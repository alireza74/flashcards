# Faktennotiz T096 EWM-Integration technisch (11.12.2026)

Quellen: SAP-Hilfe S/4HANA 2025 FPS02: H1 "Internal TM Component Integration" (loio 04474a8485384e3fbfcb346d943b3217);
H2 "Prerequisites for Integration Based on EWM TUs" (loio c2bc96fa4ad540678f43f462e3d62055); H3 "Business Add-Ins for Logistics
Integration" (loio b16f22a0069543938e42e090628483fb); H4 "Advanced Shipping and Receiving" (Cache hilfe-65c4.txt);
Vorwissen notiz-p052, notiz-p053; U20 Mandant 510 (11.12.2026).

1. H1: ASR nutzt den Warehouse Request und seine Handling Units in EWM und die Freight Units in TM, damit TM Vorgaengerbelege
   aktualisieren und Aktionen wie Warenbewegung oder deren Storno ausloesen kann.
2. H4: Auslieferprozess in ASR entweder transport-driven oder warehouse-driven.
3. H2: Voraussetzung TM-EWM-Integration (TU-basiert): Lieferungen. FO-Typ: Document Creation Relevance = "Transportation Activity
   Creation in EWM"; EWM-Integrationsprofil zugeordnet; Output-Profil mit Aktionen fuer Loading/Appointment-Nachrichten, z. B.
   /SCMTMS/TOR; Stage Sequence Type "Defined and Linear" oder "Star-Shaped Based on FU Stages". Pfad TM > Freight Order Management >
   Freight Order > Define Freight Order Types.
4. H2: Vordefinierte Event Codes fuer Stornos: CANCEL_EXEC_DOC (Reason CANCELLED_BY_CARRIER), CANCEL_STATUS_RESET
   (TM_PLAN_NOT_READY), CANCEL_UNASSIGN_FUS (STOP_CANCELLED = Loading Appointment Canceled). Eigene Codes moeglich, je Event-Typ
   mindestens ein Default-Code. Pfad Basic Functions > General Settings > Define Event Reason Codes.
5. H2: Nur mit externen Logistiksystemen: Feld "Dir. EWM Int. Active" = Direct EWM Integration in den DTR-Typen
   (External TM System Integration > Delivery-Based Transportation Requirement > Define ... Types).
6. H3: /SCMTMS/BADI_LI_TM_EWM "Extend TM-EWM Interface": beeinflusst Datenaustausch TM -> EWM (Warehouse-Split-Daten,
   Warehouse-Request-Image, Vergleichslogik). U20: unter diesem Namen NICHT gefunden (Suche /SCMTMS/*BADI_LI*, *TM_EWM*).
7. H3: /SCMTMS/BADI_LI_UH_MAP gilt fuer LE und EWM (Update der Transportanforderung).
8. U20: Paket /SCMTMS/LI_EWM_INT "TM-Logistikintegration - EWM": Klassen /SCMTMS/CL_TM_EWM_INTEGRATION, /SCMTMS/CL_EWM_TM_INTEGRATION
   "EWM - TM Processing Class", /SCMTMS/CL_EWM_TM_PROC_MODE "Determine EWM Processing Mode", /SCMTMS/CL_TM_EWM_WHR_COMPARE
   "Concrete Implementation for TM-WHR Comparison", /SCMTMS/CL_WHR_IMAGE_BUILDER "Concrete Image Builder for WHR",
   /SCMTMS/CL_EWM_TM_FUB "EWM - TM class for updates via FUB".
9. U20: Tabelle /SCMTMS/C_LI_EWM "TM: Determination of Integration Relevance EWM", Felder DOCTYPE, VSBED, LGNUM, LOGINT_PROFILE
   (in 510 leer). Tabelle /SCMTMS/C_TDREWM "Determination of Transport-Driven EWM Relevance", Felder WH_NUM, DOCTYPE (leer).
   /SCMTMS/C_EWMATT "Assign EWM Text Types to TM text types".
10. U20: Report /SCMTMS/ASR_SYNC_TM_FROM_EWM "TM-Belege aus EWM in EWV-Szenario synchronisieren".
11. U20: Domaene /SCMTMS/LI_EWM_DOC_LEVEL: 01 EWM Delivery Header, 02 EWM Delivery Item.
12. U20 (T095): Fehlerkategorien LI_TM_WHR (TM -> EWM), LI_WHR_TM (EWM -> TM), LI_EWM_RFW (RFW Delivery Update LE -> EWM).

Nicht aufgenommen: Bedeutung der Felder von /SCMTMS/C_LI_EWM im Customizing-Pfad (Pfad nicht belegt); Methoden der EWM-Klassen;
BADI_LI_TM_EWM (in U20 nicht gefunden); "EWV-Szenario" (Begriff nicht geklaert).
