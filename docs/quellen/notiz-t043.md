# Notiz T043 Enhancement Workbench im Ueberblick

EG = Enhancement Guide TM 9.x 3.3.1 (eg.txt Z. 1611-1737). U20 = Mandant 510, 10.12.2026.

1. EG: Seit TM 8.0 gibt es die BOPF Enhancement Workbench zum Erweitern der Standard-TM-BOs: anlegen, ändern, löschen von Erweiterungen; Erweiterungen sind wieder erweiterbar (nested enhancements).
2. EG unterstützt: Subknoten; Actions und Action-Erweiterungen; Determinations; Consistency- und Action-Validations; Queries; kunden-/partnereigene BOs (neu ab NW 7.31).
3. EG: Nur BOs und Entitäten (Knoten, Actions ...), die SAP-Entwicklung als erweiterbar deklariert hat, lassen sich erweitern. Eigene BOs, die nicht als erweiterbar deklariert sind, können andere (Partner, SAP) nicht erweitern; bei Bedarf als erweiterbar deklarieren.
4. EG: Start mit Transaktion /BOBF/CUST_UI. Einstiegsbild zeigt die erweiterbaren TM-BOs. Erster Schritt: Enhancement Object anlegen; das Original-BO ist das Super Business Object (Basisobjekt).
5. EG: Enhancement Object ist weder Ersatz noch Kopie, sondern Container für alle Erweiterungen; zur Laufzeit läuft weiter das Standard-BO plus Erweiterungen.
6. EG Bild Enhancement Object (TOR): Node Browser = Knotenhierarchie des Super-BO plus angelegte Subknoten; nicht ausgegraut = erweiterbar; ausgegraut = nicht erweiterbar, v. a. Standard-Dependent-Objects Address, Attachment Folder, Text Collection; TM-eigene Dependent Objects erweiterbar, wenn freigeschaltet.
7. EG: Entity Browser = Actions (Standard + angelegte); bei markiertem Enhancement Object alle, bei Knoten nur die des Knotens. Details-Bereich: Super-BO und Konstanten-Interface des Enhancement Object (enthält die generierten Konstanten der Erweiterungen).
8. EG: Rechtsklick auf Knoten bzw. Action zeigt mögliche Erweiterungen.
9. EG Knotendetails: Persistent Structure (Knotenattribute), Transient Structure (nur zur Laufzeit), Combined Structure und Combined Table Type (Datenstruktur plus feste BOPF-Struktur mit KEY, PARENT_KEY, ROOT_KEY), Database Table, Extension Includes persistent und transient (Erweiterungsfelder per Append Structure; transiente in den transienten Include).
10. U20 TSTC: /BOBF/CUST_UI vorhanden (PGMNA leer), /BOBF/CONF_UI Programm /BOBF/CONF_UI.
11. U20 /BOBF/OBM_BO Enhancement Objects mit ZENH: ZENH_TOR (Super /SCMTMS/TOR), ZENH_TRQ, ZENH_TRQ_ONB, ZENH_HRO_TRQ (Super /SCMTMS/TRQ), ZENH_TEXT (Super /SCMTMS/TXC); alle EXTENSION = X, CUSTOMER_BO = X.
12. U20 /BOBF/OBM_OBJ: TOR EXTENDIBLE = X, Konstanten-Interface /SCMTMS/IF_TOR_C. ZENH_TOR: EXTENSION = X, EXTENDIBLE leer, Konstanten-Interface ZIF_ENH_TOR_C.
13. U20 /BOBF/OBM_NODE TOR: ROOT, ITEM_TR, STOP, PARTY EXTENDIBLE = X, NODE_TYPE N; ATTACHMENTFOLDER und TEXTCOLLECTION EXTENDIBLE leer, NODE_TYPE D, REF_BO_KEY gesetzt (TEXTCOLLECTION -> BO-Key von /SCMTMS/TXC).
14. U20 TOR ROOT: DATA_DATA_TYPE /SCMTMS/S_TOR_ROOT, DATA_TYPE /SCMTMS/S_TOR_ROOT_K, DATA_TABLE_TYPE /SCMTMS/T_TOR_ROOT_K, DATABASE_TABLE /SCMTMS/D_TORROT, EXT_INCL_NAME /SCMTMS/INCL_EEW_TOR_ROOT; DATA_DATA_TYPE_T und EXT_INCL_NAME_T leer.
15. U20 /SCMTMS/S_TOR_ROOT_K: zuerst Include /BOBF/S_FRW_KEY_INCL mit KEY, PARENT_KEY, ROOT_KEY, dann Include /SCMTMS/S_TOR_ROOT.
16. U20 /SCMTMS/INCL_EEW_TOR_ROOT ist in /SCMTMS/S_TOR_ROOT und /SCMTMS/D_TORROT eingebunden; hat viele Appends, u. a. ZTRAIN_TOR_ROOT_APPEND, YTM_S_TOR_ROOT_EXT, ZFLT_ROOT_DEMO_FIELD.

Nicht aufgenommen: Bedeutung NODE_TYPE-Werte N/D außer Beobachtung (Domänenwerte nicht gelesen); warum TOR ROOT keinen transienten Include hat (nicht geprüft); Inhalt der Appends; BOBF Modeling Tool (EG 3.1.3, eigene Lektion).
