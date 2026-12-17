# Notiz T077 Grundregeln fuer UI-Erweiterungen

Quelle: Enhancement Guide TM 9.x, Kap. 5.3 (`eg.txt` Z. 6981-7209). U20 in dieser Sitzung nicht verbunden.

1. Einfache Erweiterungen idealerweise ohne Coding; komplexere koennen Coding brauchen, z. B. Exit-Klassen-Methoden. (EG 5.3)
2. Jede TM-Oberflaeche besteht aus UIBBs; jeder hat eine Konfiguration, die Partner und Kunden anpassen koennen. (EG 5.3)
3. Die Standardkonfigurationen bleiben unberuehrt. Konfigurationserweiterungen werden z. B. im Entwicklungssystem angelegt und ins Test- oder Produktivsystem transportiert. Der Mandant muss Entwicklung und Transport von Konfigurationen erlauben. (EG 5.3)
4. Erweiterungen kann man wieder loeschen; danach gilt wieder die Standardkonfiguration. (EG 5.3)
5. Ab TM 9.0 vereinfachte Navigation: UI starten, im UI-Bereich rechte Maustaste -> Kontextmenue -> Technical Help (Technische Hilfe). (EG 5.3)
6. Technical Help zeigt: aktuelle Anwendungskonfiguration, Startkonfiguration (Web Dynpro Component Configuration mit allen Unterelementen) und die Konfiguration des markierten Views. (EG 5.3)
7. Reiter Web Dynpro Application, Abschnitt Application: Link zur Anwendungskonfiguration (allgemeine Anwendungsparameter). (EG 5.3)
8. Abschnitt Start Component: fuehrende WDCC, drei Links: Component Configuration, Component Customizing, Personalization. (EG 5.3)
9. Component Configuration: Startkonfiguration mit allen Unterelementen (UIBBs, Views ...); zeigt nur den Standardinhalt. (EG 5.3)
10. Component Customizing: nur hier sieht man die eigenen Erweiterungen einer Standardkonfiguration und nur hier legt man Erweiterungen an. (EG 5.3)
11. In `SICF` muss der Service unter sap > bc > webdynpro > sap > customize_component aktiv sein (EG schreibt "customize:component"); sonst keine UI-Erweiterungen moeglich; aktivieren laesst man ihn vom Systemadministrator. (EG 5.3)
12. Personalization: Personalisierungen je berechtigtem Benutzer und allgemeine fuer alle Benutzer. (EG 5.3)
13. Abschnitt Current View: Links zu Component Configuration und Component Customizing der markierten UI-Komponente. (EG 5.3)
14. Fuer Erweiterungen startet man das UI aus dem SAP-Benutzermenue oder aus NWBC; dort Technical Help (ab NW 7.31). (EG 5.3)
15. Ein UIBB kann weitere UIBBs enthalten; im Configuration Editor ggf. zu weiteren Konfigurationen navigieren. (EG 5.3)
16. Alternative: URL-Parameter `sap-config-mode`; `&sap-config-mode=X` am URL-Ende schaltet in den Customizing-Modus, leer schaltet ihn ab. Gilt fuer das "standalone" UI aus dem SAP-Menue, nicht fuer UIs in NWBC. (EG 5.3)
17. Im Customizing-Modus orangefarbener Balken "Customizing Mode"; Knopf "Show Customizable Areas" markiert konfigurierbare Komponenten mit Schraubenschluessel-Symbol; Klick oeffnet den Configuration Editor fuer das UIBB. (EG 5.3)
18. Beim ersten Aufruf fuer eine noch nicht erweiterte UIBB-Konfiguration kommt die Fehlermeldung "Object Component Customizing xyz does not exist"; mit Knopf New anlegen, Beschreibung eingeben, dann Transportauftrag zuordnen oder neu anlegen. (EG 5.3)
19. Erweiterung bestehender Komponentenkonfigurationen gilt als Customizing (Erweiterung eines Standardobjekts). Ganz neue UIBBs (eigene Konfigurationen, FBI Views ...) sind neue Objekte im eigenen Paket; sie koennen an einen Workbench-Auftrag gehaengt werden. (EG 5.3)
20. Transportieren und Loeschen von Component Customizing auch ueber die Web-Dynpro-Anwendung `WD_ANALYZE_CONFIG_COMP` (`http://[server]:[port]/sap/bc/webdynpro/sap/wd_analyze_config_comp`). (EG 5.3)
21. Auswahl dort nach Component Name, Configuration Name oder Author. Beispiele: `/SCMTMS/WDCC_FRE_ORD*` fuer UIBB-Konfigurationen der Freight-Order-UI, `/SCMTMS/FRE_ORD_*` fuer FBI Views der Freight-Order-UI. (EG 5.3)
22. Knoepfe Delete (nach Bestaetigung) und Transport (bestehenden oder neuen Auftrag). (EG 5.3)
23. Link Goto Personalization: Personalisierungssaetze; benutzerspezifisch z. B. User = ABCDE, User Scope = U; fuer alle Benutzer User = *, User Scope = A; Transport und Delete moeglich; Link Call Customizing Editor. (EG 5.3)
24. Link Start Configuration Editor: startet den Editor im Customizing-Modus fuer die gewaehlte Konfiguration. (EG 5.3)

Nicht aufgenommen: Beispiel-Server-URL aus dem EG (internes SAP-System).
