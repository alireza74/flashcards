# Notiz T048 Eigene Action

EG = Enhancement Guide TM 9.x 3.3.6 (eg.txt Z. 2054-2115). U20 = Mandant 510, 10.12.2026.

1. EG: Action = explizites Ausloesen von Geschaeftslogik von aussen. Actions koennen an erweiterbaren Standardknoten und an neuen Unterknoten angelegt werden. Ein Wizard fuehrt durch die Schritte.
2. EG Schritt 1: Enhancement Object oeffnen, Knoten waehlen, Kontextmenue "Create Action". Beispiel TOR-Root in ZENH_TOR.
3. EG Schritt 2: Name und Beschreibung, Beispiel ZENH_ROOT_DEMO_ACTION "Demo Enh. Action on TOR Root".
4. EG Schritt 3: (1) Implementierungsklasse, Beispiel ZCL_ENH_A_ROOT_DEMO_ACTION; muss /BOBF/IF_FRW_ACTION implementieren. (2) Action Cardinality = auf wie viele Knoteninstanzen die Action je Aufruf wirkt: Multiple Node Instances (eine oder mehrere), Single Node Instance (genau eine je Aufruf), Static Action (keine Knoteninstanzen). (3) Parameter Structure: fuer zusaetzlichen Importparameter; Doppelklick fuehrt nach SE11; DDIC-Struktur, auch tief.
5. EG Schritt 4: Flag "Action can be enhanced", wenn an der neuen Action Erweiterungen moeglich sein sollen (Pre-/Post-Action-Enhancements, Action Validations).
6. EG Schritt 5: "Complete". Schritt 6: Geschaeftslogik in der Implementierungsklasse programmieren (Doppelklick in den Action-Details).
7. U20 DD07T: Domaene /BOBF/CONF_ACT_CARDINALITY (Feld ACT_CARDINALITY in /BOBF/ACT_LIST): 0 Static Action (No Node Instances), 1 Single Node Instance, 2 Multiple Node Instances.
8. U20 DD07T: Domaene /BOBF/ACT_CAT (Feld ACT_CAT): 0 Object-Specific Action, 1 Read, 2 Unlock, 3 Lock, 4 Change, 5 Create, 6 Delete, 7 Check, 8 Save, 9 Archive, A Adopt Foreign Numbers, B Handle Business Object Events, C Action Pre-Enhancement, D Action Post-Enhancement.
9. U20 /BOBF/ACT_LIST, Enhancement Object YENH_TOR (zu /SCMTMS/TOR) auf TOR ROOT: YTM_A_SET_EXM_IN_EXECUTION und YTM_A_SET_EXM_EXECUTED (Klasse YCL_TM_A_SET_EXECUTION_STATUS, Parameter YTM_S_SET_EXECUTION_STATUS), YTM_A_RECALC_DUAL_LOC_STOPS, YTM_A_COPY_STOP_TO_END, YTM_A_TMOS_MODIFY (YCL_TM_A_TMOS_MODIFY_TOR, YTM_S_TMOS_MODIFY_TOR); alle ACT_CAT 0, ACT_CARDINALITY 1, EXTENDIBLE leer.
10. U20 /BOBF/ACT_LIST, ZENH_HRO_TRQ (zu /SCMTMS/TRQ, Knoten TRQ ROOT): ZHRO_CANCEL_DOC (ZCL_HRO_CANCEL), ZHRO_PARA_UPDATE (ZCL_HRO_PARA_UPDATE, Parameter ZHRO_S_TRQ_SET_LABELTEXT); ACT_CARDINALITY 2.
11. U20 /BOBF/ACT_LIST: ZAOS_GUI ZAOS_CANCEL_DOC einmal mit ACT_CARDINALITY 0 (Static) auf anderem Knoten, einmal mit 2 auf TRQ ROOT.
12. U20 /BOBF/ACT_LIST YENH_TOR: Knoten Z_KEK_TEST hat Actions CREATE_Z_KEK_TEST (ACT_CAT 5), UPDATE_ (4), DELETE_ (6), VALIDATE_ (7), SAVE_ (8), ohne ACT_CLASS.
13. U20 SEOMETAREL: YCL_TM_A_TMOS_MODIFY_TOR, YCL_TM_A_SET_EXECUTION_STATUS, ZCL_AOS_A_PARAM_UPDATE erben (RELTYPE 2) von /BOBF/CL_LIB_A_SUPERCLASS; diese implementiert (RELTYPE 1) /BOBF/IF_FRW_ACTION.
14. U20 /BOBF/ACT_LIST: Standard-Action ASSIGN_TSP (/SCMTMS/TOR) EXTENDIBLE X, Kardinalitaet 2, Klasse /SCMTMS/CL_TOR_A_SET_TSP, Parameter /SCMTMS/S_TOR_ROOT_A_ASGN_TSP.

Nicht aufgenommen: Knoten von ZAOS_CANCEL_DOC mit Kardinalitaet 0 (Knotenname nicht geprueft); Methoden von /BOBF/IF_FRW_ACTION (nicht im EG 3.3.6, nicht geprueft); Aufruf einer Action per Service Manager (EG 3.2.7, eigene Lektion); Bedeutung der Kategorien 1-B im Detail; Quelltext der Y/Z-Klassen.
