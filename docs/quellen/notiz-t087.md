# Notiz T087 UI-Erweiterungen transportieren und entfernen

Quelle: `eg.txt` 5.5 (Z. 9770-9837). U20 am 11.12.2026 nicht erreichbar, nichts geprueft.

## EG 5.5
1. Transportieren und Loeschen von UI-Customizing geht mit einer Web-Dynpro-Anwendung: `http://[server]:[port]/sap/bc/webdynpro/sap/wd_analyze_config_comp`.
2. Dort findet man Standard- und eigene Komponentenkonfigurationen.
3. Suche nach Component Name (z. B. `FPM_LIST_UIBB*`), Configuration (z. B. `/SCMTMS/WDCC_FRE_ORD*`) und Author (z. B. alle von Benutzer XYZ).
4. Eintrag markieren und transportieren oder loeschen; ausserdem zur Personalisierung navigieren und den Configuration Editor starten.
5. Beispiel: Find by = Configuration, `/SCMTMS/WDCC_FRE_ORDER`; Eintrag markieren; Goto Personalization.
6. Knopf Delete loescht die markierte Komponentenkonfiguration; Knopf Transport stoesst den Transport an, Popup fragt nach Transportauftrag.
7. Goto Personalization: Liste der Personalisierungseintraege der Konfiguration (List of Component Personalizations). Auch hier Transport und Delete; Link Call Customizing Editor startet den Component Customizing Editor.
8. Eintrag mit User `*` und User Scope A = Personalisierung fuer alle Benutzer; Eintraege mit einzelnem Benutzer und User Scope U gelten nur fuer diesen Benutzer.
9. Man kann auch Personalisierung loeschen oder transportieren, z. B. die Erweiterung einer Standard-Komponentenkonfiguration um ein zusaetzliches List UIBB.
10. Configuration Editor kann im Configuration- oder Customizing-Modus gestartet werden (eigene Konfigurationen bearbeiten oder Standard customizen).

## EG-Fehler / Auffaelligkeiten
- Text sagt "delete transport associated personalization" - wohl "delete or transport".

## U20 Mandant 510 (11.12.2026)
11. WD-Anwendung `WD_ANALYZE_CONFIG_COMP` existiert (Paket `SWDP_CONFIGURATION`, "Administration von Component-Konfigurationen").
