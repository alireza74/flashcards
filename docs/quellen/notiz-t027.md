# Faktennotiz T027 Stammdaten-BOs, Beispiel Lokation (05.12.2026)

Quelle: U20 Mandant 510, alle Abfragen mit columns/Limit.

1. /BOBF/OBM_OBJ Feld OBJCAT (Domaene /BOBF/OBM_OBJCAT): 0 Business Process Object, 1 Dependent Object, 2 Mass Data Run Object,
   3 Master Data Object, 4 Meta Data Object, 5 Controller Object, 6 Technical Object, 7 Message Object, 8 Test Object,
   9 Configuration Object, D Draft Object, leer nicht klassifiziert.
2. OBJCAT 3, Namen /SCM*, Version 00000 (17 Treffer): /SCMTMS/LOCATION, /SCMTMS/TRANSPORTATIONZONE, /SCMTMS/TRANSPORTATIONLANE,
   /SCMTMS/TRADELANE, /SCMTMS/BUPA, /SCMTMS/MATERIAL, /SCMTMS/RESOURCE, /SCMTMS/DRIVER, /SCMTMS/OPERATINGTIMES,
   /SCMTMS/FREIGHTAGREEMENT, /SCMTMS/TC_RATES, /SCMTMS/TC_SCALE, /SCMTMS/TACT_RATES, /SCMTMS/TCCS, /SCMTMS/TCC_QUICK_QUOTE,
   /SCMTMS/FO_SCHEDULE, /SCMTMS/WAYBILLNO.
3. /SCMTMS/LOCATION: BO_KEY 80000C07AC501DEB80C25620900C042C, OBJCAT 3. /SCMTMS/VSR_SEL_LOCATION_PROF hat OBJCAT 4.
4. Konstanteninterface /SCMTMS/IF_LOCATION_C (Paket /SCMTMS/FO_LOCATION_BO): SC_BO_KEY = obiger Schluessel,
   SC_BO_NAME '/SCMTMS/LOCATION'. Queries am ROOT: QUERY_BY_ADDRESS, QUERY_BY_BUSINESS_PARTNE, QUERY_BY_IDENTIFIER,
   QUERY_BY_PHYSICAL_ADDRESS. Attribute QUERY_BY_IDENTIFIER u. a. LOCATION_ID; QUERY_BY_BUSINESS_PARTNE: BUSINESS_PARTNER_ID,
   PARTNER_GUID, LIFECYCLE_STATUS. Aktionen u. a. CREATE_/DELETE_ALTERNATIVE_IDENTIFICAT am Knoten ALTERNATIVE_IDENTIFICATI.
5. /BOBF/OBM_NODE (Version 00000), Knoten mit DATABASE_TABLE: ROOT /SCMTMS/VE_LOCRT, DESCRIPTION /SCMTMS/VE_LOCTX,
   ALTERNATIVE_IDENTIFICATI /SCMTMS/VE_LOCAI, TIME_INFORMATION /SCMTMS/VE_LOCTI, MTR_TIME_INFORMATION /SCMTMS/VE_LOCMT,
   VALID_EQUIPMENT /SCMTMS/VE_LOCVE, SELECTED_ADDRESS_DETAILS /SCMTMS/VE_LOCAD. Daneben Knoten ohne Tabelle, u. a.
   BUSINESS_PARTNER_BO, OPERATINGTIMES_BO, HANDLING_RESOURCE_BO, /BOFU/ADDRESS, sowie *_PROPERTY- und *_MESSAGE-Knoten.
6. /SCMTMS/VE_LOCRT ist ein CDS-View (DDLS, define view entity) mit Zugriffskontrolle (DCLS gleichen Namens),
   Paket /SCMTMS/CDS_FO_LOCATION, Label "BOPF: Location Root", authorizationCheck #MANDATORY, dataClass #MASTER.
7. /SCMTMS/VE_LOCRT selektiert aus I_LocationBasic; Feldabbildung u. a.: Location -> location_id, LocationAdditionalUUID ->
   location_uuid, LocationType -> location_type_code, LocationIsMarkedForDeletion 'X' -> lifecycle_status '04', sonst '02';
   BusinessPartnerUUID -> partner_guid; BusinessPartner -> business_partner_id; Latitude/Longitude mit Einheit 'DEG';
   AddressID -> adrnummer; Zeitzone -> time_zone_code; Lager aus I_LocationMap (wm_logsys, wm_wh_number).
8. /SCMTMS/VE_LOCRT Filter: LocationType <> '1005' (Kommentar: Transportzonen), <> '1031' (geographische Gebiete),
   <> '1050' (Subcontractors).
9. I_LocationBasic: define view ... as select from /sapapo/loc.
10. /SAPAPO/LOC Mandant 510: z. B. LOCNO ZIP_ZONE_1 ... ZIP_ZONE_4, "DE MITTE" mit LOCTYPE 1005; LOCID ist ein 22-stelliger Schluessel.
11. ROOT-Tabellen weiterer Stammdaten-BOs: /SCMTMS/MATERIAL -> /SCMTMS/VE_PRDRT, /SCMTMS/RESOURCE -> /SCMTMS/VE_RESRT,
    /SCMTMS/FREIGHTAGREEMENT -> /SCMTMS/D_FAGROT; /SCMTMS/TRANSPORTATIONZONE und /SCMTMS/TRANSPORTATIONLANE: ROOT ohne DATABASE_TABLE.

Nicht aufgenommen: ob das Lokations-BO schreibend nutzbar ist (nicht geprueft); Ablage der Transportzonen-Daten; /SCMTMS/BUPA-Knoten
(ROOT-Abfrage lieferte keine Zeile); Texte der Lokationstypen ausser den Kommentaren im View; EG nicht herangezogen.
