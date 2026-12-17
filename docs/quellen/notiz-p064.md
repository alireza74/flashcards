# Notiz P064 Kostenarten (Charge Types) (11.12.2026)

Quellen: E = s4tm3-u2-l3.txt (S4TM3 U2 L3 "Configuring Charge Types"); C = s48600-u8-l1.txt (S48600 U8 L1, Abschnitt Charge Types).
U20 beim Bau nicht erreichbar; Nachtrag U20 510 unten.

1. Charge Type = Klassifizierung einer Kostenzeile; wichtig dafuer, wie das System die Kosten der Zeile berechnet, z. B. Grundfracht (base rate), Zuschlag, Rabatt. Ergebnis positiv oder negativ; Betrag oder Prozentwert moeglich. (E)
2. Charge Types gruppierbar in Charge Categories; brauchbare Codeliste UN/EDIFACT 5237. Alle drei (Type, Category, Subcategory) frei definierbar im Customizing. Subcategories feiner als Categories; Beispiel Codeliste aus UN/EDIFACT Recommendation 23 "Freight Cost Code (FCC)". (E)
3. Pfade: ... Charge Calculation > Basic Settings > Define Charge Categories; > Define Charge Subcategories; > Define Charge Types (alle unter Transportation Management > Basic Functions). (E)
4. Category und Subcategory werden im Charge-Type-Customizing zugeordnet; dienen zur Findung der SD-Konditionsart bei der Fakturierung bzw. MM-Leistungsstamm/Leistungsnummer (activity number) bei der Abrechnung. (E) S48600: zur Findung des Service-Materials in der Abrechnung. (C)
5. Define Charge Types: Charge Types, die man Calculation Sheets und Rate Tables zuordnet; dort bestimmen sie die Berechnung der Zeile. (E)
6. Einstellungen: positiv/negativ; absolut oder Prozent; bei jeder Zuordnung absolut/Prozent festlegen; Category und Subcategory; Steuer-Kennzeichen; Rundung (ob und wie); Default Calculation Base (nicht bei jeder Calculation-Sheet-Zeile neu); Leading Charge Type (muss Wert haben, damit Kosten berechnet werden koennen); inaktiv (keine neuen Calculation Sheets/Rate Tables); Transportation Mode Category (in Calculation Sheet nur Charge Types mit gleicher TrM Category wie das Agreement oder ohne); Beschreibung mehrsprachig; weitere Werte fuer Luftfracht bzw. Forwarding-Charges. (E)
7. Mapping in S/4: Pricing-Konditionsarten in SD (Kundenfakturierung), Service Activities in MM (Frachtfuehrerrechnung). (E)
8. Beispiele Charge Types: Haul, BAF, FSC (siehe P061, Quelle s4tm3-u2-l1). (B: s4tm3-u2-l1.txt)

U20 510 (11.12.2026, Nachtrag):
9. Charge Types in /SCMTMS/C_TCET (Charge Element Type), Schluessel TCET084; Felder u. a. TCCLASS037 (Subcategory), CHRGCATCD021_I (Category), SIGN_INDICATOR, VALUE_INDICATOR, TAX_INDICATOR, CALC_BASE, LEAD_CHRG_TYPE, MOT_CAT, INACT_TCET_IND, ROUND_RULE_C (Fremdschluessel /SCMTMS/C_RNDPRF). Categories /SCMTMS/C_TCCAT, Subcategories /SCMTMS/C_TCCLS. (U)
10. SIGN_INDICATOR: + positiv, - negativ, leer positiv oder negativ. VALUE_INDICATOR: A absolut, P Prozent, leer absolut oder Prozent. Beispiele: BAF (+, A), CAF (+, P), BASISFRACHT (Subcategory 910000, Category 904, A). (U)
