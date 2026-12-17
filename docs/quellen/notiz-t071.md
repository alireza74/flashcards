# Notiz T071 Implizite Erweiterungen: Pre, Post, Overwrite

Quelle: `eg.txt` 4.5 (Z. 6387-6538), U20 Mandant 510 (11.12.2026).

## EG 4.5
1. Implizite Erweiterungsoptionen in ABAP-Programmen, z. B.: am Ende eines Includes; am Ende einer Strukturdefinition (types, data, constants, statics); am Anfang und am Ende einer Methode oder eines Funktionsbausteins; Ersetzen von Methodenimplementierungen durch Overwrite-Methoden.
2. Sehr maechtig, um Standardcode zu aendern. Manchmal einziger Weg (z. B. Typ- oder Datendefinition hinzufuegen). In anderen Faellen empfiehlt SAP BAdIs, weil sie eine definierte Schnittstelle haben.

## EG 4.5.1 Vorsicht
3. Detailwissen ueber den Anwendungscode noetig, um die richtigen Objekte zu finden.
4. Methoden ohne stabile Schnittstelle: Signatur kann sich aendern; Problem, wenn Pre-/Post-Methode auf Parameter angewiesen ist, die entfernt werden.
5. Nach Updates kann ein Enhancement-SPAU noetig werden, um Konflikte mit den Enhancement Implementations zu analysieren.
6. Overwrite durch Kopie des Standardcodes: Aenderungen/Korrekturen am Standardteil kommen nicht mehr an.

## EG 4.5.2 Pre-, Post-, Overwrite-Methoden
7. ABAP-Klassen oder Interfaces koennen um Pre-, Post- und Overwrite-Methoden erweitert werden: vor bzw. nach der Originalimplementierung; Overwrite ersetzt die komplette Originalimplementierung zur Laufzeit.
8. Beispiel: Klasse `/SCMTMS/CL_TOR_A_CONFIRM`, Methode `EXECUTE`. Schritte gelten fuer jede Klasse und fuer Pre, Post und Overwrite.
9. Schritt 1: Klasse anzeigen - `SE24` (Klasse bekannt), `SE80`, oder `/BOBF/CONF_UI` / `/BOBF/CUST_UI` zu den Klassen von Actions, Determinations, Validations.
10. Schritt 2: Menue Class > Enhance (Shift+F4) schaltet in den Erweiterungsmodus; Popups: Name und Kurztext der Enhancement Implementation, dann Paket (Beispiel `$TMP`). Beispielname `ZENH_DEMO_IMPL_ENH`.
11. Schritt 3: in der Methodenliste die Methode markieren (`EXECUTE`).
12. Schritt 4: Edit > Enhancement Operations > Insert Pre-Method; im selben Menue Post- und Overwrite-Methode; die letzten drei Operationen loeschen vorhandene Pre-, Post-, Overwrite-Methoden (Rueckbau). Danach Popup: Zugriff auf private und protected Komponenten der Originalklasse erlauben (Beispiel: Yes).
13. Schritt 5: In der Methodenliste erscheint ein Button in Spalte PreExit, PostExit oder OverwriteExit.
14. Schritt 6: Button anklicken, Code implementieren. Pre laeuft vor, Post nach der Standardimplementierung; Overwrite ersetzt sie komplett.
15. Schritt 7: Enhancement Implementation sichern und aktivieren.
16. Empfehlung: Erweiterungscode in eigene lokale Klassenmethoden legen und im Enhancement nur deren Aufruf; mehr Transparenz fuer Kunden, Partner und SAP (Problemanalyse, Support) und besserer Ueberblick ueber eigenen Code.

## U20 Mandant 510
17. `ENHOBJ` (Felder `ENHNAME`, `OBJ_TYPE`, `OBJ_NAME`, `MAIN_TYPE`, `MAIN_NAME`): Erweiterungen an Klassen `/SCMTMS/CL*` mit Z-Namen: `Z_KEK_TEST` an `/SCMTMS/CL_CMN_HELPER_SERVICE`; `Z4FLOW_IM_ENH_TRQ_ICPY_DET_SCH` an `/SCMTMS/CL_TRQ_ICPY_TRQ_REQSRV`, Zeile `OBJ_TYPE` `METH` fuer Methode `DETERMINE_SCHEDULE_LINE`.
18. `ENHHEADER-ENHTOOLTYPE`: `Z4FLOW_IM_ENH_TRQ_ICPY_DET_SCH` = `HOOK_IMPL`, `Z_KEK_TEST` = `CLASENH`.
19. ENHO `Z4FLOW_IM_ENH_TRQ_ICPY_DET_SCH`: Beschreibung "Implicit Enhancement for TRQ ICP Interface Determin_Schedule_Line", Paket `Z4FLOW_ENH_IMPLICIT`, Technik `HOOK_IMPL`, overwrite false, Stelle `\TY:/SCMTMS/CL_TRQ_ICPY_TRQ_REQSRV\ME:DETERMINE_SCHEDULE_LINE\SE:BEGIN\EI` ("Methode DETERMINE_SCHEDULE_LINE, Anfang").
20. Code: `ENHANCEMENT 1 .` ... `ENDENHANCEMENT.`; nur fuer TRQ-Typ `ZIBD` und Lieferplan; findet Schluessel in eigener Tabelle, setzt `ev_key` und verlaesst die Methode mit `RETURN` (Kommentar: Standardlogik dann nicht mehr noetig).
21. Inhalt von `Z_KEK_TEST` per ADT nicht lesbar (Fehler 500).
