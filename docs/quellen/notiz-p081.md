# Notiz P081 Kostenverteilung 2, Kosten im Abrechnungsbeleg (11.12.2026)

Quellen: `s4tm3-u5-l1.txt` (S4TM3 U5 L1 distributing-freight-costs-1, ab "Customer-specific Cost Distribution Settings"; Teil davor = P080),
`s4tm3-u5-l2.txt` (S4TM3 U5 L2 understanding-freight-costs-in-settlement-documents).

L1 (Rest):
1. BAdIs passen TM an eigene Anforderungen der Kostenverteilung an.
2. `/SCMTMS/TCD_DISTRIB_RULE` (Cost distribution rule): Verteilregel des Profils je Charge Type ueberschreiben (z. B. Bruttovolumen statt Bruttogewicht fuer eine Charge Type); eigene Regel fuer beliebiges Mengenfeld.
3. `/SCMTMS/TCD_DIST_RULE_HIE_LVLS`: je Ebene der hierarchischen Verteilung eine andere Regel (z. B. Trailer, Packstuecke, Produkte).
4. `/SCMTMS/TCD_UNALLOC_CE` (Exclusion of charge lines): Kostenzeilen von der Verteilung ausnehmen; sie bleiben "unallocated"; Aufruf vor der Verteillogik.
5. (nur Kurs, in U20 nicht vorhanden, s. 28) `/SCMTMS/TCD_UNASSIGN_DI` (Exclusion of items): Verteilpositionen ausnehmen; deren Kosten gehen auf die uebrigen Verteilpositionen des Belegs.
6. BAdI-Pfad: Transportation Management > Business Add-Ins (BAdIs) for Transportation Management > Basic Functions > Cost Distribution.
7. Customizing "Assign Transportation Charge Types to Condition Types": TM Charge Type -> MM-Konditionsart; noetig im Shipper-Szenario, wenn die Kostenverteilung mit der FSD zur SAP-Auftragsposition aktiv ist; S/4HANA nutzt die Zuordnung beim Settlement-Management-Beleg fuer die Buchung in Financials.
   Pfad: TM > Settlement > Freight Settlement > Integration for Settlement Posting > Mapping for Cost Distribution > Assign Transportation Charge Types to Condition Types.
8. Settlement Document Types steuern die Verarbeitung von Settlement-Belegen (Rechnungen, Gut-/Lastschriften, Stornobelege).
9. Belegart 1600 "Cost Distribution" = generische Belegart fuer Frachtkostenbuchung; Storno/Ruecknahme mit Belegart 1601.
10. Abschnitt "Control of Account Determination": Kalkulationsschema (MM-Kontenfindung) und Verrechnungskontierung.
11. Pfad Belegarten: Logistics - General > Settlement Management > Settlement Documents > All Document Types.
12. Settlement Process Type 1600 "Cost Distribution on G/L accounts - TM": Buchung der Frachtkosten auf Sachkonten; Belegart 1600 zugeordnet. Fuer ausgehende Frachtkosten. Pfad: Logistics - General > Settlement Management > Settlement Process > Define Settlement Process Types.
13. "Basic Settings for Creation of Settlement Management Documents": steuert die Frachtkostenbuchung ueber Settlement-Belege je Referenzbeleg und Use Case. Belegart und Prozessart muessen angegeben werden; eingetragene Kalkulationsschemata uebersteuern die Schemafindung. Manche Schluessel setzt BAdI "Determine Fields That Control Settlement Management Document Creation".
    Pfad: TM > Settlement > Freight Settlement > Integration for Settlement Posting > Mapping for Cost Distribution > Posting Using Settlement Management > Basic Settings for Creation of Settlement Management Documents.
14. Felder: Reference Document Category (direkter S/4-Bezug der FO/FB, z. B. Kundenauftrag), Posting Type (Standard leer), Use Case Type, Condition Application (Standard Purchase), Document Category, Settlement Process Type / Settlement Document Type.
15. Use Case Type 30 = Freight Cost Posting on Material Account; 31 = Freight Cost Posting on G/L Account (Aufwand).
16. Document Category: "Settlement" -> Sachkonto (ausgehend); "Invoice" -> Bewertung Material (eingehend).
17. Beispiel: Anlieferung -> Use Case 30, Belegart 1600.
18. Voraussetzung: Grundeinstellungen in LO, MM, FI/CO; enge Abstimmung mit der Finanzabteilung; SAP liefert BAdIs fuer Integration und Buchung.

L2:
19. Zwei Stufen der S/4-Integration: eingehend Kosten als "Bezugsnebenkosten" (delivery costs) des Materials in die Materialbewertung; ausgehend Kosten auf Kundenauftrag/CO-PA/CO-Objekt.
20. Beispiel FO mit 3 Charge Codes: Basic Freight 5000 USD, BAF 500 USD, CAF -125 USD; Lieferungen 5000/10000/7000 kg, gesamt 22000 kg; Verteilung je Charge Type nach Gewicht.
21. Rechnung: Anteil am Gesamtgewicht, dann Anteil x Kosten. Lieferung 1: 22,7 %, Basic 1135,00, BAF 113,50, CAF -28,38. Lieferung 2: 45,5 %, 2275,00 / 227,50 / -56,88. Lieferung 3: 31,8 %, 1590,00 / 159,00 / -39,75.
22. Ausgehend entstehen Beleg in FI (Sachkonto), CO-Beleg (Kostenstelle), Ergebnisrechnung.
23. Pruefen: Service Entry Sheet der Bestellung (Schritt 6a) fuer Frachtkosten; Settlement-Management-Beleg fuer verteilte Betraege (6b).
24. Fiori: Settlement > Display Cost Distribution Documents, Backend-Transaktion `WLFLTM2`; Eingabe FSD-ID; Bild "Overview of Freight Cost Allocation Documents"; Reiter Basic Data, Flexible Overview.
25. Ausgehend: CO-PA-Ergebnisobjekt zeigt verteilte Kosten je Kundenauftragsposition und Kunde (Erloes zu Transportkosten).
26. Eingehend: Kosten in Materialbewertung; `MM03` > Sicht Accounting 1 (Werk) > Knopf "Mat. Price Analysis" zeigt Bestands- und Preisentwicklung inkl. verteilter Frachtkosten.

U20 Mandant 510 (11.12.2026):
27. ENHS/XB im Paket /SCMTMS/CHARGE_DISTRIBUTION: /SCMTMS/TCD_DISTRIB_RULE "Kostenverteilungsregel", /SCMTMS/TCD_DIST_RULE_HIE_LVLS "Verteilungregel fuer Positionen auf gleicher Ebene einer Hierarchie", /SCMTMS/TCD_UNALLOC_CE "Zuordnung von Kostenzeilen aufheben", /SCMTMS/TCD_UPDATE_DI "Verteilungspositionen aktualisieren".
28. /SCMTMS/TCD_UNASSIGN_DI (Fakt 5, Kurs) existiert in U20 nicht (TADIR-Lookup leer). Zweck von /SCMTMS/TCD_UPDATE_DI nicht geprueft.
29. TMFKT (EN): LFART 1600 "Cost Distribution - TM", 1601 "Cost Distribution Reversal -TM".
30. TSTCT: WLFLTM2 "Overview Freight Cost Distribution", Paket WZRE_EXTERNAL_POSTING.
31. Nachpruefung: Interface /SCMTMS/IF_TCD_UPDATE_DI "Interface for BAdI: /SCMTMS/TCD_UNASSIGN_DI", Methode UNASSIGN_DI (IMPORTING IT_DISTR_ITEM, IS_DISTR_ROOT, IT_TCD_COMM_ROOT; CHANGING CT_INVALID_DI_KEY /BOBF/T_FRW_KEY). Damit Fakt 5 = BAdI /SCMTMS/TCD_UPDATE_DI (Kursname veraltet/abweichend).
32. Domaene WLF_USE_CASE_TYPE (und WLF_FCADOC_USE_CASE_TYPE): 30 "Freight Cost Distribution on Material Account", 31 "Freight Cost Distribution on G/L Account".
33. Prozessart 1600 nicht gefunden: WLF_C_PROCTYPET (EN) hat nur 0C, 0CP, 0P, 0R, 0S. Ablage der Settlement Process Types offen.
