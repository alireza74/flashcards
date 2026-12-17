# Notiz T039 Konsistenz-Validations

EG = Enhancement Guide TM 9.x 3.3.9 (eg.txt Z. 2211-2298). U20 = Mandant 510, 10.12.2026.

1. EG 3.3.9: Konsistenz-Validations prüfen die Konsistenz eines BO; geprüft wird, ob eine Menge von Instanzen eines Knotens konsistent ist. Die Implementierung liefert die fehlgeschlagenen Schlüssel aller übergebenen inkonsistenten Instanzen.
2. EG: neue Konsistenz-Validations an erweiterbaren Standardknoten und neuen Subknoten. Wizard: Enhancement Object öffnen, Knoten wählen, Kontextmenü "Create Consistency Validation". Beispiel: Subknoten ZENH_ROOT_SUBNODE der Freight Order im Enhancement Object ZENH_TOR (aus 3.3.5).
3. EG: Name ZENH_DEMO_CONSVAL_BS, Beschreibung "Demo Enh. Cons. Validation Before Save"; Klasse ZCL_ENH_V_DEMO_VAL_BS; muss /BOBF/IF_FRW_VALIDATION implementieren.
4. EG: Request Nodes: Validation läuft automatisch, sobald eine Auslösebedingung eines ihrer Request Nodes erfüllt ist. Angezeigt werden alle Knoten, die per Assoziation mit dem zugeordneten Knoten verbunden sind; Häkchen Request Node + Bedingung Create, Update oder Delete. Beispiel: ZENH_ROOT_SUBNODE Create+Update -> läuft beim Anlegen/Ändern des Subknotens; wäre ROOT mit Update Request Node, liefe sie auch beim Ändern des Root.
5. EG: Impact, drei Optionen: Return messages (Standard; Meldungen für inkonsistente Instanzen an den Consumer); Return messages and prevent saving (Inkonsistenz muss vor dem Sichern behoben werden); Return messages and set a consistency status (wenn das Basisobjekt einen Konsistenzstatus hat; Statusvariable wählen; bei Fehlschlag automatisch "inconsistent").
6. EG: Complete; Logik in der Klasse (Doppelklick in den Details).
7. EG-Hinweis: Validations laufen immer nach Determinations; erst berechnen/ableiten die Determinations, dann prüfen die Validations die aktuellen Daten.
8. U20 Domäne /BOBF/CONF_VALIDATION_IMPACT: 0 Return messages, 1 Return messages and prevent saving, 2 Return messages and set consistency status. /BOBF/IF_CONF_C: SC_VAL_IMPACT_MESSAGES 0, _PREVENT_SAVE 1, _SET_STATUS 2; SC_VAL_CAT_OBJECT 2.
9. U20 /BOBF/VAL_LIST, TOR, VAL_CAT 2: 34 Zeilen, VAL_IMPACT bei allen leer. Paare *_NODE_CHECK / *_NODE_CONSISTENCY mit gleicher Klasse, z. B. ROOT_NODE_CHECK und ROOT_NODE_CONSISTENCY (/SCMTMS/CL_TOR_V_CONS_ROOT), STOP_NODE_* (/SCMTMS/CL_TOR_V_CONS_STOP), ITEM_NODE_* (/SCMTMS/CL_TOR_V_CONS_ITEM); VAL_ROOT_ALT_KEY (/SCMTMS/CL_TOR_V_ALT_KEY); VAL_TECH_CHECK/VAL_TECH_CONSISTENCY (/SCMTMS/CL_TOR_V_TECH_BO).
10. U20 /BOBF/VAL_LIST ohne BO-Filter: andere BOs haben VAL_IMPACT 1 (z. B. I_CHMLCMPLNCADDLPRPTYTP, CHECK_CONSISTENCY).
11. U20 /BOBF/OBM_GROUP (Gruppe): TOR hat Gruppe TOR_VALIDATION, GROUP_CAT 1, STATUS_VARIABLE leer. Domäne /BOBF/OBM_GROUP_CAT: 1 Consistency Group, 2 Deactivation Group, 3 Check Group.
12. U20 /BOBF/OBM_GROUPC (Zuordnung Gruppe/Inhalt): GROUP_KEY, CONTENT_KEY, CONTENT_CAT (V bei Validations). TOR_VALIDATION enthält u. a. VAL_TECH_CONSISTENCY, LCADDRESS_NODE_CONSISTENCY und aus Enhancement Object ZENH_TOR die Validation ZENH_V_DEL_STOP (VAL_CAT 2, Klasse YCL_ENH_V_CONS_STOP_DEL).
13. U20: Trigger-Knoten von Validations: nur Strukturen gefunden (/BOBF/S_CONF_VAL_TRIGGER "Trigger-Knoten für Validierung"), keine Tabelle.
14. T038 / U20 Doku /BOBF/IF_FRW_VALIDATION: et_failed_key bei Konsistenz-Validation: in save-verhindernder Gruppe -> Sichern verhindert, wenn nicht leer; in statusberechnender Gruppe -> Status "inconsistent". Kein io_modify.

Nicht aufgenommen: Bedeutung von VAL_IMPACT leer (nicht belegt, ob gleich 0); ob TOR_VALIDATION das Sichern verhindert (nicht belegt); Unterschied *_NODE_CHECK vs. *_NODE_CONSISTENCY (nicht geklärt); ACT_KEY in /BOBF/VAL_CONF bei ZENH_V_DEL_STOP (nicht geklärt); Ablage der Request Nodes.
