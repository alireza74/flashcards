# Notiz P082 Frachtkosten an SD weiterberechnen (11.12.2026)

Quellen: `s4tm3-u5-l3.txt` (S4TM3 U5 L3 billing-freight-cost-to-sd), `hilfe-b7eb.txt` (SAP-Hilfe S/4HANA 2025.002
"Billing of Freight Costs - Integration with Transportation Management", loio b7eb61a4f5414e0cba7b49b2c02e8f4f),
`hilfe-af63.txt` ("Billing the Freight Cost in TM to a Customer in SD", loio af6321d71d82402faf215eb44572b832).

1. Verkaeufer, der die Lieferung selbst verantwortet, hat Transportkosten (z. B. Frachtfuehrer) und kann sie an den Kunden weitergeben. (L3, af63)
2. Ablauf: Kundenauftrag/Lieferung -> TM legt Freight Units an -> Freight Order an Frachtfuehrer -> FO bestimmt Frachtkosten -> Kostenverteilung in der FO nach Lieferpositionen -> verteilte Kosten je Lieferposition in die Faktura. (L3, af63)
3. Integrierte Prozesse: Freight Orders in TM, Preisfindung in SD, Fakturierung in SD. (L3)
4. In der Faktura: Bereich Pricing Elements, Konditionsart mit den Frachtkosten; Betrag = Betrag in der FO unter Cost Distribution > Distribution Items. (L3)
5. Uebernahme ueber Kopiersteuerung Lieferung -> Faktura mit der FO als Quelle; Pfad SD > Billing > Billing Documents > Maintain Copying Control for Billing Documents. (L3)
6. In der Kopiersteuerung muss die Preisquelle (price source) fuer die Belegarten auf `I` (order / freight order) stehen. (b7eb)
7. Kalkulationsschema braucht eine Konditionsart mit Konditionsfunktion `FCTM`; Pfad SD > Basic Functions > Pricing Control > Define Condition Types; Zuordnung zum Schema: Define and Assign Pricing Procedures. (L3, b7eb)
8. Konditionsart-Werte laut Hilfe: Konditionsklasse A (Discount or Surcharge), Rechenregel B (Fixed Amount), Konditionstyp F (Freight), Plus/Minus A (Positive), Konditionsfunktion FCTM (Freight Costs fr. TM), Positionskondition, Loeschen, Betrag/Prozent angehakt. (b7eb)
9. Danach Kalkulationsschemaermittlung (Set Pricing Procedure Determination) so einstellen, dass das neue Schema genutzt wird. (b7eb)
10. Einschraenkungen: SD muss mit internem TM integriert sein; Frachtkosten nur, wenn es fuer die Lieferung genau eine Freight Order gibt und die FO nur eine Waehrung fuer die Kostenberechnung hat. (L3, af63)
11. Beispiel (af63): FO mit zwei Lieferungen (Produkt 1: 2250 kg, Lieferung 81000100/10; Produkt 2: 2750 kg, 81000900/10). Kosten: Base freight 1000 (Root), Fuel surcharge 250 (Root), Packaging 50 (Produkt 1), 100 (Produkt 2), gesamt 1400 USD.
12. Verteilung nach Bruttogewicht: Lieferung 1 = 450 + 112,50 + 50 = 612,50 USD; Lieferung 2 = 550 + 137,50 + 100 = 787,50 USD. Packaging direkt zugeordnet (Aufloesungsbasis Produkt). Faktura uebernimmt 612,50 und 787,50.
13. Typischer Fall: Kaeufer die vom Verkaeufer bezahlten Frachtkosten zurueckbelasten. (b7eb)

U20 Mandant 510 (11.12.2026):
14. T685A: KAPPL V, KSCHL ZTMF, KOAID A, KRECH B, KNTYP F, PURP FCTM (einzige Konditionsart mit FCTM).
15. Feld T685A-PURP, Datenelement CRM_COND_PURPOSE "Condition Function" (auch PRCT_COND_PURPOSE, Domaene PRC_COND_PURPOSE).
