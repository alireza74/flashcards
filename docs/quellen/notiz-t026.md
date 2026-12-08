# Faktennotiz T026 BO Transportanfrage /SCMTMS/TRQ

U20 Mandant 510, 05.12.2026. Alle Abfragen mit columns/Limit.

1. /BOBF/OBM_OBJ: NAME /SCMTMS/TRQ, BO_KEY 80E0ED0A0C021DEE888519BA069E1E19, VERSION 00000, OBJCAT 0.
2. /SCMTMS/IF_TRQ_C: SC_BO_KEY = derselbe Wert (Z. 1305), SC_BO_NAME = '/SCMTMS/TRQ' (Z. 1307); sc_node-ROOT (Z. 1475), sc_node-ITEM (Z. 1416), sc_node-STAGE, sc_node-DOCREFERENCE vorhanden.
3. /BOBF/OBM_NODE (BO_KEY, Version 00000, mit DATABASE_TABLE): ROOT /SCMTMS/D_TRQROT, ITEM /SCMTMS/D_TRQITM, STAGE /SCMTMS/D_TRQSTG,
   PARTY + ITEMPARTY /SCMTMS/D_TRQPTY, DOCREFERENCE + ITEMDOCREFERENCE /SCMTMS/D_TRQDRF, BLOCK + ITEMBLOCK /SCMTMS/D_TRQBLK,
   LCADDRESS/PARTYLCADDRESS/ITEMLCADDRESS/ITEMPARTYLCADDRESS /SCMTMS/D_TRQLCA, INCOTERM /SCMTMS/D_TRQINC, ITEMDANGGOODSINFO /SCMTMS/D_TRQDGI,
   HANDLING_CODE /SCMTMS/D_TRQHC, ITEMSEAL /SCMTMS/D_TRQSL, ITEMMRN /SCMTMS/D_TRQMRN, ITEMCCODE /SCMTMS/D_TRQCC, ITEMCONTENTID /SCMTMS/D_TRQCID,
   REPACTIVITY /SCMTMS/D_TRQACT (21 Knoten mit Tabelle; mehrere Knoten teilen sich eine Tabelle).
4. DD03L/DD04T D_TRQROT: TRQ_ID (DTEL /SCMTMS/TRQ_ID "ID des Speditionsauftrags/-angebots oder Transportbedarfs"), TRQ_TYPE ("Art des ..."),
   TRQ_CAT (Domaene /SCMTMS/TRQ_CATEGORY), LIFECYCLE (Domaene /SCMTMS/TRQ_LIFECYCLE_STATUS), BASE_BTD_TCO ("Art des Originalgeschaeftsvorgangsbelegs",
   Domaene /SCMTMS/BTD_TYPE_CODE), BASE_BTD_ID ("Basis-Geschaeftsvorgangsbeleg"). D_TRQITM: PARENT_KEY, ITEM_PARENT_KEY ("Schluessel uebergeordnete Position"),
   ITEM_CAT (Domaene /SCMTMS/ITEM_CATEGORY), BASE_BTD_TCO, BASE_BTD_ID.
5. DD07T TRQ_CATEGORY: 01 Auftragsbasierter Transportbedarf, 02 Lieferungsbasierter TB, 03 Speditionsauftrag, 04 Speditionsangebot,
   05 Auftragsbasierter TB - transient, 06 Lieferungsbasierter TB - transient, 07 EWM-Lageranforderung, 08 JIT-Abruf.
6. DD07T TRQ_LIFECYCLE_STATUS: 00 Entwurf, 01 Neu, 02 In Planung, 03 Geplant, 04 In Ausfuehrung, 05 Ausgefuehrt, 06 Teilweise fakturiert, 07 Erledigt,
   08 Nicht uebermittelt, 09 Uebermittelt, 10 Storniert, 15 Ermittlung ausstehend.
7. DD07T ITEM_CATEGORY (Auszug): PRD Produkt, PKG Packstueck, APM Packhilfsmittel, TXT Text, SRV Service, TUR Container, FUR Frachteinheitswurzel,
   SHP Sendung, AVR Fahrzeugressource, PVR Passive Fahrzeugressource, EQI Equipment, DRI Fahrer, BOK Buchung, BCR, CT Ladeabteil, SHL Einteilung.
8. Beispiel D_TRQROT: TRQ_ID 00000000001100000514, TRQ_CAT 03, TRQ_TYPE ZF01, LIFECYCLE 10, BASE_BTD leer; DB_KEY 005056AB7BFC1FD0AFCEE8E65DD6BA14.
   D_TRQITM mit PARENT_KEY = dieser DB_KEY: ITEM_ID 0000000010, ITEM_CAT PRD, ITEM_TYPE PRD, ITEM_PARENT_KEY initial, PRODUCT_ID HANDELSWARE, 22 KG.
9. In Mandant 510 lieferte D_TRQROT mit TRQ_CAT IN (01,02) keine Zeile (05.12.2026).
10. EG (eg.txt Z. 949-952): Service Manager fuer TRQ per /bobf/cl_tra_serv_mgr_factory=>get_service_manager( /scmtms/if_trq_c=>sc_bo_key ).

Nicht aufgenommen: Assoziationen (z. B. TOR_INITIAL_ROOT; Quellknoten nicht geprueft), Felder von STAGE/PARTY, Werte von BTD_TYPE_CODE,
Bedeutung von PKG vs. HU-Position aus P027 (nicht in U20 belegt), Abfrage-/Retrieve-Code (siehe T019/T025).
