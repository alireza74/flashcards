# Notiz T049 Eigene Action-Validation

EG = Enhancement Guide TM 9.x 3.3.7 (eg.txt Z. 2116-2158). U20 = Mandant 510, 10.12.2026.

1. EG: Eine Action Validation gehoert zu einer bestimmten Action. Sie enthaelt Pruefungslogik, die automatisch ausgefuehrt wird, wenn die Action aufgerufen wird, und bevor sie ausgefuehrt wird. Prueft, ob die Action ausgefuehrt werden kann. Schlagen Validierungen fehl, wird die Action fuer die Instanzen, bei denen die Validierung fehlschlug, nicht ausgefuehrt.
2. EG: Wizard fuer neue Action Validations an erweiterbaren Standard-Actions und an Enhancement-Actions (eigene Actions).
3. EG Schritt 1: Enhancement Object oeffnen, zur Action navigieren, Kontextmenue der Action "Create Action Validation". Beispiel: Action ZENH_ROOT_DEMO_ACTION aus 3.3.6.
4. EG Schritt 2: Name und Beschreibung, Beispiel ZENH_ROOT_DEMO_ACTVAL "Demo Enh. Action Validation".
5. EG Schritt 3: Implementierungsklasse, Beispiel ZCL_ENH_V_ROOT_DEMO_ACTVAL; muss /BOBF/IF_FRW_VALIDATION implementieren.
6. EG Schritt 4 "Complete", Schritt 5 Logik in der Klasse programmieren (Doppelklick in den Details).
7. EG 3.3.6: Flag "Action can be enhanced" an einer neuen Action erlaubt u. a. Action Validations.
8. U20 DD07T: Domaene /BOBF/VAL_CAT (Feld VAL_CAT in /BOBF/VAL_LIST): 1 Action Check, 2 Consistency Check.
9. U20 DD02L: /BOBF/VAL_CONF (Felder u. a. ACT_KEY, VAL_KEY) ordnet Validierungen Actions zu.
10. U20 /BOBF/VAL_LIST (VAL_CAT 1, EXTENSION X) + /BOBF/VAL_CONF + /BOBF/ACT_LIST: ZENH_TOR Validation ZENH_V_LOAD_TIME_TO_TRANSTIME (Klasse ZCL_ENH_V_LOAD_TIME_TO_TRANS) an Standard-Action ADAPT_LOAD_TIME_TO_TRANSTIME von /SCMTMS/TOR (EXTENDIBLE X, ACT_CAT 0), Knoten TOR STOP.
11. U20 dito: ZAOS_GUI Validation VAL_AOS_LABELTXT_UPDATE (ZCL_V_VAL_AOS_LABELTXT_UPDATE) an eigener Action ACTION_AOS_TRQ_LABETXT_UPDATE (ZAOS_GUI, EXTENDIBLE leer), Knoten TRQ ROOT.
12. U20 SEOMETAREL: ZCL_ENH_V_LOAD_TIME_TO_TRANS und ZCL_V_VAL_AOS_LABELTXT_UPDATE erben von /BOBF/CL_LIB_V_SUPERCL_SIMPLE; diese implementiert /BOBF/IF_FRW_VALIDATION. /BOBF/CL_LIB_V_SUPERCLASS implementiert ebenfalls /BOBF/IF_FRW_VALIDATION.

Nicht aufgenommen: Feld NO_EXEC_IF_FAIL (bei beiden leer, Bedeutung nicht belegt); warum die ZAOS-Action trotz leerem EXTENDIBLE eine Validation im selben Enhancement Object hat (nicht geklaert); Consistency Validations (EG 3.3.9, eigene Lektion); Methoden von /BOBF/IF_FRW_VALIDATION; Quelltext der Klassen.
