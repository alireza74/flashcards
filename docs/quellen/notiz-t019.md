# Faktennotiz T019 Retrieve Property (04.12.2026)

Quellen: EG 3.2.10 (eg.txt Z. 1364-1390); U20 Mandant 510.

1. EG 3.2.10: Beispiel liest mit Service-Manager-Methode RETRIEVE_PROPERTY die Eigenschaften (Properties) von
   Knotenattributen zur Laufzeit, Beispiel TRQ (`lo_srv_trq`). Konzept Node Element Properties: EG 3.4.1.
2. EG-Aufruf: iv_node_key = /scmtms/if_trq_c=>sc_node-root, it_key = lt_trq_root_key,
   iv_node_attribute_property = abap_true, it_node_attribute = lt_node_attribute; IMPORTING eo_property, eo_message.
3. U20 /BOBF/IF_TRA_SERVICE_MANAGER, retrieve_property, IMPORTING: iv_node_key (/BOBF/OBM_NODE_KEY),
   it_key (/BOBF/T_FRW_KEY), iv_key_is_default (Default false), iv_node_property, iv_node_attribute_property,
   it_node_attribute (/BOBF/T_FRW_NAME, optional), iv_assoc_property, it_assoc (/BOBF/T_FRW_KEY2), iv_assoc_attribute_property,
   iv_action_property, it_action (/BOBF/T_FRW_KEY2), iv_action_attribute_property, iv_query_property, it_query,
   iv_query_attribute_property. Alle iv_*_property Default abap_true.
   EXPORTING: eo_property (REF TO /BOBF/IF_FRW_PROPERTY), eo_message. RAISING /BOBF/CX_FRW_CONTRCT_VIOLATION.
4. U20 /BOBF/T_FRW_KEY2: Zeilentyp /BOBF/CONF_KEY (also Liste von Schluesseln, z. B. Action-Keys).
5. U20 /BOBF/IF_FRW_PROPERTY: Methoden ADD (it_property) und GET_PROPERTY (EXPORTING et_property
   /BOBF/T_FRW_PROPERTY_K, et_property_sorted /BOBF/T_FRW_PROPERTY_K_SORTED).
6. U20 /BOBF/T_FRW_PROPERTY_K Zeilentyp /BOBF/S_FRW_PROPERTY_K: Include /BOBF/S_FRW_KEY_INCL (KEY), PARENT_KEY,
   ROOT_KEY, Include /BOBF/S_FRW_PROPERTY_D mit CONTENT_CAT, CONTENT_KEY, ATTRIBUTE_NAME, PROPERTY_NAME,
   VALUE (BOOLE_D), FINAL (BOOLE_D), SOURCE (/BOBF/OBM_PROPERTY_SOURCE).
7. U20 /BOBF/IF_CONF_C CONTENT_CAT: SC_CONTENT_NOD 'N', SC_CONTENT_ACT 'A', SC_CONTENT_ASS 'C', SC_CONTENT_QRY 'Q'
   (weitere vorhanden).
8. U20 /BOBF/IF_CONF_C PROPERTY_NAME: SC_PROPERTY_NAME_ENABLED 'E', _READONLY 'R', _MANDATORY 'M',
   _CREATE_ENABLE 'C', _UPDATE_ENABLE 'U', _DELETE_ENABLE 'D'.
9. U20 /BOBF/IF_CONF_C PROPERTY_SOURCE: STATIC 'STA', DYNAMIC 'DYN', SAM 'SAM', AUTHORITY 'AUT', LOCK 'LOC', SUBTREE 'SUB'.
10. U20 /SCMTMS/IF_TRQ_C: SC_BO_NAME '/SCMTMS/TRQ'; Knoten ROOT vorhanden.

Nicht belegt/nicht aufgenommen: Bedeutung der Quellen im Detail (SAM = Status- und Aktionsmanagement nicht in
U20-Text nachgesehen), Auswertungsreihenfolge, wie Properties entstehen (EG 3.4.1 -> T024).
