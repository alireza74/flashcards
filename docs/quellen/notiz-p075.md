# Notiz P075 Kosten im Frachtbeleg berechnen (11.12.2026)

Quelle: A = S48600 U8 L2 "Calculating Charges in Freight Documents" (`s48600-u8-l2.txt`). U = U20 Mandant 510, 11.12.2026.
Abgrenzung: Vereinbarungsfindung im Detail = P070/P071; hier nur, soweit die Kurslektion es wiederholt.

1. Lernziel der Kurslektion: Transportkosten berechnen. Freight Agreements sind die Basis der Kostenberechnung. (A)
2. Findung der Vereinbarung ueber Organisation, Geschaeftspartner, Gueltigkeit, Preconditions; bei mehreren: Leading Charge Type (Customizing der Kostenart; erste Vereinbarung, in der er berechnet werden kann) oder Prioritaet. (A)
3. Gibt es keine Regel, die eindeutig festlegt, welche Vereinbarung gilt, ist auch manuelle Auswahl moeglich; zusaetzlich automatische Auswahl der minimalen oder maximalen Vereinbarungsposition ueber das Calculation Profile. (A)
4. Calculation Profile = zentrale Stelle fuer die Einstellungen der Kostenberechnung. Beispiele: Datumsart als Basis fuer Rate, Wechselkurs, Vereinbarungsgueltigkeit und Berechnung (z. B. Auftragsdatum, Rechnungsdatum, erwartetes Ende des Hauptlaufs); Ebene der Berechnung (Kopf, Position, Stufe); Findungsregel fuer Vereinbarung und Kalkulationsblatt; Standard-Dimensional-Weight-Profile der Org-Einheit und Condition zu dessen Findung. (A)
5. Customizing: Transportation Management -> Basic Functions -> Charge Calculation -> Basic Settings for Charge Calculation -> Define Calculation Profiles. (A)
6. Charges Profile: der Einkaufsorganisation zugeordnet (Transaktion `PPOME`); buendelt allgemeine Einstellungen der Kostenberechnung, z. B. das Calculation Profile. (A)
7. Kostenberechnung im Frachtbeleg muss in der Customizing-Aktivitaet der jeweiligen Belegart aktiviert sein. (A)
8. Ablauf in der Freight Order: (1) Daten sammeln aus Transaktions-BO (Freight Order, Freight Booking, Service Order, Stage, Item, Container), Konfigurationsobjekten, BRF+-Conditions, Stammdaten, BAdI-Implementierungen; (2) Freight Agreement finden; (3) Kalkulationsblatt in der Vereinbarung finden; (4) Werte je Charge Type berechnen; (5) Protokoll des Laufs; (6) Ergebnis in der Freight Order anzeigen. (A)
9. Simulation im Kurs: Kosten in FO berechnen, manuelle Kosten hinzufuegen, Ergebnis analysieren (Inhalt nicht im Text). (A)
10. Tabelle `/SCMTMS/C_CAPR` (Calculation Profile), Felder u. a. CALC_DATE_TYPE, CALC_LEVEL, RULE184, RULE185, COMMERCIAL_STAGE (Datenelement `/SCMTMS/THROUGH_RATE`), DEF_DIMWT_PROF, DEF_DIMWT_COND (Condition Type `TCM_DMTPRF`), EXCH_RATE_TYPE, DISTR_PROFILE, MULTIPLE_AGREEMENT (Struktur `/SCMTMS/S_TCC_CALC_PROFILE`). (U)
11. Domaene `/SCMTMS/CALC_LEVEL`: 1 Calculation at Header Level, 2 Item Level, 3 Stage Level. (U)
12. Profile in 510: 1909_01 (CALC_DATE_TYPE ORD_DATE), WB_CA_PROF (AES_DATE), YRF_US1 (EET_DATE), ZTCH (leer); alle CALC_LEVEL 1, ohne RULE184, Through Rate, Dim-Weight-Profil, Multiple Agreement. (U)

Nicht aufgenommen (als Karte): Tabelle C_CAPR, CALC_LEVEL, C_FASETP, ENABLE_CHARGE_CALC - schon in P069. Inhalt der Simulation.

13. Datenelemente: RULE184 `/SCMTMS/FAG_RULE184_FDT` = Agreement Determination Rule - BRFplus Standalone; RULE185 `/SCMTMS/TARIFF_RULE185_FDT` = Calculation Sheet Determination Rule - BRFplus Standalone. (U)
14. Domaene `/SCMTMS/CALC_DATE_TYPE`: leer System Date, INV_DATE, ORD_DATE, ESM_DATE/EEM_DATE (Expected Start/End Main Carriage), EST_DATE/EET_DATE (Expected Start/End Complete Carriage), ASM/AEM/AST/AET_DATE (Actual ...), AWBI_DATE Air Waybill Issue Date, AES_DATE Start Date of Order, AEE_DATE End Date of Order. (U)
