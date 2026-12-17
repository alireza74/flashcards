# Notiz P069 Customizing der Kostenberechnung (11.12.2026)

Quelle: K = s4tm3-u3-l1.txt (S4TM3 U3 L1 "Configuring Charge Calculation"), Inhalt ab Z. 66.

1. Calculation Profile = zentrale Stelle fuer die Einstellungen der Transportkostenberechnung. (K)
2. Beispiele im Calculation Profile: Datumsart als Basis fuer Rate, Wechselkurs, Gueltigkeit der Agreement (z. B. Auftragsdatum, Rechnungsdatum, erwartetes Ende des Hauptlaufs); Ebene der Berechnung (Kopf, Position, Stage); Findungsregel fuer Agreement und Calculation Sheet; Through Rate (eine Rate fuer mehrere Stages); Default Dimensional Weight Profile und Condition zu dessen Findung; Datenquelle (Actual Route, Ordered Route, beides). (K)
3. Customizing: Transportation Management -> Basic Functions -> Charge Calculation -> Basic Settings -> Define Calculation Profiles. (K)
4. Charges Profile an der Purchasing Organization (Transaktion PPOCE) aktiviert die Kostenberechnung; buendelt Calculation Profile, Freight Settlement Profile, Cost Distribution Profile, Hauswaehrung der Belege. (K)
5. Charges Profile anlegen: Customizing Define Charges Profile; dort Calculation Profile zuordnen, das damit automatisch der Org-Einheit zugeordnet wird, der das Charges Profile zugeordnet ist. Pfad: TM -> Basic Functions -> Charge Calculation -> Basic Settings -> Define Charges Profiles. (K)
6. Fuer Kostenberechnung auf der Einkaufsseite (Freight Order, Freight Booking) muss ein Purchasing Calculation Profile fuer die Purchasing Organization gepflegt sein. (K)
7. Forwarding House: Sales- und Purchase-Calculation-Profile pflegen; je nach Szenario dasselbe Profil fuer beide moeglich. (K)
8. Calculation Profile auch an BP-Rollen: Sold-to Party, Ship-to Party, Carrier, Vendor; Fiori Master Data -> Define Business Partner, Reiter Vendor/Transportation Purch. Org. Data der BP-Rolle; auch Transaktion BP. (K)
9. Profil an Org-Einheit und BP-Rolle -> nur das der BP-Rolle gilt. Nur an Org-Einheit moeglich, nur an BP nicht moeglich. (K)
10. Freight Order Type: Enable Charge Calculation muss gesetzt sein, damit das System Kosten berechnet; manuelle Frachtkosten sind auch ohne diese Einstellung moeglich. (K)
11. Freight Order Type: Calculate Charge After Each Save (Sicherungsstrategie): Kostenberechnung nach jedem Sichern; kann ein Pflicht-Charge-Type nicht ermittelt werden oder fehlt er, kann die Freight Order nicht gesichert werden. (K)
12. In der Freight Order weitere Einstellungen wie Track Changes und Default Charges View (gruppiert/ungruppiert). (K)
13. Pfad: TM -> Freight Order Management -> Freight Order -> Define Freight Order Types; gleiche Einstellungen auch in Freight Booking Types und Service Order Types. (K)

Bezug: T066 kennt CALCULATE_CHARGES als Standard-Methode in /SCMTMS/CL_CREATE_SAVE_METHODS (Pool TOR_SAVE) - nicht in P069 aufnehmen (Spur T).
Nicht aufgenommen: Satz "the system also allows the quoted price of awarded freight quotations to be updated" (Bezug unklar).

U20 Mandant 510 (11.12.2026, Nachtrag):
14. Calculation Profile = Tabelle /SCMTMS/C_CAPR (Datenelement /SCMTMS/CALC_PROFILE_ID "Berechnungsprofil"); Felder u. a. CALC_LEVEL, CALC_DATE_TYPE, EXCHRATE_DATE_TYPE, COMMERCIAL_STAGE (Datenelement /SCMTMS/THROUGH_RATE), MULTIPLE_AGREEMENT, DATA_SRC, DEF_DIMWT_PROF, DEF_DIMWT_COND. (U20 DD03L)
15. Charges Profile = Tabelle /SCMTMS/C_FASETP (Datenelement /SCMTMS/PROFILE_ID_CHG_GEN "Kostenprofil"); Felder u. a. CALC_PROFILE, PURCH_CALC_PROF, FCP (Abrechnungsprofil), PURCH_FCP, DISTR_PROFILE, LOCAL_CURRENCY. (U20 DD03L, DD04T)
16. CALC_LEVEL Festwerte: 1 Kopfebene, 2 Positionsebene, 3 Abschnittsebene; DATA_SRC: leer Istroute, 1 Gewuenschte Route, 2 Istroute und gewuenschte Route. Beispiele in 510: Profile 1909_01 (ORD_DATE), WB_CA_PROF (AES_DATE), YRF_US1 (EET_DATE). (U20)
17. Freight Order Type /SCMTMS/C_TORTY Feld ENABLE_CHARGE_CALC (X Relevant fuer Kostenberechnung, leer nicht relevant); daneben ENABLE_INT_CHARGE_CALC. Sicherungsstrategie = Feld SAVE_STRAT (siehe notiz-t066). (U20)
18. Sicherungsstrategie CALC_CHARG (Service TOR_SAVE): Text D "Kosten jedesmal nach dem Sichern berechnen", E "Calculate Charges after each Save"; Methode CALCCHARG, Sequenz 10 (/SCTM/STRATHDT, /SCTM/STRATM). In 510 kein FO-Typ mit SAVE_STRAT = CALC_CHARG. (U20)
19. /SCMTMS/C_CAPR enthaelt neben den Berechnungsfeldern auch FCP, PURCH_FCP, DISTR_PROFILE, LOCAL_CURRENCY; /SCMTMS/C_FASETP hat dieselben Felder plus CALC_PROFILE und PURCH_CALC_PROF. Warum C_CAPR diese Felder hat, ist nicht belegt. (U20 DD03L)
