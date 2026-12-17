# Notiz T066 Process Controller: Strategie einrichten

EG = Enhancement Guide TM 9.x 4.2.2 (eg.txt Z. 4259-4409). U20 am 11.12.2026 nicht erreichbar.

1. EG 4.2.2 IMG-Pfad: SAP Transportation Management > SCM Basis > Process Controller; von dort alle Schritte zum Definieren einer Strategie.
2. EG 4.2.2 Beispiel: neue Strategie fuer den Standard-Service TOR_SAVE. Am Freight-Order-Typ kann man eine Save Strategy zuordnen, die beim Sichern von Frachtauftraegen Folgefunktionen ausfuehrt.
3. EG 4.2.2 Schritt 1: Define Strategy > New Entries (oder vorhandene Strategie markieren und unter neuem Namen kopieren), Strategie zum Service TOR_SAVE.
4. EG 4.2.2 Schritt 2: Klasse in SE24 anlegen, die eine neue Methode fuer den Method Pool von TOR_SAVE liefert; Beispielmethode macht eine Frachtkostenberechnung (Charge Calculation) fuer Frachtauftraege. Fuer Demo: Kundennamensraum, lokales Objekt.
5. EG 4.2.2 Schritt 3: Methode CALCULATE_CHARGES mit festgelegten Parametern, damit PCF sie mit den Daten ausfuehren kann (Parameter nur im Bild, nicht im Text). Danach implementieren, sichern, aktivieren.
6. EG 4.2.2 Laufzeit: Methode erhaelt Process Controller Requests und fuehrt fuer alle TOR-Instanzen jedes Requests die Aktion CALC_TRANSPORTATION_CHARGES aus.
7. EG 4.2.2 Code: LOOP AT it_request INTO lo_request (TYPE REF TO /SCTM/CL_REQUEST); Cast mit /SCMTMS/CL_TOR_HELPER_CHACO=>CAST_REQUEST auf /SCMTMS/CL_CHACO_REQUEST; CHECK IS BOUND; lo_tor_save_request->mo_tor_srvmgr->do_action( iv_act_key = /SCMTMS/IF_TOR_C=>SC_ACTION-ROOT-CALC_TRANSPORTATION_CHARGES, it_key = lo_tor_save_request->mt_tor_key_active ); fehlgeschlagene Schluessel an MT_FAILED_KEY anhaengen; Meldungen mit /SCMTMS/CL_COMMON_HELPER=>MSG_HELPER_ADD_MO in MO_MESSAGE des Requests (Kommentar: "add messages to change controller request"; Kommentar im Code: Kosten fuer nicht stornierte und nicht finalisierte Instanzen).
8. EG 4.2.2 Schritt 4: Define Methods > New Entries: Methode dem Method Pool des Service TOR_SAVE zuordnen.
9. EG 4.2.2 Schritt 5: Assign Methods to a Strategy > New Entries: Methode aus dem Pool der neuen Strategie zuordnen.
10. EG 4.2.2: Weitere Methoden durch Wiederholen der Schritte 3-5; Ausfuehrung in der in der Strategie definierten Reihenfolge.
11. EG 4.2.2: Strategie am Frachtauftragstyp zuordnen: SAP Transportation Management > Transportation Management > Freight Order Management > Freight Order > Define Freight Order Types; wird dann bei jedem Sichern eines FO dieses Typs ausgefuehrt.
12. EG 4.2.2: Kunden und Partner koennen so eigene Strategien anlegen und SAP-Standardstrategien um eigene Funktionalitaet erweitern.

Nicht aufgenommen: Parameterliste von CALCULATE_CHARGES (nur Bild); Feldname der Save Strategy im FO-Typ (U20 nicht erreichbar).

U20-Nachtrag 11.12.2026 (Sitzung 28): Feld Save Strategy am TOR-Typ = SAVE_STRAT (Datenelement /SCMTMS/TOR_SAVE_STRATEGY) in /SCMTMS/C_TORTY (Include /SCMTMS/CHACO_CUST); dazu CREATE_STRAT (/SCMTMS/TOR_CREATE_STRATEGY). Korrektur Sitzung 28b: Tabelle ist /SCMTMS/C_TORTY, Include /SCMTMS/CHACO_CUST (nicht /SCMTMS/S_TORTY).
U20-Pruefung Sitzung 28b (11.12.2026): CALCULATE_CHARGES gibt es im Standard: /SCTM/METHPOOL Service TOR_SAVE, Methode CALCCHARG, Typ B, Implementierung CALCULATE_CHARGES in /SCMTMS/CL_CREATE_SAVE_METHODS (weitere: SET_STOP_EVENT_AFTER_PGI, FIX_TOR_AFTER_PROC, DELETE_EMPTY_SERVICE_ORDER, CANCEL_TOR_IF_NO_REQ, UNFIX_TOR_FOR_PROC). Signatur: public METHODS calculate_charges IMPORTING io_methpar TYPE REF TO /sctm/cl_meth_parameter, it_request TYPE /sctm/tt_request. Datenelement SAVE_STRAT /SCMTMS/TOR_SAVE_STRATEGY "Strategy for Saving Used by Change Controller", Suchhilfe /SCMTMS/SH_SAVE_STRATEGY. In Lektion t066 ergaenzt (Text + 1 Karte).
