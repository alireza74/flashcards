# Notiz T045 Feld-Erweiterung persistent

EG = Enhancement Guide TM 9.x 3.3.4 (eg.txt Z. 1861-1915). U20 = Mandant 510, 10.12.2026.

1. EG: Kunden/Partner brauchen zusätzliche Felder am BO: speichern, auf der UI eingeben/anzeigen, per Services mit externen Systemen (z. B. ERP) austauschen. Basis dafür sind Feld-Erweiterungen an den TM-BOs, angelegt mit der BOPF Enhancement Workbench.
2. EG Schritt 1: /BOBF/CUST_UI, Enhancement Object des BO wählen (Beispiel ZENH_TOR aus 3.3.2).
3. EG Schritt 2: Doppelklick auf den Knoten (Beispiel Root der TOR); rechts die Extension Includes; Feld-Erweiterungen sind immer einem Extension Include zugeordnet. Doppelklick auf Persistent Extension Include für Felder, die auf der DB gespeichert werden; auf Transient Extension Include für reine Laufzeitfelder.
4. EG Schritt 3: DDIC-Editor (wie SE11), Menü-Button "Append Structure..." -> neues Append für den Extension Include. Meist genügt ein Append für alle Erweiterungsfelder; weitere Appends möglich, z. B. zur Trennung verschiedener Partner. Beispiel ZENH_DEMO_TOR_ROOT.
5. EG Schritt 4: Kurzbeschreibung, Felder (Component, Typing Method, Component Type), sichern, aktivieren.
6. EG Ergebnis: Felder sind Teil der Knotenstrukturen, Tabellentypen und (bei persistentem Include) der Datenbanktabelle; transient und persistent nutzbar in weiteren Erweiterungen (Logik, UI, Services).
7. U20 (T043): TOR ROOT persistenter Extension Include /SCMTMS/INCL_EEW_TOR_ROOT, eingebunden in /SCMTMS/S_TOR_ROOT und /SCMTMS/D_TORROT; kein transienter Include (EXT_INCL_NAME_T leer).
8. U20 DD02L: ZTRAIN_TOR_ROOT_APPEND und ZFLT_ROOT_DEMO_FIELD sind TABCLASS APPEND, SQLTAB (angehängt an) /SCMTMS/INCL_EEW_TOR_ROOT. ZENH_DEMO_TOR_ROOT gibt es in U20 nicht.
9. U20 DD03L: ZTRAIN_TOR_ROOT_APPEND Felder ZITM_COUNT (Datenelement ZITM_COUNT, INT8) und ZBSTNK (Datenelement BSTNK, CHAR 20). ZFLT_ROOT_DEMO_FIELD Felder YY_DEMO_FIELD ... YY_DEMO_FIELD_FIVE (Datenelement ZENH_DEMO_FIELD, CHAR 20).
10. U20 DD03L: ZBSTNK und YY_DEMO_FIELD stehen in /SCMTMS/S_TOR_ROOT, /SCMTMS/S_TOR_ROOT_K und /SCMTMS/D_TORROT.
11. U20 (T043): /SCMTMS/INCL_EEW_TOR_ROOT hat Appends verschiedener Entwickler/Pakete, u. a. ZTRAIN_TOR_ROOT_APPEND, ZFLT_ROOT_DEMO_FIELD, YTM_S_TOR_ROOT_EXT, ZST_OUTPUT, dazu SAP-Appends wie LMD_S_TOR_ROOT_EXT, FMFG_S_TOR_ROOT_EXT.

Nicht aufgenommen: Namensregeln für Felder (ZZ/YY) - nicht im EG 3.3.4; Bedeutung ADMINFIELD in DD03L; Daten in den Erweiterungsfeldern (nicht abgefragt); UI-Anzeige (Kap. 5); Transportaspekte; DB-Anpassung bei Aktivierung (nicht im EG 3.3.4).
