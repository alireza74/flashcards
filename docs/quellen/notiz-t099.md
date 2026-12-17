# Faktennotiz T099 Erweiterungsstrategie (11.12.2026)

Nur aus vorhandenen Lektionen (keine neue Quelle; Kurs S4TM6 nicht verfuegbar). Jede Zeile = Aussage aus der genannten Lektion.

1. T055: BAdI = geplante Erweiterbarkeit; eigenes Verhalten zusaetzlich zum oder anstelle des Standards an festem Einstiegspunkt.
   Vor neuer Implementierung in BADI_IMPL pruefen, ob es schon eine Kundenimplementierung gibt. IMG "Business Add-Ins (BAdIs) for TM", SE18.
2. T071: Implizite Erweiterungen veraendern Standardcode; manchmal einziger Weg (z. B. Typ-/Datendefinition ergaenzen); sonst empfiehlt
   SAP BAdIs (definierte Schnittstelle). Risiken: Signaturaenderung, Enhancement-SPAU nach Updates, kopierter Code in Overwrite bekommt
   keine Korrekturen.
3. T043: Enhancement Workbench /BOBF/CUST_UI: Subknoten, Actions/Action-Erweiterungen, Determinations, Consistency-/Action-Validations,
   Queries, eigene BOs. Erweiterbar nur, was SAP als erweiterbar deklariert (Feld EXTENDIBLE). Enhancement Object = Container, kein Ersatz.
4. T070/T045: persistentes Feld per Append am Extension Include (z. B. /SCMTMS/INCL_EEW_TOR_ROOT). T046: transientes Feld nur zur Laufzeit.
5. T070/T052: Enhancement-Determinations laufen nach allen Standard-Determinations.
6. T070/T049/T050: vor Standard-Action pruefen = Action Validation; danach Logik = Post-Action-Enhancement.
7. T057: Conditions als Filter und zur automatischen Entscheidung (Eingabe -> Ausgabe Boolean/Wert/Werte), z. B. FUB-Regel-Findung;
   eigene Condition Types und DADs moeglich.
8. T065: Process Controller beschreibt einen Prozess als Methodenfolge (Strategy); Kunden koennen eigene Methoden in Standardstrategien
   einbauen. T070/T066: Save Strategy am FO-Typ fuer Folgefunktionen beim Sichern.
9. T068/T069 (SAP-Hilfe "Change Controller"): prueft, ob Belege sich geaendert haben, und wie das System reagieren soll.
10. T077: UI: einfache Erweiterungen ohne Coding im Component Customizing; komplexere mit Code, z. B. Exit-Klassen (T076);
    Standardkonfiguration bleibt unberuehrt; Erweiterungen loeschbar.
11. T088 Queries erweitern; T089/T090 POWL; T091/T092 Druckformulare; T093 Webservices im eigenen Enhancement-Namespace,
    modifikationsfrei.
12. T094: Integrationsdaten anpassen ueber BAdIs der Logistikintegration (BADI_LOGINT_CHG_TTRQ + BADI_LI_UH_MAP zusammen).
13. T097: neue Calculation Base: Include /SCMTMS/INCL_EEW_TCC_CB, Customizing, optional BAdI /SCMTMS/TCC_BO_DATA_ACCESS.
14. T098: Gantt: JavaScript nicht erweiterbar; TOR-Extension-Field automatisch in /SCMTMS/S_GNT_ORDER.

Nicht aufgenommen: allgemeine Rangfolge der Techniken (in keiner vorhandenen Quelle so belegt, ausser "BAdI vor impliziter Erweiterung").
