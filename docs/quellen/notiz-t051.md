# Notiz T051 Eigene Konsistenz-Validation

EG = Enhancement Guide TM 9.x 3.3.9 (eg.txt Z. 2211-2298). U20 = Mandant 510, 10.12.2026.

1. EG: Konsistenz-Validations pruefen die Konsistenz eines BO, und zwar ob eine Menge von Instanzen eines Knotens konsistent ist. Die Implementierung gibt die fehlerhaften Schluessel (failed keys) der inkonsistenten Instanzen zurueck.
2. EG: Neue Konsistenz-Validations koennen an erweiterbare Standardknoten und an neue Unterknoten angehaengt werden.
3. EG Schritt 1: Enhancement Object oeffnen, Knoten waehlen, Kontextmenue "Create Consistency Validation". Beispiel: Unterknoten ZENH_ROOT_SUBNODE der Freight Order im Enhancement Object ZENH_TOR (aus 3.3.5).
4. EG Schritt 2: Name und Beschreibung, Beispiel ZENH_DEMO_CONSVAL_BS "Demo Enh. Cons. Validation Before Save".
5. EG Schritt 3: Implementierungsklasse, Beispiel ZCL_ENH_V_DEMO_VAL_BS; muss /BOBF/IF_FRW_VALIDATION implementieren.
6. EG Schritt 4 Request Nodes: Validation laeuft automatisch, sobald eine Triggerbedingung eines Request Nodes erfuellt ist. Angezeigt werden alle per Assoziation mit dem Knoten verbundenen Knoten; je Request Node Checkbox und Bedingung Create, Update oder Delete.
7. EG Beispiel: ZENH_ROOT_SUBNODE Request Node mit Create und Update -> Validation laeuft beim Anlegen oder Aendern von Instanzen dieses Knotens. Waere ROOT Request Node mit Update, liefe sie auch beim Aendern der Root.
8. EG Schritt 5 Impact: Return messages (Standard); Return messages and prevent saving (Inkonsistenz muss vor dem Sichern geloest werden); Return messages and set a consistency status (nur wenn das Basisobjekt einen Konsistenzstatus hat; Statusvariable waehlen; bei Fehler automatisch auf inkonsistent).
9. EG Schritt 6 Complete, Schritt 7 Logik in der Implementierungsklasse (Doppelklick in den Details).
10. EG Hinweis: Validations laufen immer nach Determinations; erst berechnen/ableiten Determinations Daten, danach prueft die Validation die aktuellen Daten.
11. U20 DD07T /BOBF/CONF_VALIDATION_IMPACT (Feld VAL_IMPACT in /BOBF/VAL_LIST): 0 Return messages, 1 Return messages and prevent saving, 2 Return messages and set consistency status. VAL_CAT 2 = Consistency Check (Sitzung 21).
12. U20 /BOBF/VAL_LIST VAL_CAT 2, VAL_NAME Z*: ZENH_TOR (EXTENSION X) ZENH_V_DEL_STOP, Klasse YCL_ENH_V_CONS_STOP_DEL, Knoten /SCMTMS/TOR STOP (per /BOBF/OBM_NODE), VAL_IMPACT leer. ZBE_TEST_SO (kein TM): ZBE_TEST_VAL, ZBE_TEST_VAL_NOTE, VAL_IMPACT 0.
13. U20 SEOMETAREL: YCL_ENH_V_CONS_STOP_DEL erbt von /SCMTMS/CL_TOR_V_NODE_SUPER (erbt von /SCMTMS/CL_V_NODE_SUPER). ZCL_BE_V_TEST_VAL erbt von /BOBF/CL_LIB_V_SUPERCL_SIMPLE, die /BOBF/IF_FRW_VALIDATION implementiert (RELTYPE 1).

Nicht aufgenommen: DB-Tabelle der Request Nodes/Trigger (nur Strukturen /BOBF/S_CONF_VAL_TRIGGER gefunden, Tabelle nicht ermittelt); Bedeutung von VAL_IMPACT leer bei ZENH_V_DEL_STOP; ob /SCMTMS/CL_V_NODE_SUPER das Interface implementiert (Kette nicht bis zum Ende verfolgt); Inhalt der Pruefung ZENH_V_DEL_STOP.
