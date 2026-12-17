# Notiz T086 FPM-Anwendung kopieren, Einbindung ins Menue

Quelle: `eg.txt` 5.4.8-5.4.9 (Z. 9529-9769). U20 am 11.12.2026 nicht erreichbar, nichts geprueft.

## EG 5.4.8
1. Die Web-Dynpro-Anwendung FPM Configuration Hierarchy Browser zeigt die Hierarchie der Komponentenkonfigurationen einer FPM-Anwendung und kann eine Deep Copy davon anlegen; die Kopie ist wieder eine lauffaehige FPM-Anwendung.
2. Aufruf: `http://[server]:[port]/sap/bc/webdynpro/sap/fpm_cfg_hierarchy_browser`.
3. Einstieg: ID der Anwendungskonfiguration eingeben (Beispiel `ZENH_TOR_UI`), Enter/Continue.
4. Browser Mode: durch die Hierarchie blaettern; jede Komponentenkonfiguration per Link erreichbar; hilfreich fuer den Ueberblick.
5. Deep-Copy Mode: festlegen, welche Komponentenkonfigurationen kopiert werden (Spalte Copy, Flag setzen/zuruecksetzen).
6. Change Affixes: Prae- und Postfixe fuer die Ziel-IDs; darauf achten, dass keine ID schon existiert. Beispiel: vorgeschlagener Postfix CP -> alle Ziel-IDs enden auf CP.
7. Start Deep-Copy: Paket und ggf. Transportauftrag angeben. Ergebnis: neue Anwendungskonfiguration `ZENH_TOR_UI_CP` mit kopierten Unterkonfigurationen.
8. Kopiert wird nicht die Anwendung, sondern die Anwendungskonfiguration; Ergebnis ist eine weitere, alternative Anwendungskonfiguration derselben Anwendung `ZENH_TOR_UI`.
9. Fuer eine eigene Web-Dynpro-Anwendung: wie 5.4.7 Schritt 1-2 anlegen und `ZENH_TOR_UI_CP` als Anwendungskonfiguration zuordnen.

## EG 5.4.9
10. Benutzer starten die Anwendung nicht aus SE80; man macht sie fuer eine Benutzerrolle im NWBC verfuegbar, in einem bestehenden oder neuen Funktionsbereich.
11. Weg: Transaktion `PFCG`, Rolle anpassen, mit der der Benutzer die TM-UI im NWBC startet. Rolle vorher in Transaktion `NWBC` ablesen (Einstieg zeigt die Rollenliste).
12. PFCG: Aendern-Modus, Reiter Menu. Unter Role Menu mit Create Folder einen Ordner anlegen (Beispiel "Demo Enhancement Applications"), darunter einen Unterordner ("TOR UI Demo").
13. Other Node Details je Ordner: Text, Folder Option "As Service Map", Single Top Level (beim obersten Ordner Ja; bei Nicht-Wurzelordnern immer leer), Service Map Icon (optional). Service Map = Uebersicht einer Navigationsstruktur mit den Eintraegen der naechsten Ebene.
14. Anwendung einfuegen: Insert Node -> Web Dynpro Application: Anwendung `ZENH_TOR_UI`, Beschreibung, Application Configuration `ZENH_TOR_UI`, Protocol HTTPS ja.
15. Other Node Details der Anwendung: Text, Description, Visibility Visible, Launch Application Standard.
16. Danach `NWBC` mit der angepassten Rolle starten; Anwendung startet wie jede Standardanwendung.

## EG-Fehler / Auffaelligkeiten
- Beispielrolle als `/SCMTMS/PROCES_ADMINISTRAOR` geschrieben (Tippfehler im Guide wahrscheinlich; nicht in U20 geprueft, daher nicht aufgenommen).
- Satz in Schritt 3 bricht ab ("Finally the").

## U20 Mandant 510 (11.12.2026)
17. WD-Anwendung, Anwendungskonfiguration und Komponente `FPM_CFG_HIERARCHY_BROWSER` existieren (Paket `APB_FPM_CONF`, "FPM-Anwendungshierarchie-Browser").
