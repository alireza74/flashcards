# Notiz T050 Pre- und Post-Action-Erweiterung

EG = Enhancement Guide TM 9.x 3.3.8 (eg.txt Z. 2159-2210). U20 = Mandant 510, 10.12.2026.

1. EG: Pre- oder Post-Action-Enhancement erweitert die Funktion einer bestimmten Action des Basisobjekts; nur fuer erweiterbare Standard-Actions.
2. EG: Pre-Action-Enhancement wird vom BOPF-Framework automatisch ausgefuehrt, bevor die Action des Basisobjekts ausgefuehrt wird; Post-Action-Enhancement automatisch danach.
3. EG: Ist an der Basis-Action eine Import-Parameterstruktur gepflegt, wird dieser Parameter auch an Pre-/Post-Enhancement uebergeben und ist in deren Logik nutzbar.
4. EG: Wizards fuer beide; Beschreibung am Beispiel Pre, Post analog.
5. EG Schritt 1: Enhancement Object oeffnen, zur Standard-Action navigieren, Kontextmenue "Create Pre-Action Enhancement". Beispiel: Action ASSIGN_TSP an der Freight-Order-Root (ZENH_TOR).
6. EG Schritt 2: Name und Beschreibung, Beispiel ZENH_PRE_ASSIGN_TSP "Demo Pre-Action Enhancement".
7. EG Schritt 3: Implementierungsklasse, Beispiel ZCL_ENH_A_PRE_ASSIGN_TSP; muss /BOBF/IF_FRW_ACTION implementieren (wie eine Action).
8. EG Schritt 4 "Complete", Schritt 5 Logik in der Klasse programmieren.
9. U20 DD07T /BOBF/ACT_CAT: C Action Pre-Enhancement, D Action Post-Enhancement. In /BOBF/ACT_LIST verweist BASE_ACTION_KEY auf die Basis-Action (bei normalen Actions initial).
10. U20 /BOBF/ACT_LIST, ASSIGN_TSP (/SCMTMS/TOR): EXTENDIBLE X, Parameter /SCMTMS/S_TOR_ROOT_A_ASGN_TSP.
11. U20 /BOBF/ACT_LIST ACT_CAT C/D + Basis-Action per ACT_KEY: Enhancement Object /ICR/TOR (SAP, zu /SCMTMS/TOR, Knoten TOR ROOT): /ICR/PRE_MAWB_NR_DRAW (C) und /ICR/POST_MAWB_NR_DRAW (D) an MAWB_NR_DRAW (EXTENDIBLE X, Parameter /SCMTMS/T_TOR_WBN_LINK), beide Klasse /ICR/CL_TOR_A_ROOT_MAWB; /ICR/POST_MAWB_NR_CHECK (D) an MAWB_NR_CHECK (X); /ICR/POST_UPDATE_ITEM_TR (D) an UPDATE_ITEM_TR (X); /ICR/POST_PROCESS_DLV_UPD (D) an PROCESS_DELIVERY_UPDATE (EXTENDIBLE leer). TOR_LMD: PRE_SEND_LOADING_APPOINTMENT (C) an SEND_LOADING_APPOINTMENT (EXTENDIBLE leer), Knoten TOR STOP.
12. U20: Keine Pre-/Post-Enhancements in Kunden-Enhancement-Objects zu TM-BOs gefunden; einziges Z-Beispiel ZBE_TEST_SO (kein TM): ZBE_TEST_PRE_CONFIRM (C) und ZBE_TEST_POST_CONFIRM (D) an derselben Basis-Action.
13. U20 SEOMETAREL: /ICR/CL_TOR_A_ROOT_MAWB erbt von /BOBF/CL_LIB_A_SUPERCLASS (implementiert /BOBF/IF_FRW_ACTION).

Nicht aufgenommen: SAP-Erweiterungen an Actions mit leerem EXTENDIBLE (PROCESS_DELIVERY_UPDATE, SEND_LOADING_APPOINTMENT) - widerspricht scheinbar EG "nur erweiterbare", Ursache nicht geklaert; Bedeutung von MAWB (nicht geprueft); EG-Schritt 5 nennt "consistency validation's implementing class" (offensichtlicher Kopierfehler im EG, nicht uebernommen); Reihenfolge mehrerer Pre-Enhancements (nicht im EG).
