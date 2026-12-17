# Notiz P070 Vereinbarungsfindung und Berechnungsregeln 1 (11.12.2026)

Quelle: K = s4tm3-u3-l2.txt (S4TM3 U3 L2 "Determining Agreements and Charge Calculation Rules"), Inhalt ab Z. 66; hier Teil 1
(bis "BRFplus Preconditions in Calculation Sheets"). Teil 2 ab "Agreement Determination" = P071 (andere Sitzung), nicht wiederholen.

1. Kostenberechnung in der Freight Order, Schritte: Daten sammeln aus Transaktionsobjekten (Freight Order, Freight Booking, Service Order, Stage, Item, Container), Konfigurationsobjekten, BRF+-Conditions, Stammdaten, BAdI-Implementierungen; Freight Agreement ermitteln; Werte jedes Charge Type im Calculation Sheet berechnen; Log des Laufs halten; Ergebnis in der Freight Order anzeigen. (K)
2. Ermittlung des Frachtsatzes: 1) aus der Kalkulationsblattposition Calculation Base und Rate Table; 2) zu den Dimensionen (Skalen) der Ratentabelle die logistischen Daten; 3) aus dem Calculation Profile die Basis fuer das Berechnungsdatum; 4) passender Ratentabellensatz, dann Calculation Rule; 5) Betrag berechnen. (K)
3. Transportzone ueber Zonenhierarchie: Raten muessen nicht fuer alle Werte gepflegt sein, sondern auf passender Ebene; System geht in der Hierarchie nach oben, bis es eine Rate findet. (K)
4. Vorbedingungen fuer Vereinbarungspositionen (= Calculation Sheets in der Agreement): zwei Wege - Built-in Preconditions und BRFplus Preconditions. (K)
5. BRFplus-Condition oder BAdI prueft, ob ein Calculation Sheet im Geschaeftskontext verarbeitet wird; Ergebnis true/false; true -> Calculation Sheet wird beruecksichtigt. (K)
6. Built-in Preconditions in Agreement Items: Trade Lanes (Quellort, Quellzone, Zielort, Zielzone, Mode of Transport, Means of Transport); Partners (Business Partner); Item Precondition (bis zu sieben vordefinierte Bedingungen); jeweils Position aktivieren/deaktivieren. (K)
7. Item Preconditions: CONSL_TYPE (Air Waybill Type), CONT_BASIS (Contract Basis), MOT (Transportation Mode), MOVEM_TYPE (Movement Type), SERVICE_LV (Service Level), SHIPMENT (Shipping Type), STAGE_CAT (Stage Category). (K)
8. BRFplus-Vorbedingung in Agreement Items: Condition Type TCM_PRECON, der Agreement-Position zugeordnet; Feld Precondition Rule im Reiter Precondition der Positionsdetails der Agreement. (K)
9. Vorbedingungen im Calculation Sheet: Built-in (vordefinierte Parameter) oder BRF+-Precondition/BAdI. (K)
10. Built-in im Calculation Sheet: Trade Lanes (wie oben, Kostenzeile aktivieren/deaktivieren); Service (Service Level); Business Partner. (K)
11. BRFplus/BAdI im Calculation Sheet: prueft, ob eine Kalkulationsblattposition verarbeitet wird; true -> beruecksichtigt; Pflege auf Ebene der Kostenposition im Reiter Precondition. (K)

U20 Mandant 510 (11.12.2026, Nachtrag):
12. /SCMTMS/C_CONDTT: TCM_PRECON = "Vorbedingung Kostenberechnung"; weitere TCM-Condition-Types: TCM_FAGDET, TCM_FAGDEX, TCM_TCCS_DET, TCM_RATE, TCM_GROUP, TCM_AMNTFR, TCM_CALC, TCM_DMTPRF. (U20)
