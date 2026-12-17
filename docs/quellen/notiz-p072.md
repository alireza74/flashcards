# Notiz P072 Sonderkosten 1 (11.12.2026)

Quelle: A = S4TM3 U3 L3 "Understanding Special Charges" (`s4tm3-u3-l3.txt`, Z. 73-125: Wildcard, Zonen, Charge Levels, Through Rates, Fuel Surcharge).
Teil 2 (Calculation Methods, Event-Based Charges) = P073. U20 510 spaeter in der Sitzung geprueft (siehe unten).

1. Lernziele der Kurslektion: Wildcard-Suche, Charge Levels und Through Rates, Calculation Methods, Event-Based Charge Calculation. (A Z. 68-72)
2. Shipper haben Ratenvereinbarungen oft auf Basis von PLZ, PLZ-Gebieten (2- oder 3-stellig) oder Transportzonen. Statt Zonen zu definieren, kann man in der Ratentabelle Teilzeichenketten mit Wildcard pflegen (z. B. Rate fuer 12345 als 123*). (A Z. 74-76)
3. Bei der Kostenberechnung nimmt das System die PLZ mit der groessten Zeichenuebereinstimmung. Beispiel PLZ 65192: Rate 1 65* = 20 USD, Rate 2 651* = 25 USD -> Rate 2. (A Z. 77-81)
4. Eine Lokation kann mehreren Transportzonen zugeordnet sein (Hamburg: Zone Deutschland z. B. fuer Sourcing, Zone Hamburg z. B. fuer Marketing). Raten koennen Lokation-zu-Zone oder Zone-zu-Zone gepflegt werden. (A Z. 82-84)
5. Die Engine vergleicht nacheinander, bis ein Satz zur Skalenposition passt (erst Zone Deutschland: nichts; dann Zone Hamburg: Treffer). Sie liefert immer die erste gefundene Rate, ohne Prioritaet. (A Z. 85)
6. Stage-Level-Berechnung ist ueblich in Freight-Forwarding-Szenarien; manche Kosten sind stufenunabhaengig und gelten nur fuer einen Geschaeftspartner, z. B. Entladegebuehren. (A Z. 87-88)
7. "Mixed" Calculation Level: keine neue Berechnungsebene, sondern kontextabhaengiges Verhalten. Kosten einer Vereinbarungsposition auf Kopfebene, waehrend der Rest auf Stufenebene berechnet wird; Kopfkosten unabhaengig von den Stufenkosten. Voraussetzung: Calculation Profile mit Calculation Level = Stage Level. (A Z. 89-90)
8. Beispiel FOB: Empfaenger traegt Security Charges ueber Haupt- und Nachlauf -> als Kopfkosten in einem eigenen Kalkulationsblatt statt in einem stufenbezogenen. (A Z. 91)
9. Through Rates: Raten ueber mehrere Stufen einer Route; gilt eine Through Rate fuer die ganze oder einen Teil der Route, kann sie je nach Customizing angewendet werden. (A Z. 93)
10. In einer FO mit mehreren Stufen und verschiedenen Carriern je Stufe ist die Through-Rate-Berechnung carrierabhaengig; Through Rates ueber Stufenkategorien ohne Ueberlappung. Beispiel: Door-Port A-B-C mit Carrier 1 (inkl. Haulage), Nachlauf C-D Carrier 2 -> Through Rate A-C fuer Carrier 1, Rate C-D fuer Carrier 2. (A Z. 94-96)
11. Through Rates muessen im Calculation Profile aktiviert sein. (A Z. 97)
12. Multiple-Agreement-Popup ist fuer Through Rates nicht unterstuetzt. (S4TM3 U3 L2 Z. 154 - Verweis)
13. Fuel Surcharge (Diesel Floater): Index vom Staat (in Nordamerika ueblich) und/oder von LSPs; zwei Methoden Model 1 und Model 2. (A Z. 100)
14. Model 1: Fuel-Surcharge-Wert (Index) aus Index-Ratentabelle (z. B. nach Berechnungsdatum und/oder Quelllokation); damit Rate aus Standard-Ratentabelle; daraus Endbetrag. Schritte: Index-Ratentabelle (Berechnungsbasis z. B. Calculation Date, Source Location; Calculation Rule moeglich); Standard-Ratentabelle mit Berechnungsbasis FSC, Skalentyp Base Scale oder To Scale; Kalkulationsblatt: Charge Type Fuel, Feld Index Rate Table, Feld Rate Table, Calculation Method Type C, Calculation Method FUEL_SURCHARGE (Reiter Basic Data). (A Z. 101-108)
15. Model 2: Basis-Fuel-Surcharge-Wert zu einem vereinbarten Index Base Date; tatsaechlicher Zuschlag aus aktuellem und Basiswert. Index-Ratentabelle mit Berechnungsbasis Calculation Date, Skalentyp To Scale oder Base Scale, Wertart Absolute oder Percentage, KEINE Calculation Rule. Optional Standard-Ratentabelle (z. B. Quell-/Ziellokation); ohne sie gilt Base Rate im Kalkulationsblatt. Kalkulationsblatt: Charge Type Fuel, Index Rate Table, Index Base Date, Rate Table oder Base Rate (Prozent oder absolut), Methode C / FUEL_SURCHARGE. (A Z. 109-117)
16. Beispiel Model 2: Base Rate 1,19 %, Index Base Date 28.07.2021, Calculation Date Type Order Date, Auftragsdatum 25.08.2021 -> aktueller Wert 3,82 (Eintrag 20.08.2021), Basiswert 3,65 (Eintrag 22.07.2021). Formel: (aktuell / Basis) * Base Rate = (3,82/3,65)*1,19 = 1,25 %. Mit Standard-Ratentabelle (Quelle B, Ziel C -> 3,15): (3,82/3,65)*3,15 = 3,30 %. (A Z. 118-125)

Nicht aufgenommen: Inhalt der Abbildungen (Rate-Tabellen-Bilder).

U20 Mandant 510 (11.12.2026, nachgetragen):
17. `/SCMTMS/C_CBASE`: Berechnungsbasis `FSC` vorhanden, SCALE_BASE `AMOUNT`.
18. `/SCMTMS/C_CALMCL` (Calculation Methods): CALC_METH_CODE `C`, CALC_METH_NAME `FUEL_SURCHARGE`, Klasse `/SCMTMS/CL_TCC_CALC_FUEL_SUR`. Domaene `/SCMTMS/TCM_CALC_METHOD_CODE`: `C` = Fuel Surcharge Calculation.
