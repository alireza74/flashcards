# Notiz P063 Skalen und Berechnungsbasis 2 (11.12.2026)

Quellen: D = s4tm3-u2-l2.txt (S4TM3 U2 L2, Abschnitte Calculation Base Enhancement bis Scale Examples); C = s48600-u8-l1.txt (S48600 U8 L1, Abschnitt Scales).
U20 beim Bau nicht erreichbar; Nachtrag U20 510 unten (soweit geprueft).

1. Calculation Base erweitern: Kommunikationsstruktur erweitern, Calculation Base im Customizing anlegen, optional BAdI oder Helper-Klasse. (D)
2. Mit neuer Scale/Calculation Base oft neue Resolution Base noetig: Eintrag in Tabelle /SCMTMS/C_RES_BS (frueher Customizing, jetzt ausgelieferte Steuertabelle; nur Name pflegen, andere Felder derzeit ungenutzt); Logik im BAdI /SCMTMS/TCC_BO_DATA_ACCESS (Data Access Object). (D)
3. Eigene Calculation Base braucht immer eine Scale Base. (D)
4. Schritte: 1. Include /SCMTMS/INCL_EEW_TCC_CB um Feld erweitern; Komponentenname gleich wie im zugrundeliegenden Beleg; Feld wird automatisch in interne Kommunikationsstruktur kopiert und ist in der Engine verfuegbar. 2. Define Calculation Bases: neuer Eintrag mit neuem Feld als Field Assignment, Scale Base und Eigenschaften. 3. Zusatzlogik: BAdI-Methode GET_CALC_BASE_VALUES des BAdI /SCMTMS/TCC_BO_DATA_ACCESS, BAdI-Kennzeichen im Customizing setzen; alternativ Helper-Klasse, Interface /SCMTMS/IF_TCC_CALC_BASE (aehnlich BAdI-Interface), Beispiele /SCMTMS/CL_TCC_CB_*. BAdI/Helper wird nach dem Lesen aus der Kommunikationsstruktur gerufen, wenn auch ein Field Assignment da ist. (D)
5. Scale Template: legt Scale automatisch an; optional, Scale auch manuell. Vorteil: Scale Items vordefiniert, weniger Pflege, keine Tippfehler; effizient bei Rate-Table-Pflege. (D)
6. Scale Templates in Customizing oder als Stammdaten. Customizing-Vorlagen transportierbar. Pfad: Transportation Management > Basic Functions > Charge Calculation > Basic Settings > Templates > Define Scale Templates. (D)
7. Felder Scale Template: Name, Scale Type (Base Scale = ab Wert aufwaerts, To Scale = bis Wert, Same Scale = genau ein Wert), Scale Base; optional Template Items. (D)
8. Im Customizing keine Items fuer Same Scales (abhaengig von Stammdaten); als Stammdaten-Vorlage (Fiori Launchpad) auch Same-Scale-Items. Stammdaten-Vorlagen: ohne Customizing-Berechtigung anlegbar, nicht transportierbar. Charge Management Worklist: Stammdaten- und Customizing-Vorlagen in eigenen Queries. (D)
9. Scale-Pflege: Items z. B. nach Mengen, Volumen, Gewichten, Entfernungen, Punkten. Voraussetzung fuer Raten. Scale als eigene Stammdaten oder waehrend Rate-Table-Pflege; als eigenes Objekt in mehreren Rate Tables wiederverwendbar. (D)
10. Anlegen: Fiori Launchpad > Charge Management > Create Scale. Felder: Scale Base (z. B. Length, Partner, Weight), Scale Type (Base >=, To <=, Same =), Scale Unit of Measure (KG, LB, Day, Mile, KM), Rounding Profile (Eingabewert vor Lookup runden, z. B. auf 0,01 oder 10,00), Calculation Type. (D)
11. Calculation Type: absolute oder relative; relative nur bei numerischen Scale Bases. Absolute fuer nicht-numerische Scales (Region, Transportation Zone, Business Partner); Relative fuer numerische (Gewicht, Entfernung, Laenge). (D)
12. Scale Type steuert, ob Scale-Werte Ober- oder Untergrenzen der Stufen sind. Scale-UoM Pflicht, wenn fuer Scale Base relevant (z. B. Gewicht). Calculation Type der Scale = Vorschlag fuer Rate-Table-Pflege. Rounding Profile: Eingabewert wird vor dem Zugriff gerundet, um die richtige Stufe zu finden. (C)
13. Scale Base = im Kern ein Datenbankfeld, verknuepft mit einem Attribut der Freight Order; Rate nach Entfernung -> Entfernung muss berechnet sein. (C)

U20 510 (11.12.2026, Nachtrag):
14. /SCMTMS/C_RES_BS: transparente Tabelle "Resolution base", Auslieferungsklasse E, Schluessel RESOLUTION_BASE, Daten ueber Include /SCMTMS/S_RES_BS_DATA (u. a. PARENT_RES_BASE, DOC_TYP_FIELD, GROUP_INTO). Eintraege: ACTIVE_RESOURCE, BOOKING, CONSIGNMENT, CONTAINER, MAIN_ITEM, PACKAGE, PASSIVE_RESOURCE, PRODUCT, RESOURCE, ROOT, SERVICE, STAGE. (U)
15. BAdI /SCMTMS/TCC_BO_DATA_ACCESS: Spot /SCMTMS/FE_TCC_CORE, Paket /SCMTMS/FE_TCC_ENGINE, Interface /SCMTMS/IF_TCC_BO_DATA_ACCESS, Single Use X. (U)
16. /SCMTMS/IF_TCC_CALC_BASE hat Methode GET_CALC_BASE_VALUES (Import IT_REQUESTS Typ /SCMTMS/T_TCC_COMM_ROOT, IT_CALC_BASE_KEYS). (U)
17. Include /SCMTMS/INCL_EEW_TCC_CB vorhanden ("Extension include for charge calculation bases", Dummy-Feld EEW_TCC_CB). (U)
