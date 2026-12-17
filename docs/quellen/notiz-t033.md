# Faktennotiz T033 CDS-Views auf TM-Daten

Quellen: U20 Mandant 510, 10.12.2026 (SAPSearch DDLS/DCLS, Quelltext per SAPRead, API_STATE, Datenvorschau).

1. Suche I_TRANSPORTATIONORDER*: u. a. I_TransportationOrder ("Transportation Orders"), _2, Item/_2, Stop/_2, Stage/_2, Event, BP, Block, Smmry
   (Paket VDM_TM_BO_TOR_CMN); Type, TypeText, Category, CategoryT, ExecSts (VDM_TM_BASIC); Analytics (VDM_TM_ANA_TOR); *Enrcd (VDM_TM_ANALYTICS_TOR).
2. I_TransportationOrderType: root view entity, select from /scmtms/c_torty; composition [0..*] I_TransportationOrderTypeText as _Text;
   association zu I_TransportationOrderCategory; Felder type -> TransportationOrderType (key), cat -> TransportationOrderCategory,
   def_type -> TranspOrdIsDefaultDocumentType, bw_relevance, tu_cat -> TransportationUnitCategory.
   Annotationen: authorizationCheck #NOT_REQUIRED; usageType.dataClass #CUSTOMIZING, serviceQuality #A, sizeCategory #S; dataCategory #VALUE_HELP;
   Analytics dataCategory #DIMENSION; VDM viewType #BASIC, lifecycle.contract.type #PUBLIC_LOCAL_API; @Search.searchable true.
3. I_TransportationOrder: root view entity, select from /scmtms/d_torrot; VDM viewType #BASIC (kein contract.type in grep);
   usageType dataClass #TRANSACTIONAL, serviceQuality #B, sizeCategory #XL; authorizationCheck #MANDATORY; key db_key -> TransportationOrderUUID;
   tor_id -> TransportationOrder; tor_cat -> TransportationOrderCategory; tor_type -> TransportationOrderType; semanticKey TransportationOrder.
   Assoziationen u. a. _TransportationOrderItem, _TransportationOrderStop, _TransportationOrderStage, _TranspChargeItem, _Carrier/_Shipper/_Consignee (I_BusinessPartner);
   _SourceStop = Stop mit TranspOrdStopSequencePosition 'F', _DestinationStop = 'L'.
4. API_STATE: I_TransportationOrder C0/C1/C2 NOT_RELEASED. I_TransportationOrder_2 C0 RELEASED, C1 RELEASED (useInKeyUserApps true, useInSAPCloudPlatform true), C2 NOT_RELEASED.
5. I_TransportationOrder_2: root view entity, select from R_TransportationOrder; contract.type #PUBLIC_LOCAL_API; viewType #BASIC; authorizationCheck #MANDATORY;
   serviceQuality #C, sizeCategory #XL, dataClass #TRANSACTIONAL; composition zu I_TransportationOrderItem_2, Stop_2, Event, I_TranspOrdDocRef_2; Stage_2 als association
   (Kommentar im Quelltext: Stage hat schon TO_PARENT zur Stop-View).
6. R_TransportationOrder: root view entity, select from /scmtms/d_torrot; contract.type #SAP_INTERNAL_API; viewType #BASIC.
7. DCL I_TRANSPORTATIONORDER (Mapping-Rolle): grant select on I_TransportationOrder where pfcg_auth(T_ADMIN, actvt 'H1') OR
   (pfcg_auth T_TOR_PUR mit TM_OC, TM_OT, TM_XPORG, TM_XPGRP, TM_RP, TM_MOT, actvt '03' AND pfcg_auth T_TOR_EXE mit TM_OC, TM_OT, TM_XEORG, TM_XEGRP, TM_RP, TM_MOT, actvt '03');
   Org-Felder und Verantwortlicher mit BYPASS WHEN IS initial or NULL.
8. Datenvorschau I_TransportationOrder_2, TransportationOrder 00000000006100002746: Category TO, Type ZFOM (gleich wie /SCMTMS/D_TORROT in T025).

Nicht aufgenommen: ABAP-SELECT-Beispiel (nicht syntaxgeprueft); Bedeutung der Kontrakte C0/C2 im Detail und serviceQuality-Werte (nicht in Doku nachgelesen); Consumption-/C_-Views.
