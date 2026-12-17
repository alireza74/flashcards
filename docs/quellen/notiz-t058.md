# Notiz T058 Data Access Definitions

EG = Enhancement Guide TM 9.x 4.3.2 (eg.txt Z. 5125-5440). U20 = Mandant 510, 10.12.2026.

1. EG 4.3.2: Drei Wege, eine DAD anzulegen.
2. EG 4.3.2 Weg 1 (BO-Daten): Zugriff auf ein einzelnes Attribut eines Knotens. SPRO: ... > Basic Functions > Conditions > Data Access Definition, Neue Eintraege. Beispiel ZENH_TOR_CAT: Data Element fuer F4 /SCMTMS/TOR_CATEGORY, BO /SCMTMS/TOR, Knoten ROOT, Feld TOR_CAT, Filter 1 CREATED_BY = POLCH.
3. EG 4.3.2: Bis zu zwei weitere Attribute desselben Knotens als Filter moeglich. Keine weitere Implementierung noetig, sofort nutzbar.
4. EG 4.3.2: Das Datenelement liefert eine passende F4-Hilfe fuer die weitere Nutzung der DAD.
5. EG 4.3.2 Weg 2 (Data Crawler Profile): Data Crawler = Werkzeug, das einen (BO-uebergreifenden) Navigationspfad von einem Quell- zu einem Zielknoten definiert und Daten der Knoten liest. Keine Implementierung noetig. IMG: ... > Conditions > Define Data Crawler Profile (aeltere Releases SM34 View-Cluster /SCMTMS/VC_DCPRF).
6. EG 4.3.2 Profilkopf: Profile ID, BO Name, Node Name (Startknoten), Fill Data (Daten des Startknotens lesen). Path Steps: Step ID, Prev. Step ID, BO, Source Node, Association (z. B. ITEM_MAIN), Target Node (ITEM), Fill Data (gesetzt: Daten der Zielknoten lesen; sonst nur Quell-/Zielschluessel fuer weitere Schritte).
7. EG 4.3.2: Im eigenen Code: Instanz von /SCMTMS/CL_DATA_CRAWLER, Methode GET_DATA (IT_PROFILE_ID, IT_KEY -> ET_DATA, EO_MESSAGE).
8. EG 4.3.2: DAD auf Data Crawler: Felder Profile ID, Step ID, Field Name (z. B. PRODUCT_ID ueber Profil fuer TRQ-Positionen).
9. EG 4.3.2 Weg 3 (Determination Class): Klasse, die /SCMTMS/IF_COND_DETERM_CLASS implementiert; einzige Methode EXTRACT_DATA_MASS. Beispiel /SCMTMS/CL_COND_CAPA_CHECK: liest Kapazitaetsauslastung von Frachtauftraegen, Ergebnis "S" (ausreichend) oder "O" (ueberladen). Sinnvoll, wenn Daten gelesen und analysiert werden und ein aggregiertes Ergebnis statt der Daten selbst zurueckkommen soll.
10. EG 4.3.2: DAD auf Determination Class: Felder Determination Class, Class Attribute, Data Element (optional).
11. U20 /SCMTMS/C_DAD "Data Access Definition": Felder BO_NAME, BO_NODE_NAME, BO_FIELD_NAME, KEY_FIELD_NAME/VALUE, KEY_FIELD_NAME2/VALUE2, NODE_KEY, DC_PROF, DC_STEP, DC_FIELDNAME, CLASS_NAME, CLASS_ATTR, DATAELEMENT.
12. U20 Weg 1: /SCMTMS/TRQ_ITEM_PRD: BO /SCMTMS/TRQ, Knoten ITEM, Feld PRODUCT_ID, Filter ITEM_CAT = PRD, Datenelement /SCMTMS/PRODUCT_ID. /SCMTMS/TRQ_TYPE: /SCMTMS/TRQ ROOT TRQ_TYPE.
13. U20 Weg 2: /SCMTMS/TOR_SRC_LOC: DC_PROF /SCMTMS/TOR_SRC_LOC, DC_STEP 010, DC_FIELDNAME LOG_LOCID, Datenelement /SCMTMS/SOURCE_LOCATION; weitere /SCMTMS/FU_LGL_CNTRL (Profil /SCMTMS/TOR_MAINITEM), /SCMTMS/TOR_VEH_CHG (Profil /SCMTMS/TOR_VEHITEM).
14. U20 Profiltabelle /SCMTMS/D_DCPRF "TM Data Crawler Profile table" (Paket /SCMTMS/CMN_PRG): PROFILE_ID, BO_KEY, START_NODE_KEY, FILL_DATA, FILTER; /SCMTMS/TOR_SRC_LOC mit FILL_DATA X. View-Cluster /SCMTMS/VC_DCPRF in TADIR nicht gefunden.
15. U20 Weg 3: /SCMTMS/FU_TRQ_LOC -> Klasse /SCMTMS/CL_FU_DET_TRQ_MULTLOC; /SCMTMS/NLQ_SRC_CTRY u. a. -> /SCMTMS/CL_COND_NLQ_UOM_DET. /SCMTMS/CL_COND_CAPA_CHECK existiert ("Result of Capacity Check", Paket /SCMTMS/TOR); /SCMTMS/CL_DATA_CRAWLER "TM Data Crawler" (Paket /SCMTMS/CMN_PRG).
16. U20 Interface /SCMTMS/IF_COND_DETERM_CLASS: CLASS-METHODS EXTRACT_DATA_MASS, IMPORTING IT_BOINST_KEY, IT_DOBO_LINK, IO_CONTEXT, IT_COND_ROOT (optional); EXPORTING EO_MESSAGE, ET_BOKEY_DOKEY_DATA.

Nicht aufgenommen: Tabelle der Path Steps; Beispielcode des Guides im Detail; Inhalt von CL_COND_CAPA_CHECK nicht in U20 gelesen (S/O-Werte nur EG); NODE_KEY-Bedeutung.
