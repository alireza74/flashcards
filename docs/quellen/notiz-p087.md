# Notiz P087 Embedded LSP-Prozess (11.12.2026)

Quelle: `s4tm3-u7-l1.txt` (S4TM3 U7 L1 understanding-the-embedded-lsp-process). Forwarding House (P007), Internal Agreement (P068), Calculation Profiles Forwarding House (P069): schon vorhanden.
Hinweis: Lehrplan nennt "(Forwarding Order)"; die Kurslektion behandelt die Forwarding Order nicht, nur interne Abrechnung.

1. Gruende fuer Konsolidierung von Transport/Logistik im Konzern: strategisch (bessere Sicht auf Transportkosten ueber Geschaeftsbereiche, vollstaendige Sicht auf Transportbedarf), Konsolidierung (mehr Volumen fuer bessere Raten, zentrale Abwicklung von Waren und Logistik), Standardisierung (Tracking und Tracing ueber Gesellschaften, Belegabwicklung und -gestaltung ueber Gesellschaften).
2. Embedded LSP: Organisationseinheiten uebernehmen die Logistik fuer den Konzern; entweder eigene Einheiten nur fuer Transport, oder Einheiten, die Transport fuer sich und andere Einheiten machen.
3. Diese Einheiten rechnen mit Carriern fuer ausgelagerte Transporte ab und mit internen Einheiten (berechnen ihnen die Transportleistung); externe und interne Finanzberichterstattung (Bilanz, GuV, Management Accounting) muss unterstuetzt werden.
4. Modell 1: exklusive Logistik/Transport mit eigenem Buchungskreis, eine Einheit fuer die Logistik des Konzerns.
5. Modell 2: wie Modell 1, zusaetzlich externe Auftraege (dient auch externen Firmen).
6. Modell 3: eine Einheit nimmt am Kerngeschaeft des Konzerns teil und kuemmert sich zusaetzlich um die Logistik des Konzerns.
7. Begriffe: Group company = finanziell und rechtlich selbstaendiges Organisationszentrum, nicht an Ort gebunden, handelsrechtlich registriert. Company Code = kleinste Einheit mit vollstaendiger, in sich geschlossener Buchhaltung fuer externes Reporting. Beispiel SAT mit SAT 1, SAT 2, SAT 3 (internes LSP); EXT = externe Firma, die SAT3 in Modell 2 als Dienstleister nutzt.
8. Beispiel Modell 3: C1 produziert und transportiert fuer C2 und C3; C2/C3 interne Verladergesellschaften, kaufen Transport bei C1; C1 wirkt als Forwarding House, kauft beim LSP ein und verkauft an C2/C3.
9. TM legt OTR oder DTR je Kundenauftrag/Lieferung an (SD in externem S/4HANA oder ERP); C1 legt Freight Order fuer die OTR/DTR an mit sich selbst als Purchasing Organization und sendet sie an den LSP.
10. LSP holt ab, liefert an mehrere nahe Ziele, schickt Rechnung fuer die FO an C1; C1 zahlt; C1 holt die Kosten ueber die interne Abrechnung (internal settlement) von C2 und C3 zurueck.
11. Group Logistics: C1 kann interne Abrechnungsbelege anlegen und buchen, wenn der Lebenszyklusstatus der Freight Order In Execution ist.
12. Voraussetzung: Integration von Auftraegen aus SD oder MM und Lieferungen aus LE (externes S/4HANA oder ERP) mit TM.
13. Voraussetzungen/Konfiguration (Liste): internal settlement document type; shipping type; transportation modes je stage type; stage profile; OTR type; freight settlement document type; freight order type; settlement profiles fuer forwarding und freight settlement; Organisationsdaten; Business Partner der Organisation zuordnen; calculation profile; cost distribution methods; cost distribution profiles; settlement profiles, calculation profile und distribution profile dem Charges Profile der Organisationseinheit zuordnen.
14. Schritt: Settlement Profile und Calculation Profile der Organisationseinheit zuordnen: Transportation Management > Basic Functions > Charge Calculation > Basic Settings > Define Charges Profiles.
15. Schritt: internal settlement document type: Transportation Management > Settlement > Forwarding Settlement > Define Forwarding Settlement Document Types.
16. Schritt: Internal Agreement: Fiori Contract Management > Create Internal Agreement.
17. Schritt: FO- oder FB-Art fuer Kostenverteilung aktivieren: Transportation Management > Freight Order Management > Define Freight Order Types.
18. Schritt: Purchasing Organization der FO/FB, die die Stufe ausfuehrt, als Forwarding House: PPOME > Purchase Organization > Tab Org. Data > Feld Org. Unit Function: Forwarding House.
19. Diese Schritte gelten fuer intracompany und intercompany settlement.
20. Standard: TM legt Intercompany-Abrechnungsbeleg an, wenn Organisationen zu verschiedenen Buchungskreisen gehoeren. Intracompany: Checkbox Intracompany Settlement im Tab Org. Data der Organisation (PPOME).
21. SD-Integration der Forwarding Settlement, Intercompany-Prozess und LSP-Kostenverteilung: in LSP-Kursen, nicht in dieser Lektion.
