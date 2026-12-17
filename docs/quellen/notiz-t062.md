# Notiz T062 PPF in TM: Grundlagen

Kurs S4TM6 nicht oeffentlich. Quellen: EG = Enhancement Guide TM 9.x Kap. 7 Einleitung und 7.4.1 (eg.txt Z. 12120-12147, 13107-13227);
P = notiz-p056 (Kurse S48600 U7 L4, S4TM2 U8 L4, U20 vom 10.12.2026); T30 = notiz-t030. U20 am 11.12.2026 nicht erreichbar.

1. EG 7: TM nutzt Output Management zum Drucken, Faxen, Mailen von Belegen (z. B. Forwarding Instructions, Air Waybills). Standardformulare sind PDF-basiert (SAP Interactive Forms), in Transaktion SFP unter /SCMTMS/*. Daten liefert eine Druckklasse an eine Formularschnittstelle; Layout mit Adobe LiveCycle Designer.
2. EG 7: TM nutzt einen Output Management Adapter fuer BOPF-BOs, um Ausgaben zu automatisieren (automatisch im Backend oder manuell im Frontend); der Adapter nutzt PPF zum Erzeugen und Verarbeiten. Output Management auch fuer A2A, B2B, NetWeaver Alert, Workflow Task.
3. EG 7.4.1: Output Management auch fuer Alerting bei Geschaeftsereignissen, Workflow Items, A2A/B2B, BI Data Upload, Events an SAP Event Management.
4. EG 7.4.1: Output Management Adapter wurde in SAP_BS_FND (Business Suite Foundation) entwickelt; ermoeglicht Ausgabe fuer einen BO-Knoten eines BOPF-BOs (z. B. /SCMTMS/TRQ); verbindet PPF mit einzelnen BO-Knoten und erlaubt knotenspezifische Zuordnung von PPF-Aktionsprofilen.
5. EG 7.4.1: PPF ermoeglicht generische Ausfuehrung von Funktionen/Prozessen mit einheitlicher Schnittstelle zu Aktionen. Aktionen = Geschaeftsaufgaben; koennen Druck/Fax/Mail ausloesen, allgemein jeden Methodenaufruf (z. B. A2A/B2B-Nachrichten).
6. EG 7.4.1: Aktionen werden in Action Profiles gesammelt; manuell ausfuehrbar (z. B. aus dem BO-UI) oder abhaengig vom Belegingehalt automatisch im Backend; Schedule- und Start-Conditions bestimmen, warum und wann.
7. EG 7.4.1: Die Anwendung (TM) kommuniziert ueber den Output Management Adapter mit PPF. PPF braucht anwendungsspezifische Daten, die ueber BAdIs uebergeben werden, die die Anwendung implementieren muss.
8. EG 7.4.1: Alle relevanten PPF-Exits auf Aktionsebene sind fest mit Methoden der Agent Class (BO Service Class) verbunden, die im Output-Management-Customizing angegeben wird. Jede Agent Class erbt von /BOFU/CL_PPF_SERV_FOR_BO; die Anwendung redefiniert Methoden und ergaenzt eigene.
9. EG 7.4.1: Logik in ABAP oder per BRF+-Conditions; Oberklasse hat Methodenpaare mit Suffix _BY_ABAP und _BY_FDT (FDT = alter Name von BRF+, Formula and Derivation Tool).
10. EG 7.4.1 Action Profile Determination: Mehrere Aktionsprofile je BO-Knoten zuordenbar (Adapter-Customizing und Anwendung); zur Laufzeit braucht PPF genau ein endgueltiges Profil (Beispiel Speditionsauftrag Strasse vs. Luft/See). Methode GET_PROFILES redefinieren.
11. EG 7.4.1 Printer Determination Reihenfolge: (1) BAdI PRINTER_DETERM_PPF durch Redefinition der Agent-Class-Methode DETERMINE_PRINTER_BY_ABAP (oder _BY_FDT) [EG schreibt einmal "DETETMINE"]; (2) statischer Drucker in den Processing Details der Condition-Konfiguration einer PPF-Aktion; (3) Drucker in den Benutzereinstellungen.
12. EG 7.4.1 Partner/Sprache: Aktion in der Action Definition als partnerabhaengig markieren, Partnerrolle angeben; Abgleich mit Rolle im Beleg ueber GET_DOCUMENT_PARTNERS. Andere Sprache fuer externe Kommunikation: GET_LANGUAGE_FOR_EXT_COMM bzw. GET_LANGU_4_EXT_COMM_BY_ABAP.
13. EG 7.4.1: Ausgaben in zwei Schritten: (1) relevante Aktionen werden erzeugt; erfuellte Schedule Condition -> Aktion fuer manuelle oder automatische Ausfuehrung eingeplant; (2) erzeugte Aktion wird ausgefuehrt, wenn die Start Condition erfuellt ist.
14. P Fakt 11: Filterwerte Einplanbedingung /BOFU/EVAL_SCHEDULE_CONDITION, Startbedingung /BOFU/EVAL_START_CONDITION; rufen Methode der Agentenklasse.
15. P Fakt 13-14: U20 PPFTCONDE Aktionsprofile (Applikation /SCMTMS/TRANSPORTATION, Kontextklasse /BOFU/CL_PPF_CONTEXT); PPFTTTCU Aktionsdefinitionen, DSPTCHTIME 1 Selektionsreport, 3 sofort, 4 beim Sichern.
16. P Fakt 5: PPF-Aktionen verarbeiten nur bereits gesicherte Daten.
17. T30 Fakt 11: Checkpoint-Gruppe /SCMTMS/TOR_PPF_DEBUG "Debug checkpoint group for TOR PPF".

Nicht aufgenommen: Namen der PPF-BAdIs ausser PRINTER_DETERM_PPF; genaue Schreibweise DETERMINE_PRINTER_BY_ABAP nicht in U20 geprueft (EG uneinheitlich); Customizing des Adapters (EG 7.4.4, T064); Anlegen von Profil/Definition/Bedingungen (EG 7.4.2-3, T063).
